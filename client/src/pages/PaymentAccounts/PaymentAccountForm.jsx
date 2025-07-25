import React from "react";

const PaymentAccountForm = ({ form, onChange, onSubmit, editingId }) => {
  return (
    <form onSubmit={onSubmit}>
      <div className="form-row">
        <div className="form-group col-md-4">
          <label>Provider</label>
          <input
            type="text"
            className="form-control"
            name="provider"
            value={form.provider}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group col-md-4">
          <label>Account Name</label>
          <input
            type="text"
            className="form-control"
            name="accountName"
            value={form.accountName}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group col-md-4">
          <label>Account Number</label>
          <input
            type="text"
            className="form-control"
            name="accountNumber"
            value={form.accountNumber}
            onChange={onChange}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group col-md-4">
          <label>Status</label>
          <select
            className="form-control"
            name="status"
            value={form.status}
            onChange={onChange}
            required
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="form-group col-md-8 d-flex align-items-end justify-content-end">
          <button type="submit" className="btn btn-success">
            {editingId ? "Update" : "Create"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PaymentAccountForm;
