import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { Card } from "react-bootstrap";
import {
  getPaymentAccounts,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
} from "../../services/paymentAccountService";
import PaymentAccountTable from "./PaymentAccountTable";
import PaymentAccountModal from "./PaymentAccountModal";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";

const initialForm = {
  provider: "",
  accountName: "",
  accountNumber: "",
  status: "active",
  qrCode: null, // ✅ Updated field name
};

const PaymentAccountsPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const statusColorMap = {
    active: "success",
    inactive: "secondary",
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await getPaymentAccounts();
      setAccounts(res.data);
    } catch {
      toast.error("Failed to fetch payment accounts.");
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "qrCode") {
      setForm({ ...form, qrCode: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("provider", form.provider);
    formData.append("accountName", form.accountName);
    formData.append("accountNumber", form.accountNumber);
    formData.append("status", form.status);
    if (form.qrCode) formData.append("qrCode", form.qrCode); // ✅ Correct key

    try {
      if (editingId) {
        await updatePaymentAccount(editingId, formData);
        toast.success("Payment account updated.");
      } else {
        await createPaymentAccount(formData);
        toast.success("Payment account created.");
      }

      setForm(initialForm);
      setEditingId(null);
      setIsModalOpen(false);
      fetchAccounts();
    } catch {
      toast.error("Action failed.");
    }
  };

  const handleEdit = (account) => {
    setForm({
      ...account,
      qrCode: account.qrCode || null, // Could be a string URL
    });
    setEditingId(account._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await deletePaymentAccount(id);
        Swal.fire("Deleted!", "Payment account has been deleted.", "success");
        fetchAccounts();
      } catch {
        Swal.fire("Error", "Delete failed. Please try again.", "error");
      }
    }
  };

  const filteredAccounts = accounts.filter((account) =>
    [account.provider, account.accountName, account.accountNumber].some((val) =>
      val.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const totalItems = filteredAccounts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAccounts.slice(indexOfFirstItem, indexOfLastItem);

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
                <div className="mb-3">
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setForm(initialForm);
                      setEditingId(null);
                      setIsModalOpen(true);
                    }}
                  >
                    <i className="fas fa-plus mr-1"></i> Add Payment Account
                  </button>
                </div>

                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) =>
                    setItemsPerPage(val === "All" ? totalItems : parseInt(val, 10))
                  }
                />

                <PaymentAccountTable
                  accounts={currentItems}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  statusColorMap={statusColorMap}
                />

                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  indexOfFirstItem={indexOfFirstItem}
                  indexOfLastItem={indexOfLastItem}
                  onPageChange={setCurrentPage}
                />
              </div>
            </Card>
          </div>
        </div>

        <PaymentAccountModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          editingId={editingId}
        />
      </div>
    </section>
  );
};

export default PaymentAccountsPage;
