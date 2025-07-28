import React, { useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { broadcastNotification } from "../../services/notificationService";

const BroadcastModal = ({ show, onClose }) => {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      toast.warning("Message cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      await broadcastNotification({ message });
      toast.success("Broadcast sent successfully.");
      setMessage("");
      onClose();
    } catch (error) {
      console.error("Failed to send broadcast.", error);
      toast.error("Failed to send broadcast.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Broadcast Message</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group controlId="broadcastMessage">
          <Form.Label>Message</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            placeholder="Enter your message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
          />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSend} disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : "Send"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default BroadcastModal;
