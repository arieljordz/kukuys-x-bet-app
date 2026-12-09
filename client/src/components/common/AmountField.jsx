import React from "react";
import { Form, InputGroup } from "react-bootstrap";
import { isValidAmountInput } from "../../utils/inputUtils";
import { formatCurrency } from "../../utils/formatUtils";

/**
 * Peso amount input with quick-pick chips.
 *
 * <AmountField id="bet-amount" label="Amount" value={amount} onChange={setAmount}
 *   quickAmounts={[50, 100, 500, 1000]} max={wallet} error="..." />
 *
 * `max` adds a "Max" chip (rounded down to whole pesos).
 */
const AmountField = ({
  id,
  label = "Amount",
  value,
  onChange,
  quickAmounts = [50, 100, 500, 1000],
  max,
  error,
  help,
  autoFocus,
  inputRef,
}) => {
  const set = (v) => onChange(String(v));
  const maxWhole = max != null ? Math.floor(max) : null;

  return (
    <Form.Group className="mb-3">
      <Form.Label htmlFor={id}>{label}</Form.Label>
      <InputGroup size="lg" hasValidation>
        <InputGroup.Text aria-hidden="true">₱</InputGroup.Text>
        <Form.Control
          id={id}
          ref={inputRef}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => isValidAmountInput(e.target.value) && onChange(e.target.value)}
          isInvalid={!!error}
          aria-describedby={`${id}-msg`}
          className="fw-semibold"
        />
        <Form.Control.Feedback type="invalid" id={`${id}-msg`}>
          {error}
        </Form.Control.Feedback>
      </InputGroup>
      {!error && help && (
        <div className="form-text" id={`${id}-msg`}>
          {help}
        </div>
      )}

      <div className="kx-chips mt-2" role="group" aria-label="Quick amounts">
        {quickAmounts.map((amt) => (
          <button
            key={amt}
            type="button"
            className={`kx-chip ${Number(value) === amt ? "active" : ""}`}
            onClick={() => set(amt)}
            disabled={maxWhole != null && amt > maxWhole}
          >
            {formatCurrency(amt).replace(".00", "")}
          </button>
        ))}
        {maxWhole != null && (
          <button
            type="button"
            className={`kx-chip ${maxWhole > 0 && Number(value) === maxWhole ? "active" : ""}`}
            onClick={() => set(maxWhole)}
            disabled={maxWhole <= 0}
          >
            Max
          </button>
        )}
      </div>
    </Form.Group>
  );
};

export default AmountField;
