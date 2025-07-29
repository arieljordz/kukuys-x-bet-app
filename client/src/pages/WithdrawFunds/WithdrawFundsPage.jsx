import React, { useState } from "react";
import { Form, Button, Spinner } from "react-bootstrap";
import { withdrawFunds } from "../../services/transactionService";
import { isValidAmountInput } from "../../utils/inputUtils";
import { toast } from "react-toastify";

function WithdrawFundsPage() {
  const [form, setForm] = useState({
    amount: "",
    paymentType: "",
    accountNumber: "",
    bankName: "",
    remarks: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const { amount, paymentType, accountNumber, bankName } = form;
    const numericAmount = parseFloat(amount);

    if (!numericAmount || numericAmount <= 0) {
      toast.error("Please enter a valid amount.");
      return false;
    }

    if (!paymentType || !accountNumber.trim()) {
      toast.error("Payment type and account number are required.");
      return false;
    }

    if (paymentType === "Bank Transfer" && !bankName.trim()) {
      toast.error("Bank name is required for Bank Transfer.");
      return false;
    }

    return true;
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      await withdrawFunds(form);

      toast.success(`₱${form.amount} withdrawal request submitted.`);
      setForm({
        amount: "",
        paymentType: "",
        accountNumber: "",
        bankName: "",
        remarks: "",
      });
    } catch (err) {
      toast.error(err?.message || "Withdrawal request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card shadow">
              <div className="card-header bg-warning text-white">
                <h5 className="mb-0">Withdraw Funds</h5>
              </div>
              <div className="card-body">
                <Form onSubmit={handleWithdraw}>
                  <Form.Group className="mb-3">
                    <Form.Label>Amount (₱)</Form.Label>
                    <Form.Control
                      type="number"
                      name="amount"
                      placeholder="Enter amount"
                      value={form.amount}
                      onChange={(e) => {
                        if (isValidAmountInput(e.target.value)) {
                          handleChange(e);
                        }
                      }}
                      min="1"
                      max="999999.99"
                      step="0.01"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Payment Type</Form.Label>
                    <Form.Control
                      as="select"
                      name="paymentType"
                      value={form.paymentType}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Select method --</option>
                      <option value="GCash">GCash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="PayMaya">PayMaya</option>
                    </Form.Control>
                  </Form.Group>

                  {form.paymentType === "Bank Transfer" && (
                    <Form.Group className="mb-3">
                      <Form.Label>Bank Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="bankName"
                        placeholder="e.g., BDO, BPI, Metrobank"
                        value={form.bankName}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  )}

                  <Form.Group className="mb-3">
                    <Form.Label>Account Number</Form.Label>
                    <Form.Control
                      type="text"
                      name="accountNumber"
                      placeholder="Enter account/mobile number"
                      value={form.accountNumber}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Remarks</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="remarks"
                      placeholder="Optional message or instructions"
                      value={form.remarks}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Button
                    variant="warning"
                    type="submit"
                    className="w-100"
                    disabled={loading}
                  >
                    {loading ? <Spinner size="sm" /> : "Request Withdrawal"}
                  </Button>
                </Form>
              </div>
              <div className="card-footer text-muted text-end">
                Withdrawals may take up to 24 hours for approval.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WithdrawFundsPage;
