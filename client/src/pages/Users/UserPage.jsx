import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import PageHeader from "../../components/common/PageHeader";
import AdminToolbar from "../../components/common/AdminToolbar";
import FilterChips from "../../components/common/FilterChips";
import PaginationControls from "../../components/common/PaginationControls";
import EmptyState from "../../components/common/EmptyState";
import usePagedList from "../../hooks/usePagedList";
import { getUsers } from "../../services/userService";
import { formatCurrency } from "../../utils/formatUtils";
import UserTable from "./UserTable";
import BroadcastModal from "./BroadcastModal";

const UserPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [role, setRole] = useState("all");
  const [showBroadcast, setShowBroadcast] = useState(false);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const data = await getUsers();
      setUsers([...(data || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      console.error("Error fetching users:", err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(
    () => users.filter((u) => role === "all" || (role === "admin" ? u.role === "admin" : u.role !== "admin")),
    [users, role]
  );
  const search = useCallback(
    (u, term) => [u.name, u.email, u.username, u.phone].some((v) => v?.toLowerCase().includes(term)),
    []
  );
  const list = usePagedList(filtered, search, 10);

  const players = users.filter((u) => u.role !== "admin");
  const totalBalance = players.reduce((sum, u) => sum + (Number(u.wallet) || 0), 0);

  return (
    <section>
      <PageHeader
        title="Users"
        subtitle={loading ? "Loading…" : `${users.length} accounts`}
        actions={
          <Button variant="primary" onClick={() => setShowBroadcast(true)}>
            <i className="fas fa-bullhorn me-2" aria-hidden="true"></i>Broadcast
          </Button>
        }
      />

      {!loading && !loadError && (
        <div className="kx-stats">
          <div className="kx-stat">
            <div className="kx-stat-label">Players</div>
            <div className="kx-stat-value">{players.length}</div>
          </div>
          <div className="kx-stat">
            <div className="kx-stat-label">Admins</div>
            <div className="kx-stat-value">{users.length - players.length}</div>
          </div>
          <div className="kx-stat">
            <div className="kx-stat-label">Player balances</div>
            <div className="kx-stat-value">{formatCurrency(totalBalance)}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          {loadError ? (
            <EmptyState icon="fas fa-wifi" title="Couldn't load users" action={{ label: "Try again", onClick: load }} />
          ) : (
            <>
              <AdminToolbar
                search={list.search}
                onSearch={list.setSearch}
                placeholder="Search name, email, phone…"
                filters={
                  <FilterChips
                    label="Role"
                    value={role}
                    onChange={setRole}
                    options={[
                      { value: "all", label: "All" },
                      { value: "user", label: "Players" },
                      { value: "admin", label: "Admins" },
                    ]}
                  />
                }
                activeFilters={role !== "all" ? 1 : 0}
                onClearFilters={() => setRole("all")}
              />
              <UserTable
                users={list.pageItems}
                loading={loading}
                empty={{ icon: "fas fa-user-slash", title: "No matching users", message: "Try another filter or search." }}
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

      <BroadcastModal show={showBroadcast} onClose={() => setShowBroadcast(false)} recipients={users.length} />
    </section>
  );
};

export default UserPage;
