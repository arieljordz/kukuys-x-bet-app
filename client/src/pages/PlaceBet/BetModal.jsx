import React, { useEffect, useRef, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import ResponsiveSheet from "../../components/common/ResponsiveSheet";
import AmountField from "../../components/common/AmountField";
import { computeOdds } from "../../utils/betUtils";
import { formatCurrency } from "../../utils/formatUtils";

/**
 * Bet panel: bottom sheet on phones, centered dialog on desktop.
 * Odds come from the live pool, so the payout is an estimate and
 * flashes when someone else's bet moves the odds.
 */
const BetModal = ({ show, onClose, match, team, matchBets, wallet = 0, placing, onConfirm }) => {
  const [amount, setAmount] = useState("");
  const [oddsChanged, setOddsChanged] = useState(false);
  const prevOdds = useRef(null);
  const inputRef = useRef(null);

  const bets = (match && matchBets?.[match._id]) || {};
  const odds = match && team ? computeOdds(match, bets, team) : null;

  // Reset when opened for a new pick
  useEffect(() => {
    if (show) {
      setAmount("");
      setOddsChanged(false);
      prevOdds.current = odds;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, match?._id, team]);

  // Flash when odds move while the panel is open
  useEffect(() => {
    if (!show) return;
    if (prevOdds.current !== null && odds !== prevOdds.current) {
      setOddsChanged(true);
      const t = setTimeout(() => setOddsChanged(false), 4000);
      prevOdds.current = odds;
      return () => clearTimeout(t);
    }
    prevOdds.current = odds;
  }, [odds, show]);

  const value = parseFloat(amount);
  const hasAmount = !Number.isNaN(value) && value > 0;
  const insufficient = hasAmount && value > wallet;
  const payout = hasAmount && odds ? value * odds : null;

  const error = insufficient
    ? `Not enough balance. You have ${formatCurrency(wallet)}.`
    : null;

  const submit = (e) => {
    e?.preventDefault();
    if (!hasAmount || insufficient || placing) return;
    onConfirm(value);
  };

  if (!match || !team) return null;

  const side = team === match.teamA ? "a" : "b";

  return (
    <ResponsiveSheet
      show={show}
      onHide={placing ? () => {} : onClose}
      static={placing}
      title={
        <span className="d-flex align-items-center gap-2">
          <span className={`kx-team-dot kx-team-dot-${side}`} aria-hidden="true"></span>
          Bet on {team}
        </span>
      }
      footer={
        <>
          <Button variant="outline-secondary" onClick={onClose} disabled={placing}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={submit}
            disabled={!hasAmount || insufficient || placing}
          >
            {placing ? (
              <Spinner size="sm" animation="border" role="status" aria-label="Placing bet" />
            ) : hasAmount ? (
              `Bet ${formatCurrency(value)}`
            ) : (
              "Place bet"
            )}
          </Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <p className="text-muted small mb-3">
          {match.teamA} vs {match.teamB} · Best of {match.bestOf}
        </p>

        <AmountField
          id="bet-amount"
          label="How much do you want to bet?"
          value={amount}
          onChange={setAmount}
          max={wallet}
          error={error}
          help={`Balance: ${formatCurrency(wallet)}`}
          inputRef={inputRef}
        />

        <div className={`kx-payout ${oddsChanged ? "is-flash" : ""}`} aria-live="polite">
          <div className="d-flex justify-content-between align-items-baseline">
            <span className="text-muted">Current odds</span>
            <strong>{odds ? odds.toFixed(2) : "—"}</strong>
          </div>
          <div className="d-flex justify-content-between align-items-baseline mt-1">
            <span className="text-muted">Est. payout</span>
            <strong className="kx-payout-value">{payout ? formatCurrency(payout) : "—"}</strong>
          </div>
          <div className="small text-muted mt-2">
            {oddsChanged ? (
              <span className="kx-odds-updated">
                <i className="fas fa-arrows-rotate me-1" aria-hidden="true"></i>
                Odds updated — someone just placed a bet.
              </span>
            ) : odds ? (
              "Est. payout at current odds — may change as more bets come in."
            ) : (
              "No bets on this team yet, so odds will be set by the next bets."
            )}
          </div>
        </div>
        {/* Lets the keyboard "Go" key submit on phones */}
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </form>
    </ResponsiveSheet>
  );
};

export default BetModal;
