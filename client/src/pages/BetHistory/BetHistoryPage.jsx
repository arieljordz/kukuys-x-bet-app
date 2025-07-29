import React, { useEffect, useState } from "react";
import { Card } from "react-bootstrap";
import BetHistoryTable from "./BetHistoryTable";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";
import { getUserBets } from "../../services/betService";
import { toast } from "react-toastify";

const statusColorMap = {
  Pending: "warning",
  Won: "success",
  Lost: "danger",
};

const BetHistoryPage = () => {
  const [bets, setBets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  useEffect(() => {
    fetchBets();
  }, []);

  const fetchBets = async () => {
    try {
      const data = await getUserBets();
      setBets(data);
    } catch (err) {
      console.error("Error fetching bets:", err);
      // toast.error("Failed to load bet history.");
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filteredBets = bets.filter(
    (bet) =>
      bet.match?.teamA.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bet.match?.teamB.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalItems = filteredBets.length;
  const resolvedItemsPerPage =
    itemsPerPage === "All" ? totalItems : parseInt(itemsPerPage, 10);
  const totalPages = Math.ceil(totalItems / resolvedItemsPerPage);
  const indexOfLastItem = currentPage * resolvedItemsPerPage;
  const indexOfFirstItem = indexOfLastItem - resolvedItemsPerPage;
  const currentItems = filteredBets.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <Card className="shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Bet History</h5>
              </div>
              <div className="card-body">
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) => setItemsPerPage(val)}
                />

                <BetHistoryTable
                  bets={currentItems}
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
              <div className="card-footer text-muted text-end">
                Total Bets: {bets.length}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BetHistoryPage;
