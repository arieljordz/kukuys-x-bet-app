import React, { useEffect, useState } from "react";
import { Form, Button, Spinner, Image } from "react-bootstrap";
import { getPaymentAccounts } from "../../services/paymentAccountService";
import { depositFunds } from "../../services/transactionService";
import { TransactionTypeEnum } from "../../enums/enums";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function DepositFundsPage() {
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [proofImage, setProofImage] = useState(null);
  const [paymentAccounts, setPaymentAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const res = await getPaymentAccounts();
        const activeAccounts = res.data.filter((acc) => acc.status === "active");
        setPaymentAccounts(activeAccounts);
      } catch (err) {
        console.error("Failed to load accounts:", err);
        toast.error("Failed to load payment accounts.");
      }
    };
    fetchAccounts();
  }, []);

  useEffect(() => {
    const selected = paymentAccounts.find((acc) => acc._id === selectedAccountId);
    setSelectedAccount(selected || null);
  }, [selectedAccountId, paymentAccounts]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0 || !selectedAccountId) {
      toast.error("Please enter a valid amount and select a payment account.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("type", TransactionTypeEnum.DEPOSIT);
      formData.append("amount", numericAmount);
      formData.append("reference", reference);
      formData.append("paymentAccount", selectedAccountId);
      if (proofImage) formData.append("proofImage", proofImage);

      await depositFunds(formData);

      toast.success("Deposit submitted for review.");

      // Reset form
      setAmount("");
      setReference("");
      setProofImage(null);
      setSelectedAccountId("");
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
                    <Form.Select
                      value={selectedAccountId}
                      onChange={(e) => setSelectedAccountId(e.target.value)}
                      required
                    >
                      <option value="">-- Select an account --</option>
                      {paymentAccounts.map((acc) => (
                        <option key={acc._id} value={acc._id}>
                          {acc.provider} - {acc.accountName}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  {selectedAccount && (
                    <div className="mb-3 border rounded p-3 bg-light">
                      <strong>Account Number:</strong> {selectedAccount.accountNumber}

                      {selectedAccount.qrCode && (
                        <div className="mt-3 text-center">
                          <Image
                            src={selectedAccount.qrCode.url}
                            alt="QR Code"
                            fluid
                            style={{ maxWidth: "200px", border: "1px solid #ccc" }}
                          />
                          <div className="mt-1 text-muted" style={{ fontSize: "0.9rem" }}>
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
                      placeholder="Enter deposit amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="1"
                      step="0.01"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Remarks / Reference</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g., GCash ref number"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Proof of Payment (image)</Form.Label>
                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProofImage(e.target.files[0])}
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
