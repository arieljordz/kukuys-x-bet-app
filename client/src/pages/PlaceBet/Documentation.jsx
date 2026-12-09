import React from "react";
import { Link } from "react-router-dom";
import { Accordion } from "react-bootstrap";
import PageHeader from "../../components/common/PageHeader";

const steps = [
  {
    icon: "fas fa-user-plus",
    title: "Create an account or log in",
    body: (
      <ul>
        <li>
          <strong>Email sign-up (recommended):</strong> tap <em>Create one</em> on the login screen and enter
          your name, username, email and a password.
        </li>
        <li>
          <strong>Google:</strong> tap the Google button. Your first Google login creates the account for you.
        </li>
      </ul>
    ),
  },
  {
    icon: "fas fa-arrow-down",
    title: "Add funds to your wallet",
    body: (
      <ul>
        <li>
          Open <Link to="/wallet/deposit">Wallet → Deposit</Link>.
        </li>
        <li>Pick an account, send the money with your GCash, PayMaya or bank app, then tap <em>Copy</em> to grab the number.</li>
        <li>Enter the amount you sent and attach a photo or screenshot of your receipt.</li>
        <li>An admin checks it. Once approved you get a notification and your balance goes up.</li>
      </ul>
    ),
  },
  {
    icon: "fas fa-calendar-check",
    title: "Find an open match",
    body: (
      <ul>
        <li>
          Go to <Link to="/place-bet">Place Bet</Link>. Each match shows its status:
          <ul>
            <li>
              <strong>Open</strong> — taking bets, with a countdown to the start.
            </li>
            <li>
              <strong>Live</strong> — already started, betting is closed.
            </li>
            <li>
              <strong>Finished / Cancelled</strong> — no more bets.
            </li>
          </ul>
        </li>
        <li>Tap <em>Show lineup</em> to see each team's players.</li>
      </ul>
    ),
  },
  {
    icon: "fas fa-hand-pointer",
    title: "Place a bet",
    body: (
      <ul>
        <li>Tap the odds button of the team you want to back.</li>
        <li>Enter an amount or tap a quick amount (₱50, ₱100, ₱500, ₱1,000 or Max).</li>
        <li>
          Check the <strong>estimated payout</strong>. Odds come from the betting pool, so they move as other
          people bet — the panel shows <em>Odds updated</em> when that happens.
        </li>
        <li>Tap <em>Place bet</em>. The amount is taken from your wallet right away.</li>
      </ul>
    ),
  },
  {
    icon: "fas fa-clock-rotate-left",
    title: "Track your bets",
    body: (
      <ul>
        <li>
          Open <Link to="/bet-history">Bet History</Link> to see every bet, its status and payout.
        </li>
        <li>Winnings are credited to your wallet automatically when the match ends.</li>
      </ul>
    ),
  },
  {
    icon: "fas fa-arrow-up",
    title: "Withdraw your winnings",
    body: (
      <ul>
        <li>
          Open <Link to="/wallet/withdraw">Wallet → Withdraw</Link>.
        </li>
        <li>Enter the amount, choose GCash, PayMaya or bank, and enter your number.</li>
        <li>After an admin approves it (usually within 24 hours), the money is sent to you.</li>
        <li>
          Every deposit and withdrawal is listed in <Link to="/wallet/history">Wallet → History</Link>.
        </li>
      </ul>
    ),
  },
];

const Documentation = () => (
  <section className="kx-docs">
    <PageHeader
      title="How betting works"
      subtitle="Everything you need to go from sign-up to your first payout."
    />

    <Accordion defaultActiveKey="0" className="kx-docs-steps">
      {steps.map((s, i) => (
        <Accordion.Item eventKey={String(i)} key={s.title}>
          <Accordion.Header>
            <span className="kx-doc-step" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <span className="visually-hidden">Step {i + 1}: </span>
              {s.title}
            </span>
          </Accordion.Header>
          <Accordion.Body>{s.body}</Accordion.Body>
        </Accordion.Item>
      ))}
    </Accordion>

    <div className="card mt-4">
      <div className="card-body">
        <h2 className="h6">
          <i className="fas fa-lightbulb me-2 text-warning" aria-hidden="true"></i>Good to know
        </h2>
        <ul className="mb-3">
          <li>You can only bet on <strong>Open</strong> matches; betting locks when a match starts.</li>
          <li>You can place several bets as long as you have enough balance.</li>
          <li>Admins may decline deposits or withdrawals that can't be verified.</li>
        </ul>
        <p className="mb-0">
          Need help? Message us on Facebook:{" "}
          <a href="https://www.facebook.com/arieljordz/" target="_blank" rel="noopener noreferrer">
            Kuys Jordz
          </a>
        </p>
      </div>
    </div>
  </section>
);

export default Documentation;
