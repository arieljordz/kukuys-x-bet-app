import React, { useEffect, useRef } from "react";
import { Modal, Button } from "react-bootstrap";
import { isValidAmountInput } from "../../utils/inputUtils";
import { formatCurrency } from "../../utils/formatUtils";

const BetModal = ({
  show,
  onClose,
  teamName,
  betAmount,
  potentialPayout,
  handleConfirmBet,
  setBetAmount,
  userWallet,
}) => {
  const inputRef = useRef(null);

  useEffect(() => {
    if (show && inputRef.current) {
      const timer = setTimeout(() => {
        inputRef.current.focus();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [show]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (isValidAmountInput(val)) {
      setBetAmount(val);
    }
  };

  const numericBetAmount = parseFloat(betAmount);
  const isValidNumber = !isNaN(numericBetAmount);
  const hasInsufficientFunds = isValidNumber && numericBetAmount > userWallet;

  return (
    <Modal show={show} onHide={onClose} backdrop="static" centered>
      <Modal.Header closeButton>
        <Modal.Title>Place Bet - {teamName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <label>Enter Amount:</label>
        <input
          ref={inputRef}
          type="text"
          className="form-control"
          placeholder="Enter bet amount (₱)"
          value={betAmount}
          onChange={handleInputChange}
          inputMode="decimal"
        />
        <div className="mt-3">
          {/* <p>
            <strong>Potential Payout:</strong>{" "}
            {isValidNumber ? formatCurrency(potentialPayout) : " ₱ 0.00"}
          </p> */}
          {hasInsufficientFunds && (
            <p className="text-danger mt-2">
              Not enough balance. Available: {formatCurrency(userWallet)}
            </p>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleConfirmBet}
          disabled={
            !isValidNumber || numericBetAmount <= 0 || hasInsufficientFunds
          }
        >
          Confirm Bet
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default BetModal;
