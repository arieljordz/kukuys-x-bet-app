import React from "react";

const MatchForm = ({ form, onChange, onSubmit, editingId }) => (
  <form onSubmit={onSubmit} className="mb-4">
    <div className="form-row">
      <div className="form-group col-md-2">
        <input
          type="text"
          className="form-control"
          name="teamA"
          value={form.teamA}
          onChange={onChange}
          placeholder="Team A"
          required
        />
      </div>
      <div className="form-group col-md-2">
        <input
          type="text"
          className="form-control"
          name="teamB"
          value={form.teamB}
          onChange={onChange}
          placeholder="Team B"
          required
        />
      </div>
      <div className="form-group col-md-1">
        <input
          type="number"
          className="form-control"
          name="bestOf"
          value={form.bestOf}
          onChange={onChange}
          placeholder="Best Of"
          required
        />
      </div>
      <div className="form-group col-md-1">
        <input
          type="number"
          step="0.01"
          className="form-control"
          name="oddsTeamA"
          value={form.oddsTeamA}
          onChange={onChange}
          placeholder="Odds A"
          required
        />
      </div>
      <div className="form-group col-md-1">
        <input
          type="number"
          step="0.01"
          className="form-control"
          name="oddsTeamB"
          value={form.oddsTeamB}
          onChange={onChange}
          placeholder="Odds B"
          required
        />
      </div>
      <div className="form-group col-md-2">
        <input
          type="datetime-local"
          className="form-control"
          name="startTime"
          value={form.startTime}
          onChange={onChange}
          required
        />
      </div>
      <div className="form-group col-md-2">
        <select
          className="form-control"
          name="status"
          value={form.status}
          onChange={onChange}
        >
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      {form.status === "completed" && (
        <div className="form-group col-md-1">
          <select
            className="form-control"
            name="result"
            value={form.result}
            onChange={onChange}
            required
          >
            <option value="">Result</option>
            <option value="teamA">Team A</option>
            <option value="teamB">Team B</option>
            <option value="draw">Draw</option>
          </select>
        </div>
      )}
    </div>
    <button type="submit" className="btn btn-primary">
      {editingId ? "Update" : "Create"}
    </button>
  </form>
);

export default MatchForm;
