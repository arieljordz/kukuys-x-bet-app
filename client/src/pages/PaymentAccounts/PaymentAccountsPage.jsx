import React, { useEffect, useState, useMemo } from "react";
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
  bankName: "",
  accountName: "",
  accountNumber: "",
  status: "active",
  qrCode: null,
};

const statusColorMap = {
  active: "success",
  inactive: "secondary",
};

const PaymentAccountsPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "qrCode" ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    for (const key in form) {
      if (form[key]) formData.append(key, form[key]);
    }

    try {
      if (editingId) {
        await updatePaymentAccount(editingId, formData);
        toast.success("Payment account updated.");
      } else {
        await createPaymentAccount(formData);
        toast.success("Payment account created.");
      }

      resetForm();
      fetchAccounts();
    } catch {
      toast.error("Action failed.");
    }
  };

  const handleEdit = (account) => {
    setForm({ ...account, qrCode: account.qrCode || null });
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

  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) =>
      [account.provider, account.accountName, account.accountNumber].some(
        (val) => val?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [accounts, searchTerm]);

  const totalItems = filteredAccounts.length;
  const resolvedItemsPerPage =
    itemsPerPage === "All" ? totalItems : parseInt(itemsPerPage, 10);
  const totalPages = Math.ceil(totalItems / resolvedItemsPerPage);
  const indexOfLastItem = currentPage * resolvedItemsPerPage;
  const indexOfFirstItem = indexOfLastItem - resolvedItemsPerPage;
  const currentItems = filteredAccounts.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const handleOpenModal = () => {
    setForm(initialForm);
    setEditingId(null);
    setIsModalOpen(true);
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
                <div className="mb-3">
                  <button className="btn btn-primary" onClick={handleOpenModal}>
                    <i className="fas fa-plus mr-1"></i> Add Payment Account
                  </button>
                </div>

                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) => setItemsPerPage(val)}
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
