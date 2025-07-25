import React, { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";

function DepositFunds() {
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("success");

  const handleDeposit = (e) => {
    e.preventDefault();

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setMessageType("danger");
      setMessage("Please enter a valid amount.");
      return;
    }

    // 🔁 Replace this with real API call
    console.log("Depositing:", { amount: numericAmount, remarks });
    setMessageType("success");
    setMessage(`₱${numericAmount} deposited successfully!`);
    setAmount("");
    setRemarks("");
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
                {message && (
                  <Alert
                    variant={messageType}
                    onClose={() => setMessage(null)}
                    dismissible
                  >
                    {message}
                  </Alert>
                )}

                <Form onSubmit={handleDeposit}>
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
                    <Form.Label>Remarks (optional)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      placeholder="e.g., GCash ref, transaction ID"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </Form.Group>

                  <Button
                    variant="success"
                    type="submit"
                    className="w-100"
                    disabled={!amount || parseFloat(amount) <= 0}
                  >
                    Submit Deposit
                  </Button>
                </Form>
              </div>
              <div className="card-footer text-muted text-end">
                Wallet top-up via admin approval.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DepositFunds;
