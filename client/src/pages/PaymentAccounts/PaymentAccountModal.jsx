import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { PaymentAccountEnum, StatusEnum } from "../../enums/enums";

// Helper to title-case enum values
const toTitleCase = (str) => str.charAt(0).toUpperCase() + str.slice(1);

// Reusable form group component
const TextInput = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
}) => (
  <Form.Group>
    <Form.Label>{label}</Form.Label>
    <Form.Control
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
    />
  </Form.Group>
);

const PaymentAccountModal = ({
  isOpen,
  onClose,
  form,
  onChange,
  onSubmit,
  editingId,
}) => {
  const isBankTransfer = form.provider === PaymentAccountEnum.BANK_TRANSFER;

  return (
    <Modal show={isOpen} onHide={onClose} backdrop="static">
      <Form onSubmit={onSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingId ? "Edit" : "Add"} Payment Account
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* Provider */}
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
                  {toTitleCase(value)}
                </option>
              ))}
            </Form.Control>
          </Form.Group>

          {/* Conditionally show Bank Name */}
          {isBankTransfer && (
            <TextInput
              label="Bank Name"
              name="bankName"
              value={form.bankName}
              onChange={onChange}
              placeholder="e.g. BDO, BPI"
              required
            />
          )}

          {/* Common Fields */}
          <TextInput
            label="Account Name"
            name="accountName"
            value={form.accountName}
            onChange={onChange}
            placeholder="e.g. John Doe"
            required
          />

          <TextInput
            label="Account Number"
            name="accountNumber"
            value={form.accountNumber}
            onChange={onChange}
            placeholder="e.g. 09171234567"
            required
          />

          {/* Status */}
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
                  {toTitleCase(value)}
                </option>
              ))}
            </Form.Control>
          </Form.Group>

          {/* QR Code Upload */}
          <Form.Group>
            <Form.Label>QR Code</Form.Label>
            <Form.Control
              type="file"
              name="qrCode"
              onChange={onChange}
              accept="image/*"
            />
            {typeof form.qrCode === "string" && (
              <img
                src={form.qrCode}
                alt="QR Preview"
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
