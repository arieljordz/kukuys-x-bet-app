import React, { useState } from "react";
import { notify } from "../../utils/alerts";

/** Small "copy" button for account numbers and the like. */
const CopyButton = ({ value, label = "Copy" }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      notify.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      notify.error("Couldn't copy. Long-press the number to copy it instead.");
    }
  };

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline-secondary kx-copy text-nowrap flex-shrink-0"
      onClick={copy}
      aria-label={`${label}: ${value}`}
    >
      <i className={`fas ${copied ? "fa-check" : "fa-copy"} me-1`} aria-hidden="true"></i>
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

export default CopyButton;
