import React, { useState, useEffect } from "react";
import { Form, Button, Card, Spinner } from "react-bootstrap";
import { getUserProfile, updateUserProfile } from "../../services/userService";
import { toast } from "react-toastify";
import ThemeToggle from "../../components/common/ThemeToggle";
import useSignOut from "../../hooks/useSignOut";

function MyAccount() {
  const signOut = useSignOut();
  const [userData, setUserData] = useState(null);
  const [form, setForm] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await getUserProfile();
        setUserData(data);
        setForm(data);
      } catch (err) {
        console.error("Failed to load user profile.", err);
        // toast.error("Failed to load user profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const { data } = await updateUserProfile(form);
      setUserData(data);
      setEditMode(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <section className="content">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <Card className="shadow">
              <Card.Header className="bg-primary text-white">
                <h5 className="mb-0">My Account</h5>
              </Card.Header>
              <Card.Body>
                <div className="text-center mb-4">
                  <img
                    src={`https://ui-avatars.com/api/?name=${form.name}&background=random`}
                    alt="Profile"
                    className="rounded-circle"
                    style={{ width: 100, height: 100 }}
                  />
                  <h5 className="mt-3">{form.name}</h5>
                  <p className="text-muted">@{form.username}</p>
                </div>

                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={form.name || ""}
                      onChange={handleChange}
                      disabled={!editMode}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                      type="text"
                      name="username"
                      value={form.username || ""}
                      onChange={handleChange}
                      disabled={!editMode}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={form.email || "N/A"}
                      onChange={handleChange}
                      disabled={!editMode}
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      type="text"
                      name="phone"
                      value={form.phone || ""}
                      onChange={handleChange}
                      disabled={!editMode}
                    />
                  </Form.Group>

                  {editMode ? (
                    <div className="d-flex justify-content-between">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setForm(userData); // reset changes
                          setEditMode(false);
                        }}
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        onClick={handleSave}
                        disabled={saving}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline-primary"
                      onClick={() => setEditMode(true)}
                    >
                      Edit Profile
                    </Button>
                  )}
                </Form>
              </Card.Body>
            </Card>

            {/* Settings & sign-out (phones have no side menu, so these live here) */}
            <Card className="mt-3">
              <Card.Body className="d-flex flex-column gap-3">
                <ThemeToggle />
                <Button variant="outline-danger" onClick={signOut} className="w-100">
                  <i className="fas fa-right-from-bracket me-2" aria-hidden="true"></i>
                  Log out
                </Button>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MyAccount;
