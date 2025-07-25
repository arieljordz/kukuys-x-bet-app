import React, { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";

function WithdrawFunds() {
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("success");

  const handleWithdraw = (e) => {
    e.preventDefault();

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setMessageType("danger");
      setMessage("Please enter a valid amount.");
      return;
    }

    // 🔁 Replace this with your real API call
    console.log("Withdrawal requested:", { amount: numericAmount, remarks });

    setMessageType("success");
    setMessage(`₱${numericAmount} withdrawal request submitted.`);
    setAmount("");
    setRemarks("");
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
                {message && (
                  <Alert
                    variant={messageType}
                    onClose={() => setMessage(null)}
                    dismissible
                  >
                    {message}
                  </Alert>
                )}

                <Form onSubmit={handleWithdraw}>
                  <Form.Group className="mb-3">
                    <Form.Label>Amount (₱)</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="Enter amount to withdraw"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="1"
                      step="0.01"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Remarks / Method</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      placeholder="e.g., GCash #, bank info"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </Form.Group>

                  <Button
                    variant="warning"
                    type="submit"
                    className="w-100"
                    disabled={!amount || parseFloat(amount) <= 0}
                  >
                    Request Withdrawal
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

export default WithdrawFunds;
