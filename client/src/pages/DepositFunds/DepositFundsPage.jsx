import React, { useEffect, useState } from "react";
import { Form, Button, Spinner, Image } from "react-bootstrap";
import { getPaymentAccounts } from "../../services/paymentAccountService";
import { depositFunds } from "../../services/transactionService";
import { TransactionTypeEnum } from "../../enums/enums";
import { isValidAmountInput } from "../../utils/inputUtils";
import { toast } from "react-toastify";

function DepositFundsPage() {
  const [form, setForm] = useState({
    amount: "",
    reference: "",
    proofImage: null,
    selectedAccountId: "",
  });
  const [paymentAccounts, setPaymentAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load active payment accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await getPaymentAccounts();
        const activeAccounts = res.data.filter(
          (acc) => acc.status === "active"
        );
        setPaymentAccounts(activeAccounts);
      } catch (err) {
        console.error("Failed to load accounts:", err);
        // toast.error("Failed to load payment accounts.");
      }
    };
    fetchAccounts();
  }, []);

  // Update selectedAccount on selection change
  useEffect(() => {
    const selected = paymentAccounts.find(
      (acc) => acc._id === form.selectedAccountId
    );
    setSelectedAccount(selected || null);
  }, [form.selectedAccountId, paymentAccounts]);

  // Unified input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    setForm((prev) => ({ ...prev, proofImage: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numericAmount = parseFloat(form.amount);
    if (!numericAmount || numericAmount <= 0 || !selectedAccount) {
      toast.error("Please enter a valid amount and select a payment account.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("type", TransactionTypeEnum.DEPOSIT);
      formData.append("amount", numericAmount);
      formData.append("reference", form.reference);

      const paymentDetails = {
        accountNumber: selectedAccount.accountNumber,
        paymentType: selectedAccount.provider,
      };
      if (selectedAccount.bankName) {
        paymentDetails.bankName = selectedAccount.bankName;
      }

      formData.append("paymentDetails", JSON.stringify(paymentDetails));

      if (form.proofImage) {
        formData.append("proofImage", form.proofImage);
      }

      await depositFunds(formData);
      toast.success("Deposit submitted for review.");

      // Reset form
      setForm({
        amount: "",
        reference: "",
        proofImage: null,
        selectedAccountId: "",
      });
    } catch (err) {
      console.error("Deposit error:", err);
      toast.error("Failed to submit deposit.");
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
              <div className="card-header bg-success text-white">
                <h5 className="mb-0">Deposit Funds</h5>
              </div>
              <div className="card-body">
                <Form onSubmit={handleSubmit} encType="multipart/form-data">
                  <Form.Group className="mb-3">
                    <Form.Label>Select Payment Account</Form.Label>
                    <Form.Control
                      as="select"
                      name="selectedAccountId"
                      value={form.selectedAccountId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Select Account --</option>
                      {paymentAccounts.map((acc) => (
                        <option key={acc._id} value={acc._id}>
                          {acc.provider}
                        </option>
                      ))}
                    </Form.Control>
                  </Form.Group>

                  {selectedAccount && (
                    <div className="mb-3 border rounded p-3 bg-light">
                      {selectedAccount.bankName && (
                        <>
                          <strong>Bank Name:</strong> {selectedAccount.bankName}
                          <br />
                        </>
                      )}
                      <strong>Account Name:</strong>{" "}
                      {selectedAccount.accountName}
                      <br />
                      <strong>Account Number:</strong>{" "}
                      {selectedAccount.accountNumber}
                      {selectedAccount.qrCode?.url && (
                        <div className="mt-3 text-center">
                          <Image
                            src={selectedAccount.qrCode.url}
                            alt="QR Code"
                            fluid
                            style={{
                              maxWidth: "200px",
                              border: "1px solid #ccc",
                            }}
                          />
                          <div
                            className="mt-1 text-muted"
                            style={{ fontSize: "0.9rem" }}
                          >
                            Scan to pay via QR Code
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <Form.Group className="mb-3">
                    <Form.Label>Amount (₱)</Form.Label>
                    <Form.Control
                      type="number"
                      name="amount"
                      placeholder="Enter deposit amount"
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
                    <Form.Label>Remarks / Reference</Form.Label>
                    <Form.Control
                      type="text"
                      name="reference"
                      placeholder="e.g., GCash ref number"
                      value={form.reference}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Proof of Payment (image)</Form.Label>
                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    variant="success"
                    className="w-100"
                    disabled={loading}
                  >
                    {loading ? <Spinner size="sm" /> : "Submit Deposit"}
                  </Button>
                </Form>
              </div>
              <div className="card-footer text-muted text-end">
                Wallet top-up is subject to admin approval.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DepositFundsPage;
