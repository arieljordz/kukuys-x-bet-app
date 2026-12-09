import React, { useEffect, useMemo } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import ResponsiveSheet from "../../components/common/ResponsiveSheet";
import { PaymentAccountEnum, StatusEnum } from "../../enums/enums";

const FORM_ID = "payment-account-form";
const PROVIDER_ICON = {
  [PaymentAccountEnum.GCASH]: "fas fa-mobile-screen",
  [PaymentAccountEnum.PAYMAYA]: "fas fa-mobile-screen",
  [PaymentAccountEnum.BANK_TRANSFER]: "fas fa-building-columns",
};

const PaymentAccountModal = ({ isOpen, onClose, form, setForm, errors = {}, onSubmit, editingId, saving }) => {
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const isBank = form.provider === PaymentAccountEnum.BANK_TRANSFER;

  // Preview: a newly picked file, else the saved QR
  const preview = useMemo(
    () => (form.qrFile ? URL.createObjectURL(form.qrFile) : form.qrCode?.url || null),
    [form.qrFile, form.qrCode]
  );
  useEffect(() => () => form.qrFile && preview && URL.revokeObjectURL(preview), [form.qrFile, preview]);

  return (
    <ResponsiveSheet
      show={isOpen}
      onHide={onClose}
      static
      title={editingId ? "Edit payment account" : "New payment account"}
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="primary" disabled={saving}>
            {saving ? <Spinner size="sm" animation="border" role="status" aria-label="Saving" /> : editingId ? "Save changes" : "Add account"}
          </Button>
        </>
      }
    >
      <Form id={FORM_ID} noValidate onSubmit={onSubmit}>
        <Form.Group className="mb-3">
          <Form.Label as="div" id="pa-provider-label">
            Provider
          </Form.Label>
          <div className="kx-account-options kx-account-options-row" role="radiogroup" aria-labelledby="pa-provider-label">
            {Object.values(PaymentAccountEnum).map((p) => (
              <label key={p} className={`kx-account-option ${form.provider === p ? "is-selected" : ""}`}>
                <input
                  type="radio"
                  name="provider"
                  value={p}
                  checked={form.provider === p}
                  onChange={() => set("provider", p)}
                  className="visually-hidden"
                />
                <i className={PROVIDER_ICON[p]} aria-hidden="true"></i>
                <span className="fw-semibold">{p}</span>
              </label>
            ))}
          </div>
          {errors.provider && <div className="invalid-feedback d-block">{errors.provider}</div>}
        </Form.Group>

        {isBank && (
          <Form.Group className="mb-3" controlId="pa-bank">
            <Form.Label>Bank name</Form.Label>
            <Form.Control
              value={form.bankName || ""}
              onChange={(e) => set("bankName", e.target.value)}
              placeholder="e.g. BDO, BPI"
              isInvalid={!!errors.bankName}
            />
            <Form.Control.Feedback type="invalid">{errors.bankName}</Form.Control.Feedback>
          </Form.Group>
        )}

        <Form.Group className="mb-3" controlId="pa-name">
          <Form.Label>Account name</Form.Label>
          <Form.Control
            value={form.accountName}
            onChange={(e) => set("accountName", e.target.value)}
            placeholder="Name players will see"
            autoComplete="off"
            isInvalid={!!errors.accountName}
          />
          <Form.Control.Feedback type="invalid">{errors.accountName}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="pa-number">
          <Form.Label>Account number</Form.Label>
          <Form.Control
            value={form.accountNumber}
            onChange={(e) => set("accountNumber", e.target.value)}
            placeholder={isBank ? "Bank account number" : "e.g. 09171234567"}
            inputMode={isBank ? "text" : "tel"}
            autoComplete="off"
            isInvalid={!!errors.accountNumber}
          />
          <Form.Control.Feedback type="invalid">{errors.accountNumber}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Check
            type="switch"
            id="pa-status"
            label="Show this account on the Deposit page"
            checked={form.status === StatusEnum.ACTIVE}
            onChange={(e) => set("status", e.target.checked ? StatusEnum.ACTIVE : StatusEnum.INACTIVE)}
          />
        </Form.Group>

        <Form.Group controlId="pa-qr">
          <Form.Label>
            QR code <span className="text-muted fw-normal">(optional)</span>
          </Form.Label>
          <div className="d-flex align-items-center gap-3">
            {preview && <img src={preview} alt="QR code preview" className="kx-qr-thumb" style={{ width: 88, height: 88 }} />}
            <Form.Control
              type="file"
              accept="image/*"
              onChange={(e) => set("qrFile", e.target.files?.[0] || null)}
              isInvalid={!!errors.qrFile}
            />
          </div>
          <Form.Control.Feedback type="invalid" className={errors.qrFile ? "d-block" : ""}>
            {errors.qrFile}
          </Form.Control.Feedback>
          {editingId && form.qrCode?.url && !form.qrFile && <Form.Text>Pick a new image to replace the current QR.</Form.Text>}
        </Form.Group>
      </Form>
    </ResponsiveSheet>
  );
};

export default PaymentAccountModal;
