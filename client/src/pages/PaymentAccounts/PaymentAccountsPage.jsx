import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Card } from "react-bootstrap";
import {
  getPaymentAccounts,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
} from "../../services/paymentAccountService";
import PaymentAccountForm from "./PaymentAccountForm";
import PaymentAccountRow from "./PaymentAccountRow";

const initialForm = {
  provider: "",       // e.g., GCash, PayMaya
  accountName: "",    // e.g., John Doe
  accountNumber: "",  // e.g., 09171234567
  status: "active",   // "active" or "inactive"
};

const PaymentAccountsPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const fetchAccounts = async () => {
    try {
      const res = await getPaymentAccounts();
      setAccounts(res.data);
    } catch {
      toast.error("Failed to fetch payment accounts.");
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updatePaymentAccount(editingId, form);
        toast.success("Payment account updated.");
      } else {
        await createPaymentAccount(form);
        toast.success("Payment account created.");
      }
      setForm(initialForm);
      setEditingId(null);
      fetchAccounts();
    } catch {
      toast.error("Action failed.");
    }
  };

  const handleEdit = (account) => {
    setForm({
      provider: account.provider,
      accountName: account.accountName,
      accountNumber: account.accountNumber,
      status: account.status,
    });
    setEditingId(account._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this account?")) return;
    try {
      await deletePaymentAccount(id);
      toast.success("Payment account deleted.");
      fetchAccounts();
    } catch {
      toast.error("Delete failed.");
    }
  };

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <Card className="shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Manage Payment Accounts</h5>
              </div>
              <div className="card-body">
                <PaymentAccountForm
                  form={form}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  editingId={editingId}
                />

                <table className="table table-bordered table-hover mt-4">
                  <thead className="thead-dark">
                    <tr>
                      <th>Provider</th>
                      <th>Account Name</th>
                      <th>Account Number</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((account) => (
                      <PaymentAccountRow
                        key={account._id}
                        account={account}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PaymentAccountsPage;
