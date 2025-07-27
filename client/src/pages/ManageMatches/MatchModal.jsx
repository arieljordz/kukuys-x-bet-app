import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { MatchStatusEnum, ResultsEnum } from "../../enums/enums";

const MatchModal = ({ isOpen, onClose, form, onChange, onSubmit, editingId }) => {
  return (
    <Modal show={isOpen} onHide={onClose} backdrop="static">
      <Form onSubmit={onSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "Edit Match" : "Add Match"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Team A</Form.Label>
            <Form.Control
              name="teamA"
              value={form.teamA}
              onChange={onChange}
              required
              placeholder="Enter Team A name"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Team B</Form.Label>
            <Form.Control
              name="teamB"
              value={form.teamB}
              onChange={onChange}
              required
              placeholder="Enter Team B name"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Best Of</Form.Label>
            <Form.Control
              name="bestOf"
              type="number"
              value={form.bestOf}
              onChange={onChange}
              required
              placeholder="e.g., 3"
            />
          </Form.Group>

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

          {/* Only show result input when editing and match is completed */}
          {editingId && form.status === MatchStatusEnum.COMPLETED && (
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
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{editingId ? "Update" : "Save"}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default MatchModal;
