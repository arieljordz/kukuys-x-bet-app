import React, { useState } from "react";
import { Form, InputGroup } from "react-bootstrap";

/** Password field with a show/hide toggle. Passes other props to Form.Control. */
const PasswordInput = ({ id, ...props }) => {
  const [visible, setVisible] = useState(false);

  return (
    <InputGroup>
      <Form.Control id={id} type={visible ? "text" : "password"} {...props} />
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={id}
      >
        <i className={`fas ${visible ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true"></i>
      </button>
    </InputGroup>
  );
};

export default PasswordInput;
