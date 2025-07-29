import React from "react";
import { Container, Row, Col, Accordion, Card } from "react-bootstrap";

const Documentation = () => {
  return (
    <Container className="my-5">
      <h2 className="text-center mb-4">
        📝 Online Betting Site – How It Works
      </h2>
      <p className="text-center text-muted">
        Welcome to <strong>Kukuys X Bet</strong> – your trusted online betting
        platform. This guide will walk you through every step, so you can
        confidently enjoy the platform and place your bets.
      </p>

      <Accordion defaultActiveKey="0" className="mt-4">
        {/* Step 1 */}
        <Accordion.Item eventKey="0">
          <Accordion.Header>🔹 Step 1: Register / Login</Accordion.Header>
          <Accordion.Body>
            <p>
              <strong>Option A: Manual Registration (Recommended)</strong>
            </p>
            <ul>
              <li>
                Click <em>Register manually</em>.
              </li>
              <li>Enter your name, email, and password.</li>
              <li>Log in after registering.</li>
            </ul>
            <p>
              <strong>Option B: Google Login (Alternative)</strong>
            </p>
            <ul>
              <li>
                Click <em>Login with Google</em>.
              </li>
              <li>First-time login will auto-register you.</li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        {/* Step 2 */}
        <Accordion.Item eventKey="1">
          <Accordion.Header>🔹 Step 2: Add Funds (Cash In)</Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>
                Go to <strong>Deposit Funds</strong> page.
              </li>
              <li>
                Enter your amount, select payment method, and upload proof of
                payment.
              </li>
              <li>
                Wait for admin to verify. Once approved:
                <ul>
                  <li>You’ll receive a notification.</li>
                  <li>Your wallet balance is updated.</li>
                </ul>
              </li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        {/* Step 3 */}
        <Accordion.Item eventKey="2">
          <Accordion.Header>🔹 Step 3: View Available Matches (Admin Side)</Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>
                Navigate to the <strong>Matches</strong> page.
              </li>
              <li>
                Each match shows a status:
                <ul>
                  <li>🟢 Upcoming: Open for betting</li>
                  <li>🟡 Ongoing: Already started, betting disabled</li>
                  <li>🔴 Completed: Already finished, no longer visible</li>
                </ul>
              </li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        {/* Step 4 */}
        <Accordion.Item eventKey="3">
          <Accordion.Header>🔹 Step 4: Place a Bet</Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>
                Select an <strong>upcoming match</strong>.
              </li>
              <li>Choose your team: Team A or Team B.</li>
              <li>Enter your bet amount.</li>
              <li>See your odds and potential winnings.</li>
              <li>
                Confirm your bet. Your wallet will be deducted automatically.
              </li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        {/* Step 5 */}
        <Accordion.Item eventKey="4">
          <Accordion.Header>🔹 Step 5: Track Your Bets</Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>
                Go to <strong>Bet History</strong>.
              </li>
              <li>View placed bets, results, and winnings.</li>
              <li>Winnings are automatically credited after match ends.</li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        {/* Step 6 */}
        <Accordion.Item eventKey="5">
          <Accordion.Header>
            🔹 Step 6: Withdraw Funds (Cash Out)
          </Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>
                Visit <strong>Withdraw Funds</strong> page.
              </li>
              <li>Enter amount and payment details.</li>
              <li>Wait for admin approval.</li>
              <li>Payout is sent once approved.</li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>

        {/* Step 7 */}
        <Accordion.Item eventKey="6">
          <Accordion.Header>🔹 Step 7: View All Transactions</Accordion.Header>
          <Accordion.Body>
            <ul>
              <li>
                Go to the <strong>Transactions</strong> page.
              </li>
              <li>
                See:
                <ul>
                  <li>✅ Deposit requests and statuses</li>
                  <li>✅ Withdrawal history</li>
                  <li>✅ Timestamps and references</li>
                  <li>✅ Verified by which admin</li>
                </ul>
              </li>
            </ul>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      <Card className="mt-5">
        <Card.Body>
          <h5>🧠 Tips & Reminders</h5>
          <ul>
            <li>
              You can only bet on <strong>upcoming matches</strong>.
            </li>
            <li>Multiple bets allowed if you have enough balance.</li>
            <li>
              <strong>Betting is locked</strong> once the match starts.
            </li>
            <li>Winnings are credited automatically.</li>
            <li>Admins may reject invalid deposits/withdrawals.</li>
          </ul>
          <p>
            📞 Need help? Message us on Facebook 👉{" "}
            <a
              href="https://www.facebook.com/arieljordz/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Kuys Jordz
            </a>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Documentation;
