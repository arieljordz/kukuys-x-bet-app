import React, { useEffect, useState } from "react";
import { Card } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import { getUserTransactions } from "../../services/transactionService";
import TransactionTable from "./TransactionTable";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";

const TransactionPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [loading, setLoading] = useState(false);

  const statusColorMap = {
    pending: "warning",
    approved: "success",
    declined: "danger",
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await getUserTransactions();
      setTransactions(res);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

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
                  My Transactions
                </h5>
              </div>
              <div className="card-body">
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) => setItemsPerPage(val)}
                />

                <TransactionTable
                  transactions={currentItems}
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
      </div>
    </section>
  );
};

export default TransactionPage;
