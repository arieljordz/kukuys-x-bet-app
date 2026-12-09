import React, { useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import ResponsiveSheet from "../../components/common/ResponsiveSheet";
import { broadcastNotification } from "../../services/notificationService";
import { confirmAction, notify } from "../../utils/alerts";

const MAX = 500;

const BroadcastModal = ({ show, onClose, recipients }) => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) {
      setError("Write a message first.");
      return;
    }
    const ok = await confirmAction({
      title: "Send to everyone?",
      text: `This notification goes to ${recipients ? `all ${recipients} users` : "every user"} and can't be unsent.`,
      confirmText: "Send",
    });
    if (!ok) return;

    setLoading(true);
    try {
      await broadcastNotification({ message: text });
      notify.success("Broadcast sent.");
      setMessage("");
      onClose();
    } catch (err) {
      notify.fromError(err, "Couldn't send the broadcast.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResponsiveSheet
      show={show}
      onHide={() => !loading && onClose()}
      static={loading}
      title="Broadcast message"
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="broadcast-form" variant="primary" disabled={loading}>
            {loading ? (
              <Spinner size="sm" animation="border" role="status" aria-label="Sending" />
            ) : (
              <>
                <i className="fas fa-paper-plane me-2" aria-hidden="true"></i>Send
              </>
            )}
          </Button>
        </>
      }
    >
      <Form id="broadcast-form" noValidate onSubmit={handleSend}>
        <Form.Group controlId="broadcastMessage">
          <Form.Label>Message</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            maxLength={MAX}
            placeholder="e.g. Tonight's match starts at 8 PM — place your bets!"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError("");
            }}
            isInvalid={!!error}
            disabled={loading}
          />
          <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
          <Form.Text className="d-flex justify-content-between">
            <span>Shows in every user's notifications.</span>
            <span aria-live="polite">
              {message.length}/{MAX}
            </span>
          </Form.Text>
        </Form.Group>
      </Form>
    </ResponsiveSheet>
  );
};

export default BroadcastModal;
