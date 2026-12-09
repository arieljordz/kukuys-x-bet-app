import React from "react";
import { Button, Form, Row, Col, Spinner } from "react-bootstrap";
import ResponsiveSheet from "../../components/common/ResponsiveSheet";
import { MatchStatusEnum, ResultsEnum } from "../../enums/enums";

const FORM_ID = "match-form";

const STATUS_HELP = {
  [MatchStatusEnum.UPCOMING]: "Open — players can place bets.",
  [MatchStatusEnum.ONGOING]: "Live — betting closes and final odds are locked.",
  [MatchStatusEnum.COMPLETED]: "Finished — bets are settled and winnings paid out. This can't be undone.",
};

const TeamLineup = ({ label, side, players, errors, onChange, onAdd, onRemove }) => (
  <div className="kx-team-block">
    <div className="kx-team-block-head">
      <span className={`kx-team-dot ${side === "B" ? "kx-team-dot-b" : ""}`} aria-hidden="true"></span>
      {label} lineup
      <span className="text-muted fw-normal small ms-auto">{players.length} players</span>
    </div>

    {players.map((p, i) => (
      <div className="kx-player-row" key={i}>
        <Form.Control
          value={p.name}
          name="name"
          placeholder="Player name"
          aria-label={`${label} player ${i + 1} name`}
          onChange={(e) => onChange(i, "name", e.target.value)}
          isInvalid={!!errors?.[i] && !p.name.trim()}
        />
        <Form.Control
          value={p.role}
          name="role"
          placeholder="Role"
          aria-label={`${label} player ${i + 1} role`}
          onChange={(e) => onChange(i, "role", e.target.value)}
          isInvalid={!!errors?.[i] && !p.role.trim()}
        />
        <Button
          variant="outline-secondary"
          onClick={() => onRemove(i)}
          aria-label={`Remove ${label} player ${i + 1}`}
        >
          <i className="fas fa-xmark" aria-hidden="true"></i>
        </Button>
      </div>
    ))}

    {errors?.some(Boolean) && (
      <div className="invalid-feedback d-block mb-2">Fill in a name and role for each player, or remove the row.</div>
    )}

    <Button variant="outline-secondary" size="sm" onClick={onAdd}>
      <i className="fas fa-plus me-1" aria-hidden="true"></i>Add player
    </Button>
  </div>
);

const MatchModal = ({ isOpen, onClose, form, setForm, errors = {}, onSubmit, editingId, saving, original }) => {
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const team = (key) => ({
    players: form[key],
    errors: errors[key],
    onChange: (i, field, value) =>
      setForm((f) => ({
        ...f,
        [key]: f[key].map((p, idx) => (idx === i ? { ...p, [field]: value } : p)),
      })),
    onAdd: () => setForm((f) => ({ ...f, [key]: [...f[key], { name: "", role: "" }] })),
    onRemove: (i) => setForm((f) => ({ ...f, [key]: f[key].filter((_, idx) => idx !== i) })),
  });

  const origStatus = original?.status;
  const isCompleted = form.status === MatchStatusEnum.COMPLETED;
  const locked = origStatus === MatchStatusEnum.COMPLETED;
  // Server only edits teams/lineups while a match is still upcoming
  const detailsLocked = !!editingId && origStatus !== MatchStatusEnum.UPCOMING;

  const statusOptions = [MatchStatusEnum.UPCOMING, MatchStatusEnum.ONGOING, MatchStatusEnum.COMPLETED];

  return (
    <ResponsiveSheet
      show={isOpen}
      onHide={onClose}
      static
      size="lg"
      title={editingId ? "Edit match" : "New match"}
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="primary" disabled={saving || locked}>
            {saving ? (
              <Spinner size="sm" animation="border" role="status" aria-label="Saving" />
            ) : editingId ? (
              "Save changes"
            ) : (
              "Create match"
            )}
          </Button>
        </>
      }
    >
      <Form id={FORM_ID} noValidate onSubmit={onSubmit}>
        {locked && (
          <div className="alert alert-secondary d-flex gap-2" role="status">
            <i className="fas fa-lock mt-1" aria-hidden="true"></i>
            <div>This match is finished and its bets are settled, so it can't be changed.</div>
          </div>
        )}

        <fieldset disabled={locked}>
          <Row className="g-3 mb-3">
            <Col md={6}>
              <Form.Group controlId="m-teamA">
                <Form.Label>Team A</Form.Label>
                <Form.Control
                  value={form.teamA}
                  onChange={(e) => set("teamA", e.target.value)}
                  placeholder="e.g. Team Palos"
                  isInvalid={!!errors.teamA}
                  disabled={detailsLocked}
                />
                <Form.Control.Feedback type="invalid">{errors.teamA}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="m-teamB">
                <Form.Label>Team B</Form.Label>
                <Form.Control
                  value={form.teamB}
                  onChange={(e) => set("teamB", e.target.value)}
                  placeholder="e.g. Team Kuku"
                  isInvalid={!!errors.teamB}
                  disabled={detailsLocked}
                />
                <Form.Control.Feedback type="invalid">{errors.teamB}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row className="g-3 mb-3">
            <Col xs={5} md={3}>
              <Form.Group controlId="m-bestOf">
                <Form.Label>Best of</Form.Label>
                <Form.Select
                  value={form.bestOf}
                  onChange={(e) => set("bestOf", Number(e.target.value))}
                  disabled={detailsLocked}
                >
                  {[1, 3, 5, 7].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col xs={7} md={5}>
              <Form.Group controlId="m-start">
                <Form.Label>Start time</Form.Label>
                <Form.Control
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(e) => set("startTime", e.target.value)}
                  isInvalid={!!errors.startTime}
                  disabled={!!editingId}
                />
                <Form.Control.Feedback type="invalid">{errors.startTime}</Form.Control.Feedback>
                {editingId && <Form.Text>Set when the match is created.</Form.Text>}
              </Form.Group>
            </Col>
            {editingId && (
              <Col md={4}>
                <Form.Group controlId="m-status">
                  <Form.Label>Status</Form.Label>
                  <Form.Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s === MatchStatusEnum.UPCOMING ? "Upcoming (open)" : s === MatchStatusEnum.ONGOING ? "Ongoing (live)" : "Completed"}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            )}
          </Row>

          {editingId && STATUS_HELP[form.status] && form.status !== origStatus && (
            <div className={`alert ${isCompleted ? "alert-warning" : "alert-info"} d-flex gap-2 py-2`} role="status">
              <i className={`fas ${isCompleted ? "fa-triangle-exclamation" : "fa-circle-info"} mt-1`} aria-hidden="true"></i>
              <div>{STATUS_HELP[form.status]}</div>
            </div>
          )}

          {editingId && isCompleted && (
            <Form.Group className="mb-3">
              <Form.Label as="div" id="m-result-label">
                Result
              </Form.Label>
              <div className="kx-chips" role="radiogroup" aria-labelledby="m-result-label">
                {[
                  [ResultsEnum.TEAM_A, `${form.teamA || "Team A"} wins`],
                  [ResultsEnum.TEAM_B, `${form.teamB || "Team B"} wins`],
                  [ResultsEnum.DRAW, "Draw"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={form.result === value}
                    className={`kx-chip ${form.result === value ? "active" : ""}`}
                    onClick={() => set("result", value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {errors.result && <div className="invalid-feedback d-block">{errors.result}</div>}
            </Form.Group>
          )}

          <fieldset disabled={detailsLocked}>
            <Row className="g-3">
              <Col md={6}>
                <TeamLineup label={form.teamA || "Team A"} side="A" {...team("teamAPlayers")} />
              </Col>
              <Col md={6}>
                <TeamLineup label={form.teamB || "Team B"} side="B" {...team("teamBPlayers")} />
              </Col>
            </Row>
            {detailsLocked && !locked && (
              <Form.Text className="d-block mt-2">Teams and lineups can only be changed while the match is upcoming.</Form.Text>
            )}
          </fieldset>
        </fieldset>
      </Form>
    </ResponsiveSheet>
  );
};

export default MatchModal;
