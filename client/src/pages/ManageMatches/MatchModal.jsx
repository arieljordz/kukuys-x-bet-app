import React from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { MatchStatusEnum, ResultsEnum } from "../../enums/enums";

// Reusable text input group
const TextInput = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  required,
  type = "text",
}) => (
  <Form.Group className="mb-3">
    <Form.Label>{label}</Form.Label>
    <Form.Control
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      placeholder={placeholder}
    />
  </Form.Group>
);

// Player input row with custom X icon
const PlayerInputRow = ({ player, index, team, onChange, onRemove }) => (
  <Row className="align-items-center mb-2">
    <Col>
      <Form.Control
        type="text"
        name="name"
        value={player.name}
        placeholder="Player Name"
        onChange={(e) => onChange(e, index, team)}
        required
      />
    </Col>
    <Col>
      <Form.Control
        type="text"
        name="role"
        value={player.role}
        placeholder="Role"
        onChange={(e) => onChange(e, index, team)}
        required
      />
    </Col>
    <Col xs="auto">
      <i
        className="fas fa-times text-danger ml-2 mt-1"
        role="button"
        onClick={() => onRemove(index, team)}
      ></i>
    </Col>
  </Row>
);

const MatchModal = ({
  isOpen,
  onClose,
  form,
  setForm,
  onChange,
  onSubmit,
  editingId,
}) => {
  const isCompleted = form.status === MatchStatusEnum.COMPLETED;

  const handlePlayerChange = (e, index, team) => {
    const updatedPlayers = [...form[team]];
    updatedPlayers[index][e.target.name] = e.target.value;
    setForm({ ...form, [team]: updatedPlayers });
  };

  const handleAddPlayer = (team) => {
    setForm({ ...form, [team]: [...form[team], { name: "", role: "" }] });
  };

  const handleRemovePlayer = (index, team) => {
    const updatedPlayers = [...form[team]];
    updatedPlayers.splice(index, 1);
    setForm({ ...form, [team]: updatedPlayers });
  };

  return (
    <Modal show={isOpen} onHide={onClose} backdrop="static" size="lg">
      <Form onSubmit={onSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "Edit Match" : "Add Match"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row>
            <Col md={6}>
              <TextInput
                label="Team A"
                name="teamA"
                value={form.teamA}
                onChange={onChange}
                placeholder="Enter Team A name"
                required
              />
            </Col>
            <Col md={6}>
              <TextInput
                label="Team B"
                name="teamB"
                value={form.teamB}
                onChange={onChange}
                placeholder="Enter Team B name"
                required
              />
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Team A Players</Form.Label>
                {form.teamAPlayers.map((player, index) => (
                  <PlayerInputRow
                    key={`teamA-${index}`}
                    player={player}
                    index={index}
                    team="teamAPlayers"
                    onChange={handlePlayerChange}
                    onRemove={handleRemovePlayer}
                  />
                ))}
                <div>
                  <i
                    className="fas fa-plus text-success"
                    role="button"
                    onClick={() => handleAddPlayer("teamAPlayers")}
                  ></i>
                </div>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Team B Players</Form.Label>
                {form.teamBPlayers.map((player, index) => (
                  <PlayerInputRow
                    key={`teamB-${index}`}
                    player={player}
                    index={index}
                    team="teamBPlayers"
                    onChange={handlePlayerChange}
                    onRemove={handleRemovePlayer}
                  />
                ))}
                <div>
                  <i
                    className="fas fa-plus text-success"
                    role="button"
                    onClick={() => handleAddPlayer("teamBPlayers")}
                  ></i>
                </div>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={2}>
              <TextInput
                label="Best Of"
                name="bestOf"
                type="number"
                value={form.bestOf}
                onChange={onChange}
                placeholder="e.g., 3"
                required
              />
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Start Time</Form.Label>
                <Form.Control
                  name="startTime"
                  type="datetime-local"
                  value={form.startTime}
                  onChange={onChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Control
                  as="select"
                  name="status"
                  value={form.status}
                  onChange={onChange}
                  required
                >
                  <option value={MatchStatusEnum.UPCOMING}>Upcoming</option>
                  <option value={MatchStatusEnum.ONGOING}>Ongoing</option>
                  <option value={MatchStatusEnum.COMPLETED}>Completed</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col md={3}>
              {editingId && isCompleted && (
                <Form.Group>
                  <Form.Label>Result</Form.Label>
                  <Form.Control
                    as="select"
                    name="result"
                    value={form.result || ""}
                    onChange={onChange}
                    required
                  >
                    <option value="">Select Result</option>
                    <option value={ResultsEnum.TEAM_A}>Team A Wins</option>
                    <option value={ResultsEnum.TEAM_B}>Team B Wins</option>
                    <option value={ResultsEnum.DRAW}>Draw</option>
                  </Form.Control>
                </Form.Group>
              )}
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingId ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default MatchModal;
