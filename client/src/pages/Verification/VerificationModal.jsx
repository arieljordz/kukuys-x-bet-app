import React from "react";
import { Modal, Button } from "react-bootstrap";

const VerificationModal = ({ isOpen, onClose, proofUrl }) => {
  if (!proofUrl) return null;

  return (
    <Modal show={isOpen} onHide={onClose} backdrop="static" size="md" centered>
      <Modal.Header closeButton>
        <Modal.Title>Proof of Payment</Modal.Title>
      </Modal.Header>

      <Modal.Body className="text-center p-3">
        <img
          src={proofUrl}
          alt="Proof"
          className="img-fluid"
          style={{
            maxHeight: "70vh",
            objectFit: "contain",
            borderRadius: "6px",
          }}
        />
      </Modal.Body>

      <Modal.Footer className="justify-content-center">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default VerificationModal;
