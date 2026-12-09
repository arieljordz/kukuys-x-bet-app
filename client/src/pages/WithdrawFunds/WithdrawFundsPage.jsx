import React, { useState } from "react";
import { Form, Button, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { withdrawFunds } from "../../services/transactionService";
import { PaymentAccountEnum } from "../../enums/enums";
import AmountField from "../../components/common/AmountField";
import { formatCurrency } from "../../utils/formatUtils";
import { confirmAction, notify } from "../../utils/alerts";

const methods = [
  { value: PaymentAccountEnum.GCASH, icon: "fas fa-mobile-screen" },
  { value: PaymentAccountEnum.PAYMAYA, icon: "fas fa-mobile-screen" },
  { value: PaymentAccountEnum.BANK_TRANSFER, icon: "fas fa-building-columns" },
];

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const emptyForm = { amount: "", paymentType: "", accountNumber: "", bankName: "", remarks: "" };

function WithdrawFundsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const balance = user?.wallet ?? 0;
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isBank = form.paymentType === PaymentAccountEnum.BANK_TRANSFER;

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const found = {};
    const value = parseFloat(form.amount);
    if (!value || value <= 0) found.amount = "Enter how much to withdraw.";
    else if (value > balance) found.amount = `You can withdraw up to ${formatCurrency(balance)}.`;
    if (!form.paymentType) found.paymentType = "Choose where to send the money.";
    if (isBank && !form.bankName.trim()) found.bankName = "Enter your bank's name.";
    if (!form.accountNumber.trim())
      found.accountNumber = isBank ? "Enter your account number." : "Enter your mobile number.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const value = parseFloat(form.amount);
    const destination = isBank ? `${form.bankName} ${form.accountNumber}` : `${form.paymentType} ${form.accountNumber}`;

    const ok = await confirmAction({
      title: `Withdraw ${formatCurrency(value)}?`,
      html: `It will be sent to <strong>${escapeHtml(destination)}</strong> after an admin approves it.<br/>Please double-check the number.`,
      confirmText: "Request withdrawal",
    });
    if (!ok) return;

    try {
      setSubmitting(true);
      await withdrawFunds({ ...form, amount: value });
      notify.success(`Withdrawal of ${formatCurrency(value)} requested. We'll notify you once it's sent.`);
      navigate("/wallet");
    } catch (err) {
      notify.error(err?.message || "Your withdrawal request didn't go through. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit} noValidate className="kx-form-card card">
      <div className="card-body">
        <AmountField
          id="withdraw-amount"
          label="Amount to withdraw"
          value={form.amount}
          onChange={(v) => set("amount", v)}
          quickAmounts={[100, 500, 1000]}
          max={balance}
          error={errors.amount}
          help={`Available: ${formatCurrency(balance)}`}
        />

        <fieldset className="mb-3">
          <legend className="form-label fs-6">Send to</legend>
          <div className="kx-account-options kx-account-options-row" role="radiogroup">
            {methods.map((m) => (
              <label
                key={m.value}
                className={`kx-account-option ${form.paymentType === m.value ? "is-selected" : ""}`}
              >
                <input
                  type="radio"
                  name="paymentType"
                  className="visually-hidden"
                  value={m.value}
                  checked={form.paymentType === m.value}
                  onChange={() => set("paymentType", m.value)}
                />
                <i className={m.icon} aria-hidden="true"></i>
                <span className="fw-semibold">{m.value}</span>
              </label>
            ))}
          </div>
          {errors.paymentType && <div className="invalid-feedback d-block">{errors.paymentType}</div>}
        </fieldset>

        {isBank && (
          <Form.Group className="mb-3" controlId="withdraw-bank">
            <Form.Label>Bank name</Form.Label>
            <Form.Control
              type="text"
              placeholder="e.g. BDO, BPI, Metrobank"
              value={form.bankName}
              onChange={(e) => set("bankName", e.target.value)}
              isInvalid={!!errors.bankName}
            />
            <Form.Control.Feedback type="invalid">{errors.bankName}</Form.Control.Feedback>
          </Form.Group>
        )}

        {form.paymentType && (
          <Form.Group className="mb-3" controlId="withdraw-account">
            <Form.Label>{isBank ? "Account number" : `${form.paymentType} mobile number`}</Form.Label>
            <Form.Control
              type="text"
              inputMode={isBank ? "numeric" : "tel"}
              autoComplete={isBank ? "off" : "tel"}
              placeholder={isBank ? "Account number" : "09XX XXX XXXX"}
              value={form.accountNumber}
              onChange={(e) => set("accountNumber", e.target.value)}
              isInvalid={!!errors.accountNumber}
            />
            <Form.Control.Feedback type="invalid">{errors.accountNumber}</Form.Control.Feedback>
          </Form.Group>
        )}

        <Form.Group className="mb-4" controlId="withdraw-remarks">
          <Form.Label>
            Note for the admin <span className="text-muted fw-normal">(optional)</span>
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            placeholder="Anything we should know?"
            value={form.remarks}
            onChange={(e) => set("remarks", e.target.value)}
          />
        </Form.Group>

        <Button type="submit" variant="primary" size="lg" className="w-100" disabled={submitting || balance <= 0}>
          {submitting ? (
            <Spinner size="sm" animation="border" role="status" aria-label="Submitting withdrawal" />
          ) : (
            "Request withdrawal"
          )}
        </Button>
        <p className="small text-muted text-center mt-2 mb-0">
          {balance <= 0
            ? "Your balance is empty, so there's nothing to withdraw yet."
            : "Withdrawals are reviewed by an admin and may take up to 24 hours."}
        </p>
      </div>
    </Form>
  );
}

export default WithdrawFundsPage;
