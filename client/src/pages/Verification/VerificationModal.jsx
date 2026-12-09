import React, { useState } from "react";
import ResponsiveSheet from "../../components/common/ResponsiveSheet";
import { formatCurrency } from "../../utils/formatUtils";

const ProofImage = ({ txn }) => {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <div className="kx-empty py-4">
        <i className="fas fa-image fa-2x mb-2 text-muted" aria-hidden="true"></i>
        <p className="mb-0">This receipt image couldn't be loaded. It may have been removed.</p>
      </div>
    );
  }
  return (
    <img
      src={txn.proofImage}
      alt={`Receipt for ${formatCurrency(txn.amount)} from ${txn.user?.name || "player"}`}
      className="kx-proof-img"
      onError={() => setBroken(true)}
    />
  );
};

/** Receipt viewer: bottom sheet on phones, dialog on desktop. */
const VerificationModal = ({ txn, onClose }) => (
  <ResponsiveSheet
    show={!!txn}
    onHide={onClose}
    title="Proof of payment"
    footer={
      txn?.proofImage && (
        <a href={txn.proofImage} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary">
          <i className="fas fa-up-right-from-square me-2" aria-hidden="true"></i>Open full size
        </a>
      )
    }
  >
    {txn && (
      <>
        <p className="text-muted small mb-3">
          {txn.user?.name || "Player"} · {formatCurrency(txn.amount)}
          {txn.reference && <> · Ref {txn.reference}</>}
        </p>
        <ProofImage key={txn._id} txn={txn} />
      </>
    )}
  </ResponsiveSheet>
);

export default VerificationModal;
