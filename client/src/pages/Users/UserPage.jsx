import React, { useEffect, useState } from "react";
import { Card } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import PaginationControls from "../../components/common/PaginationControls";
import { getUsers } from "../../services/userService";
import UserTable from "./UserTable";
import { toast } from "react-toastify";
import BroadcastModal from "./BroadcastModal";

const UserPage = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      toast.error("Failed to load users.");
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalItems = filteredUsers.length;
  const resolvedItemsPerPage =
    itemsPerPage === "All" ? totalItems : parseInt(itemsPerPage, 10);
  const totalPages = Math.ceil(totalItems / resolvedItemsPerPage);
  const indexOfLastItem = currentPage * resolvedItemsPerPage;
  const indexOfFirstItem = indexOfLastItem - resolvedItemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-10">
            <Card className="shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">User Management</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowBroadcastModal(true)}
                  >
                    <i className="fas fa-bullhorn mr-1"></i> Broadcast Message
                  </button>
                </div>

                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  itemsPerPage={itemsPerPage}
                  onItemsPerPageChange={(val) => setItemsPerPage(val)}
                />

                <UserTable users={currentItems} />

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
                Total Users: {users.length}
              </div>
            </Card>
          </div>
        </div>
      </div>

      <BroadcastModal
        show={showBroadcastModal}
        onClose={() => setShowBroadcastModal(false)}
      />
    </section>
  );
};

export default UserPage;
