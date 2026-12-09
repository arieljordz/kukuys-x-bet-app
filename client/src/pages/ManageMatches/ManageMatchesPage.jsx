import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import MatchTable from "./MatchTable";
import MatchModal from "./MatchModal";
import PageHeader from "../../components/common/PageHeader";
import AdminToolbar from "../../components/common/AdminToolbar";
import FilterChips from "../../components/common/FilterChips";
import PaginationControls from "../../components/common/PaginationControls";
import EmptyState from "../../components/common/EmptyState";
import usePagedList from "../../hooks/usePagedList";
import { getMatches, createMatch, updateMatch, deleteMatch } from "../../services/matchService";
import { MatchStatusEnum, ResultsEnum } from "../../enums/enums";
import { confirmAction, notify } from "../../utils/alerts";

const initialForm = {
  teamA: "",
  teamB: "",
  bestOf: 1,
  startTime: "",
  status: MatchStatusEnum.UPCOMING,
  result: null,
  teamAPlayers: [],
  teamBPlayers: [],
};

// "YYYY-MM-DDTHH:mm" in the admin's local time, for <input type="datetime-local">
const toLocalInput = (date) => {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const validate = (form, editingId) => {
  const e = {};
  if (!form.teamA.trim()) e.teamA = "Enter Team A's name.";
  if (!form.teamB.trim()) e.teamB = "Enter Team B's name.";
  if (form.teamA.trim() && form.teamA.trim().toLowerCase() === form.teamB.trim().toLowerCase())
    e.teamB = "Team names must be different.";
  if (!editingId && !form.startTime) e.startTime = "Choose when the match starts.";
  if (form.status === MatchStatusEnum.COMPLETED && !form.result) e.result = "Pick the result to settle bets.";
  ["teamAPlayers", "teamBPlayers"].forEach((k) => {
    const bad = form[k].map((p) => !p.name.trim() || !p.role.trim());
    if (bad.some(Boolean)) e[k] = bad;
  });
  return e;
};

const resultLabel = (form) =>
  form.result === ResultsEnum.DRAW ? "a draw" : `${form[form.result]} winning`;

const ManageMatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editing, setEditing] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("all");

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await getMatches();
      setMatches([...(res.data || [])].sort((a, b) => new Date(b.startTime) - new Date(a.startTime)));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const count = (s) => matches.filter((m) => m.status === s).length;
  const filtered = useMemo(
    () => matches.filter((m) => status === "all" || m.status === status),
    [matches, status]
  );
  const search = useCallback(
    (m, term) => [m.teamA, m.teamB].some((v) => v?.toLowerCase().includes(term)),
    []
  );
  const list = usePagedList(filtered, search, 10);

  const openNew = () => {
    setForm(initialForm);
    setErrors({});
    setEditing(null);
    setIsModalOpen(true);
  };

  const openEdit = (match) => {
    setForm({
      ...initialForm,
      ...match,
      teamAPlayers: (match.teamAPlayers || []).map(({ name, role }) => ({ name, role })),
      teamBPlayers: (match.teamBPlayers || []).map(({ name, role }) => ({ name, role })),
      startTime: toLocalInput(match.startTime),
    });
    setErrors({});
    setEditing(match);
    setIsModalOpen(true);
  };

  const close = () => {
    if (saving) return;
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate(form, editing?._id);
    setErrors(v);
    if (Object.keys(v).length) return;

    // Status changes are one-way and affect players' money: confirm them
    if (editing && form.status !== editing.status) {
      if (form.status === MatchStatusEnum.ONGOING) {
        const ok = await confirmAction({
          title: "Start this match?",
          text: "Betting closes and the final odds are locked. Players can't bet on it any more.",
          confirmText: "Start match",
        });
        if (!ok) return;
      }
      if (form.status === MatchStatusEnum.COMPLETED) {
        const ok = await confirmAction({
          title: "Settle all bets?",
          text: `You're finishing ${form.teamA} vs ${form.teamB} with ${resultLabel(form)}. Winnings are paid out right away and this can't be undone.`,
          confirmText: "Settle bets",
          danger: true,
        });
        if (!ok) return;
      }
    }

    const payload = {
      ...form,
      teamA: form.teamA.trim(),
      teamB: form.teamB.trim(),
      startTime: form.startTime ? new Date(form.startTime).toISOString() : undefined,
    };

    setSaving(true);
    try {
      if (editing) {
        await updateMatch(editing._id, payload);
        notify.success("Match updated.");
      } else {
        await createMatch(payload);
        notify.success("Match created.");
      }
      setIsModalOpen(false);
      load();
    } catch (err) {
      notify.fromError(err, "Couldn't save the match.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (match) => {
    const ok = await confirmAction({
      title: "Delete this match?",
      text: `${match.teamA} vs ${match.teamB} will be removed. This can't be undone.`,
      confirmText: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteMatch(match._id);
      notify.success("Match deleted.");
      load();
    } catch (err) {
      notify.fromError(err, "Couldn't delete the match.");
    }
  };

  const filters = (
    <FilterChips
      label="Status"
      value={status}
      onChange={setStatus}
      options={[
        { value: "all", label: "All" },
        { value: MatchStatusEnum.UPCOMING, label: "Open", count: count(MatchStatusEnum.UPCOMING) },
        { value: MatchStatusEnum.ONGOING, label: "Live", count: count(MatchStatusEnum.ONGOING) },
        { value: MatchStatusEnum.COMPLETED, label: "Finished" },
      ]}
    />
  );

  return (
    <section>
      <PageHeader
        title="Matches"
        subtitle="Create matches, start them and settle results."
        actions={
          <Button variant="primary" onClick={openNew}>
            <i className="fas fa-plus me-2" aria-hidden="true"></i>New match
          </Button>
        }
      />

      <div className="card">
        <div className="card-body">
          {loadError ? (
            <EmptyState icon="fas fa-wifi" title="Couldn't load matches" action={{ label: "Try again", onClick: load }} />
          ) : (
            <>
              <AdminToolbar
                search={list.search}
                onSearch={list.setSearch}
                placeholder="Search teams…"
                filters={filters}
                activeFilters={status !== "all" ? 1 : 0}
                onClearFilters={() => setStatus("all")}
              />
              <MatchTable
                matches={list.pageItems}
                loading={loading}
                onEdit={openEdit}
                onDelete={handleDelete}
                empty={
                  matches.length === 0
                    ? {
                        icon: "fas fa-trophy",
                        title: "No matches yet",
                        message: "Create the first match so players can start betting.",
                        action: { label: "New match", onClick: openNew },
                      }
                    : { icon: "fas fa-magnifying-glass", title: "No matching matches", message: "Try another filter or search." }
                }
              />
              <PaginationControls
                currentPage={list.page}
                totalPages={list.totalPages}
                totalItems={list.totalItems}
                indexOfFirstItem={list.start}
                indexOfLastItem={list.end}
                onPageChange={list.setPage}
              />
            </>
          )}
        </div>
      </div>

      <MatchModal
        isOpen={isModalOpen}
        onClose={close}
        form={form}
        setForm={setForm}
        errors={errors}
        onSubmit={handleSubmit}
        editingId={editing?._id}
        original={editing}
        saving={saving}
      />
    </section>
  );
};

export default ManageMatchesPage;
