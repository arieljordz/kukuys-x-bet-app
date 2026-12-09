import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Form, Button, Spinner } from "react-bootstrap";
import { getUserProfile, updateUserProfile } from "../../services/userService";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/common/ThemeToggle";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonCard } from "../../components/common/Skeleton";
import useSignOut from "../../hooks/useSignOut";
import { notify } from "../../utils/alerts";

const fields = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "username", label: "Username", autoComplete: "username" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel" },
];

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

function MyAccount() {
  const signOut = useSignOut();
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const load = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await getUserProfile();
      setProfile(data);
      setForm(data);
    } catch (err) {
      console.error("Failed to load user profile.", err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const validate = () => {
    const found = {};
    if (!form.name?.trim()) found.name = "Enter your name.";
    if (!form.username?.trim()) found.username = "Enter a username.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email address.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSaving(true);
      const { data } = await updateUserProfile(form);
      setProfile(data);
      setForm(data);
      setEditMode(false);
      refreshUser();
      notify.success("Profile updated");
    } catch (err) {
      notify.fromError(err, "Couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setForm(profile);
    setErrors({});
    setEditMode(false);
  };

  return (
    <section className="kx-account">
      <PageHeader title="My account" />

      {loading ? (
        <SkeletonCard lines={4} />
      ) : loadError ? (
        <div className="card">
          <EmptyState
            icon="fas fa-wifi"
            title="Couldn't load your profile"
            action={{ label: "Try again", onClick: load }}
          />
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            <div className="kx-profile-head">
              {profile.picture ? (
                <img src={profile.picture} alt="" className="kx-avatar" referrerPolicy="no-referrer" />
              ) : (
                <span className="kx-avatar" aria-hidden="true">
                  {initials(profile.name)}
                </span>
              )}
              <div className="min-w-0">
                <div className="h5 mb-0 text-truncate">{profile.name}</div>
                <div className="text-muted text-truncate">@{profile.username}</div>
              </div>
              {!editMode && (
                <Button variant="outline-secondary" size="sm" className="ms-auto" onClick={() => setEditMode(true)}>
                  <i className="fas fa-pen me-1" aria-hidden="true"></i>Edit
                </Button>
              )}
            </div>

            {editMode ? (
              <Form onSubmit={handleSave} noValidate className="mt-3">
                {fields.map((f) => (
                  <Form.Group className="mb-3" controlId={`account-${f.name}`} key={f.name}>
                    <Form.Label>{f.label}</Form.Label>
                    <Form.Control
                      type={f.type || "text"}
                      name={f.name}
                      autoComplete={f.autoComplete}
                      inputMode={f.inputMode}
                      value={form[f.name] || ""}
                      onChange={handleChange}
                      isInvalid={!!errors[f.name]}
                    />
                    <Form.Control.Feedback type="invalid">{errors[f.name]}</Form.Control.Feedback>
                  </Form.Group>
                ))}
                <div className="d-flex gap-2">
                  <Button variant="outline-secondary" onClick={cancel} disabled={saving} className="flex-fill">
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={saving} className="flex-fill">
                    {saving ? <Spinner size="sm" animation="border" role="status" aria-label="Saving" /> : "Save changes"}
                  </Button>
                </div>
              </Form>
            ) : (
              <dl className="kx-profile-fields">
                {fields.map((f) => (
                  <React.Fragment key={f.name}>
                    <dt>{f.label}</dt>
                    <dd>{profile[f.name] || <span className="text-muted">Not set</span>}</dd>
                  </React.Fragment>
                ))}
              </dl>
            )}
          </div>
        </div>
      )}

      <div className="card mt-3">
        <div className="card-body">
          <h2 className="h6 mb-3">Settings</h2>
          <ThemeToggle id="account-theme" />
        </div>
        <ul className="kx-menu-list border-top px-2 py-1">
          <li>
            <Link to="/documentation">
              <i className="fas fa-circle-question" aria-hidden="true"></i>
              <span>How betting works</span>
              <i className="fas fa-chevron-right kx-chevron" aria-hidden="true"></i>
            </Link>
          </li>
          <li>
            <button type="button" onClick={signOut} className="text-danger">
              <i className="fas fa-right-from-bracket" aria-hidden="true"></i>
              <span>Log out</span>
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default MyAccount;
