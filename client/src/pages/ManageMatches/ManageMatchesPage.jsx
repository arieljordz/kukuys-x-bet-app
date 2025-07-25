import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Card } from "react-bootstrap";
import {
  getMatches,
  createMatch,
  updateMatch,
  deleteMatch,
} from "../../services/matchService";
import MatchForm from "./MatchForm";
import MatchRow from "./MatchRow";

const initialForm = {
  teamA: "",
  teamB: "",
  bestOf: 1,
  oddsTeamA: "",
  oddsTeamB: "",
  startTime: "",
  status: "upcoming",
  result: "",
};

const ManageMatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const fetchMatches = async () => {
    try {
      const res = await getMatches();
      setMatches(res.data);
    } catch {
      toast.error("Failed to fetch matches.");
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      teamA: form.teamA,
      teamB: form.teamB,
      bestOf: Number(form.bestOf),
      odds: {
        teamA: Number(form.oddsTeamA),
        teamB: Number(form.oddsTeamB),
      },
      startTime: form.startTime,
      status: form.status,
      result: form.status === "completed" ? form.result : null,
    };

    try {
      if (editingId) {
        await updateMatch(editingId, payload);
        toast.success("Match updated.");
      } else {
        await createMatch(payload);
        toast.success("Match created.");
      }
      setForm(initialForm);
      setEditingId(null);
      fetchMatches();
    } catch {
      toast.error("Action failed.");
    }
  };

  const handleEdit = (match) => {
    setForm({
      teamA: match.teamA,
      teamB: match.teamB,
      bestOf: match.bestOf,
      oddsTeamA: match.odds.teamA,
      oddsTeamB: match.odds.teamB,
      startTime: match.startTime.slice(0, 16),
      status: match.status,
      result: match.result || "",
    });
    setEditingId(match._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this match?")) return;
    try {
      await deleteMatch(id);
      toast.success("Match deleted.");
      fetchMatches();
    } catch {
      toast.error("Delete failed.");
    }
  };

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <Card className="shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Manage Matches</h5>
              </div>
              <div className="card-body">
                <MatchForm
                  form={form}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  editingId={editingId}
                />

                <table className="table table-bordered table-hover mt-4">
                  <thead className="thead-dark">
                    <tr>
                      <th>Team A</th>
                      <th>Team B</th>
                      <th>BO</th>
                      <th>Odds</th>
                      <th>Start</th>
                      <th>Status</th>
                      <th>Result</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matches.map((match) => (
                      <MatchRow
                        key={match._id}
                        match={match}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ManageMatchesPage;
