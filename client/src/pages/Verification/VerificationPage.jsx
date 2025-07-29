// Updated VerificationPage with separated deposit/withdrawal services
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Card } from "react-bootstrap";
import Swal from "sweetalert2";
import { useAuth } from "../../context/AuthContext";
import {
  getAllTransactions,
  approveDeposit,
  rejectDeposit,
  approveWithdrawal,
  rejectWithdrawal,
} from "../../services/transactionService";
import VerificationTable from "./VerificationTable";
import VerificationModal from "./VerificationModal";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";

const VerificationPage = () => {
  const { refreshUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [selectedProofUrl, setSelectedProofUrl] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const statusColorMap = {
    pending: "warning",
    approved: "success",
    declined: "danger",
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await getAllTransactions();
      setTransactions(res);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
      // toast.error("Failed to fetch transactions.");
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleVerify = async (txn, newStatus) => {
    const isWithdrawal = txn.type === "withdraw";

    // console.log("type:",txn.type);

    if (newStatus === "approved") {
      const result = await Swal.fire({
        title: `Approve ${isWithdrawal ? "Withdrawal" : "Deposit"}?`,
        text: "Are you sure you want to approve this transaction?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, approve it",
      });

      if (!result.isConfirmed) return;

      try {
        isWithdrawal
          ? await approveWithdrawal(txn._id)
          : await approveDeposit(txn._id);

        toast.success(`Transaction approved.`);
        fetchTransactions();
        await refreshUser();
      } catch (err) {
        toast.error(err?.message || "Failed to approve.");
      }
      return;
    }

    if (newStatus === "declined") {
      const { value: remarks } = await Swal.fire({
        title: `Decline ${isWithdrawal ? "Withdrawal" : "Deposit"}`,
        input: "textarea",
        inputLabel: "Remarks",
        inputPlaceholder: "Enter reason for declining...",
        inputAttributes: { "aria-label": "Remarks" },
        showCancelButton: true,
        confirmButtonText: "Decline",
        inputValidator: (value) => {
          if (!value.trim()) return "Remarks are required.";
        },
      });

      if (!remarks) return;

      try {
        isWithdrawal
          ? await rejectWithdrawal(txn._id, remarks)
          : await rejectDeposit(txn._id, remarks);

        toast.success(`Transaction declined.`);
        fetchTransactions();
        await refreshUser();
      } catch (err) {
        toast.error(err?.message || "Failed to decline.");
      }
      return;
    }
  };

  const handleProofClick = (transaction) => {
    setSelectedProofUrl(transaction.proofImage);
    setIsModalOpen(true);
  };

  const filtered = transactions.filter((t) =>
    [t.user?.name, t.user?.email, t.status].some((val) =>
      val?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const totalItems = filtered.length;
  const resolvedItemsPerPage =
    itemsPerPage === "All" ? totalItems : parseInt(itemsPerPage, 10);
  const totalPages = Math.ceil(totalItems / resolvedItemsPerPage);
  const indexOfLastItem = currentPage * resolvedItemsPerPage;
  const indexOfFirstItem = indexOfLastItem - resolvedItemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <Card className="shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">
                  Manage Deposit & Withdrawal Verifications
                </h5>
              </div>
              <div className="card-body">
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) => setItemsPerPage(val)}
                />

                <VerificationTable
                  transactions={currentItems}
                  onApprove={(txn) => handleVerify(txn, "approved")}
                  onDecline={(txn) => handleVerify(txn, "declined")}
                  onProofClick={handleProofClick}
                  statusColorMap={statusColorMap}
                />

                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  indexOfFirstItem={(currentPage - 1) * itemsPerPage + 1}
                  indexOfLastItem={Math.min(
                    currentPage * itemsPerPage,
                    totalItems
                  )}
                  onPageChange={setCurrentPage}
                />
              </div>
            </Card>
          </div>
        </div>

        {selectedProofUrl && (
          <VerificationModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            proofUrl={selectedProofUrl}
          />
        )}
      </div>
    </section>
  );
};

export default VerificationPage;
