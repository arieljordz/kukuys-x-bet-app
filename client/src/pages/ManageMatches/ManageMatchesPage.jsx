import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { Card } from "react-bootstrap";
import MatchTable from "./MatchTable";
import MatchModal from "./MatchModal";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";
import {
  getMatches,
  createMatch,
  updateMatch,
  deleteMatch,
} from "../../services/matchService";
import { MatchStatusEnum } from "../../enums/enums";

const initialForm = {
  teamA: "",
  teamB: "",
  bestOf: 1,
  startTime: "",
  status: MatchStatusEnum.UPCOMING,
  result: null,
  teamAPlayers: [],
  teamBPlayers: [],
};

const ManageMatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const statusColorMap = {
    [MatchStatusEnum.UPCOMING]: "secondary",
    [MatchStatusEnum.ONGOING]: "warning",
    [MatchStatusEnum.COMPLETED]: "success",
    [MatchStatusEnum.CANCELLED]: "danger",
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await getMatches();
      setMatches(res.data);
    } catch {
      toast.error("Failed to fetch matches.");
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log("e.target:", e.target);
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateMatch(editingId, form);
        toast.success("Match updated.");
      } else {
        await createMatch(form);
        toast.success("Match created.");
      }
      resetForm();
      fetchMatches();
    } catch {
      toast.error("Action failed.");
    }
  };

  const handleEdit = (match) => {
    const formattedStartTime = new Date(match.startTime)
      .toISOString()
      .slice(0, 16);

    setForm({
      ...match,
      startTime: formattedStartTime,
    });
    setEditingId(match._id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await deleteMatch(id);
        fetchMatches();
        Swal.fire("Deleted!", "The match has been deleted.", "success");
      } catch {
        Swal.fire("Failed", "Delete failed.", "error");
      }
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const filteredMatches = matches.filter((match) =>
    [match.teamA, match.teamB].some((val) =>
      val.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const totalItems = filteredMatches.length;
  const resolvedItemsPerPage =
    itemsPerPage === "All" ? totalItems : parseInt(itemsPerPage, 10);
  const totalPages = Math.ceil(totalItems / resolvedItemsPerPage);
  const indexOfLastItem = currentPage * resolvedItemsPerPage;
  const indexOfFirstItem = indexOfLastItem - resolvedItemsPerPage;
  const currentItems = filteredMatches.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <Card className="shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Manage Matches</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      resetForm();
                      setIsModalOpen(true);
                    }}
                  >
                    <i className="fas fa-plus mr-1"></i> Add Match
                  </button>
                </div>

                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={setItemsPerPage}
                />

                <MatchTable
                  matches={currentItems}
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

        <MatchModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          form={form}
          setForm={setForm}
          onChange={handleChange}
          onSubmit={handleSubmit}
          editingId={editingId}
        />
      </div>
    </section>
  );
};

export default ManageMatchesPage;
