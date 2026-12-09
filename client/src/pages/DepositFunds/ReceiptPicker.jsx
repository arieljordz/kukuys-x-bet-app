import React, { useEffect, useRef, useState } from "react";

/** Proof-of-payment picker: take a photo or choose from the gallery, with preview. */
const ReceiptPicker = ({ file, onChange, error }) => {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (f) onChange(f);
    e.target.value = ""; // allow choosing the same file again
  };

  return (
    <div className="mb-3">
      <div className="form-label" id="receipt-label">
        Proof of payment <span className="text-muted fw-normal">(screenshot or photo)</span>
      </div>

      {preview ? (
        <div className="kx-receipt-preview">
          <img src={preview} alt="Selected receipt" />
          <div className="d-flex flex-column gap-2 justify-content-center">
            <div className="small text-muted text-break">{file.name}</div>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => galleryRef.current?.click()}>
              <i className="fas fa-rotate me-1" aria-hidden="true"></i>Change
            </button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange(null)}>
              <i className="fas fa-trash-can me-1" aria-hidden="true"></i>Remove
            </button>
          </div>
        </div>
      ) : (
        <div className="kx-receipt-actions" role="group" aria-labelledby="receipt-label">
          <button type="button" className="btn btn-outline-secondary" onClick={() => cameraRef.current?.click()}>
            <i className="fas fa-camera me-2" aria-hidden="true"></i>Take photo
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => galleryRef.current?.click()}>
            <i className="fas fa-image me-2" aria-hidden="true"></i>Choose image
          </button>
        </div>
      )}

      {error && (
        <div className="invalid-feedback d-block" role="alert">
          {error}
        </div>
      )}

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
      <input ref={galleryRef} type="file" accept="image/*" hidden onChange={pick} />
    </div>
  );
};

export default ReceiptPicker;
