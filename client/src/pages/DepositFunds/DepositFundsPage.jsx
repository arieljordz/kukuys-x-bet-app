import React, { useEffect, useState } from "react";
import { Form, Button, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { getPaymentAccounts } from "../../services/paymentAccountService";
import { depositFunds } from "../../services/transactionService";
import { TransactionTypeEnum } from "../../enums/enums";
import AmountField from "../../components/common/AmountField";
import CopyButton from "../../components/common/CopyButton";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonCard } from "../../components/common/Skeleton";
import ReceiptPicker from "./ReceiptPicker";
import { notify } from "../../utils/alerts";

const MAX_RECEIPT_MB = 10;

const providerIcon = (provider = "") =>
  /bank/i.test(provider) ? "fas fa-building-columns" : "fas fa-mobile-screen";

function DepositFundsPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await getPaymentAccounts();
        const active = res.data.filter((a) => a.status === "active");
        setAccounts(active);
        if (active.length === 1) setAccountId(active[0]._id);
      } catch (err) {
        console.error("Failed to load accounts:", err);
      } finally {
        setLoadingAccounts(false);
      }
    })();
  }, []);

  const selected = accounts.find((a) => a._id === accountId);

  const clearError = (key) => errors[key] && setErrors((e) => ({ ...e, [key]: undefined }));

  const validate = () => {
    const found = {};
    const value = parseFloat(amount);
    if (!selected) found.account = "Choose where you sent the money.";
    if (!value || value <= 0) found.amount = "Enter the amount you sent.";
    if (receipt && receipt.size > MAX_RECEIPT_MB * 1024 * 1024)
      found.receipt = `Image is too large. Use one under ${MAX_RECEIPT_MB} MB.`;
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append("type", TransactionTypeEnum.DEPOSIT);
    formData.append("amount", parseFloat(amount));
    formData.append("reference", reference);
    const paymentDetails = {
      accountNumber: selected.accountNumber,
      paymentType: selected.provider,
      ...(selected.bankName ? { bankName: selected.bankName } : {}),
    };
    formData.append("paymentDetails", JSON.stringify(paymentDetails));
    if (receipt) formData.append("proofImage", receipt);

    try {
      setSubmitting(true);
      await depositFunds(formData);
      notify.success("Deposit sent for review. We'll notify you once it's approved.");
      navigate("/wallet");
    } catch (err) {
      console.error("Deposit error:", err);
      notify.error(err?.message || "Your deposit didn't go through. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAccounts) return <SkeletonCard lines={5} />;

  if (accounts.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon="fas fa-building-columns"
          title="Deposits are paused"
          message="There are no payment accounts available right now. Please check back later."
        />
      </div>
    );
  }

  return (
    <Form onSubmit={handleSubmit} noValidate className="kx-form-card card">
      <div className="card-body">
        <ol className="kx-steps">
          <li>
            <h2 className="h6">Send money to one of these accounts</h2>
            <div className="kx-account-options" role="radiogroup" aria-label="Payment account">
              {accounts.map((acc) => (
                <label
                  key={acc._id}
                  className={`kx-account-option ${accountId === acc._id ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="account"
                    className="visually-hidden"
                    value={acc._id}
                    checked={accountId === acc._id}
                    onChange={() => {
                      setAccountId(acc._id);
                      clearError("account");
                    }}
                  />
                  <i className={providerIcon(acc.provider)} aria-hidden="true"></i>
                  <span className="fw-semibold">{acc.provider}</span>
                  {accountId === acc._id && (
                    <i className="fas fa-circle-check ms-auto text-primary" aria-hidden="true"></i>
                  )}
                </label>
              ))}
            </div>
            {errors.account && <div className="invalid-feedback d-block">{errors.account}</div>}

            {selected && (
              <div className="kx-account-details">
                {selected.bankName && (
                  <div className="kx-detail-row">
                    <span className="text-muted">Bank</span>
                    <span className="fw-semibold">{selected.bankName}</span>
                  </div>
                )}
                <div className="kx-detail-row">
                  <span className="text-muted">Account name</span>
                  <span className="fw-semibold">{selected.accountName}</span>
                </div>
                <div className="kx-detail-row">
                  <span className="text-muted">Account number</span>
                  <span className="d-flex align-items-center gap-2">
                    <span className="fw-bold">{selected.accountNumber}</span>
                    <CopyButton value={selected.accountNumber} label="Copy account number" />
                  </span>
                </div>
                {selected.qrCode?.url && (
                  <div className="text-center mt-3">
                    <img
                      src={selected.qrCode.url}
                      alt={`QR code for ${selected.provider} ${selected.accountName}`}
                      className="kx-qr"
                      onError={(e) => {
                        // Hide the QR block if the image can't be loaded
                        e.currentTarget.parentElement.hidden = true;
                      }}
                    />
                    <div className="small text-muted mt-1">Scan with your {selected.provider} app</div>
                  </div>
                )}
              </div>
            )}
          </li>

          <li>
            <h2 className="h6">Tell us what you sent</h2>
            <AmountField
              id="deposit-amount"
              label="Amount sent"
              value={amount}
              onChange={(v) => {
                setAmount(v);
                clearError("amount");
              }}
              quickAmounts={[100, 500, 1000, 5000]}
              error={errors.amount}
            />
            <Form.Group className="mb-3" controlId="deposit-reference">
              <Form.Label>
                Reference number <span className="text-muted fw-normal">(optional)</span>
              </Form.Label>
              <Form.Control
                type="text"
                inputMode="text"
                autoComplete="off"
                placeholder="e.g. GCash ref no."
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </Form.Group>
          </li>

          <li>
            <h2 className="h6">Attach your receipt</h2>
            <ReceiptPicker
              file={receipt}
              onChange={(f) => {
                setReceipt(f);
                clearError("receipt");
              }}
              error={errors.receipt}
            />
          </li>
        </ol>

        <Button type="submit" variant="primary" size="lg" className="w-100" disabled={submitting}>
          {submitting ? (
            <Spinner size="sm" animation="border" role="status" aria-label="Submitting deposit" />
          ) : (
            "Submit deposit"
          )}
        </Button>
        <p className="small text-muted text-center mt-2 mb-0">
          Your balance updates once an admin approves the deposit.
        </p>
      </div>
    </Form>
  );
}

export default DepositFundsPage;
