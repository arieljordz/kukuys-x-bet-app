import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { PaymentAccountEnum, StatusEnum } from "../../enums/enums";

const PaymentAccountModal = ({
  isOpen,
  onClose,
  form,
  onChange,
  onSubmit,
  editingId,
}) => {
  return (
    <Modal show={isOpen} onHide={onClose}>
      <Form onSubmit={onSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingId ? "Edit" : "Add"} Payment Account
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group>
            <Form.Label>Provider</Form.Label>
            <Form.Control
              as="select"
              name="provider"
              value={form.provider}
              onChange={onChange}
              required
            >
              <option value="">-- Select Provider --</option>
              {Object.entries(PaymentAccountEnum).map(([key, value]) => (
                <option key={key} value={value}>
                  {value}
                </option>
              ))}
            </Form.Control>
          </Form.Group>

          <Form.Group>
            <Form.Label>Account Name</Form.Label>
            <Form.Control
              name="accountName"
              value={form.accountName}
              onChange={onChange}
              placeholder="e.g. John Doe"
              required
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Account Number</Form.Label>
            <Form.Control
              name="accountNumber"
              value={form.accountNumber}
              onChange={onChange}
              placeholder="e.g. 09171234567"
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
              <option value="">-- Select Status --</option>
              {Object.entries(StatusEnum).map(([key, value]) => (
                <option key={key} value={value}>
                  {value.charAt(0).toUpperCase() + value.slice(1)}{" "}
                  {/* Capitalize */}
                </option>
              ))}
            </Form.Control>
          </Form.Group>
          <Form.Group>
            <Form.Label>QR Code</Form.Label>
            <Form.Control
              type="file"
              name="qrCode"
              onChange={onChange}
              accept="image/*"
            />
            {form.image && typeof form.image === "string" && (
              <img
                src={form.image}
                alt="Preview"
                className="mt-2"
                width="120"
              />
            )}
          </Form.Group>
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

export default PaymentAccountModal;
