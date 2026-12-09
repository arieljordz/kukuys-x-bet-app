import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import {
  getPaymentAccounts,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
} from "../../services/paymentAccountService";
import PaymentAccountTable from "./PaymentAccountTable";
import PaymentAccountModal from "./PaymentAccountModal";
import PageHeader from "../../components/common/PageHeader";
import AdminToolbar from "../../components/common/AdminToolbar";
import FilterChips from "../../components/common/FilterChips";
import PaginationControls from "../../components/common/PaginationControls";
import EmptyState from "../../components/common/EmptyState";
import usePagedList from "../../hooks/usePagedList";
import { PaymentAccountEnum, StatusEnum } from "../../enums/enums";
import { confirmAction, notify } from "../../utils/alerts";

const MAX_QR_BYTES = 5 * 1024 * 1024;

const initialForm = {
  provider: "",
  bankName: "",
  accountName: "",
  accountNumber: "",
  status: StatusEnum.ACTIVE,
  qrCode: null, // saved { url, public_id }
  qrFile: null, // newly picked File
};

const validate = (f) => {
  const e = {};
  if (!f.provider) e.provider = "Choose a provider.";
  if (f.provider === PaymentAccountEnum.BANK_TRANSFER && !f.bankName?.trim()) e.bankName = "Enter the bank's name.";
  if (!f.accountName.trim()) e.accountName = "Enter the account name.";
  if (!f.accountNumber.trim()) e.accountNumber = "Enter the account number.";
  if (f.qrFile && !f.qrFile.type.startsWith("image/")) e.qrFile = "The QR code must be an image.";
  else if (f.qrFile && f.qrFile.size > MAX_QR_BYTES) e.qrFile = "Image is too large (max 5 MB).";
  return e;
};

const PaymentAccountsPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("all");

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await getPaymentAccounts();
      setAccounts(res.data || []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(
    () => accounts.filter((a) => status === "all" || a.status === status),
    [accounts, status]
  );
  const search = useCallback(
    (a, term) =>
      [a.provider, a.bankName, a.accountName, a.accountNumber].some((v) => v?.toLowerCase().includes(term)),
    []
  );
  const list = usePagedList(filtered, search, 10);

  const openNew = () => {
    setForm(initialForm);
    setErrors({});
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEdit = (a) => {
    setForm({
      provider: a.provider || "",
      bankName: a.bankName || "",
      accountName: a.accountName || "",
      accountNumber: a.accountNumber || "",
      status: a.status || StatusEnum.ACTIVE,
      qrCode: a.qrCode || null,
      qrFile: null,
    });
    setErrors({});
    setEditingId(a._id);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    const fd = new FormData();
    fd.append("provider", form.provider);
    if (form.provider === PaymentAccountEnum.BANK_TRANSFER) fd.append("bankName", form.bankName.trim());
    fd.append("accountName", form.accountName.trim());
    fd.append("accountNumber", form.accountNumber.trim());
    fd.append("status", form.status);
    if (form.qrFile) fd.append("qrCode", form.qrFile);

    setSaving(true);
    try {
      if (editingId) {
        await updatePaymentAccount(editingId, fd);
        notify.success("Payment account updated.");
      } else {
        await createPaymentAccount(fd);
        notify.success("Payment account added.");
      }
      setIsModalOpen(false);
      load();
    } catch (err) {
      notify.fromError(err, "Couldn't save the account. Check that the number isn't already used.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a) => {
    const ok = await confirmAction({
      title: "Delete this account?",
      text: `${a.provider} ${a.accountNumber} will be removed and players won't see it any more. This can't be undone.`,
      confirmText: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await deletePaymentAccount(a._id);
      notify.success("Payment account deleted.");
      load();
    } catch (err) {
      notify.fromError(err, "Couldn't delete the account.");
    }
  };

  const activeCount = accounts.filter((a) => a.status === StatusEnum.ACTIVE).length;

  return (
    <section>
      <PageHeader
        title="Payment accounts"
        subtitle={loading ? "Loading…" : `${activeCount} shown to players on the Deposit page`}
        actions={
          <Button variant="primary" onClick={openNew}>
            <i className="fas fa-plus me-2" aria-hidden="true"></i>Add account
          </Button>
        }
      />

      {!loading && !loadError && accounts.length > 0 && activeCount === 0 && (
        <div className="alert alert-warning d-flex gap-2" role="alert">
          <i className="fas fa-triangle-exclamation mt-1" aria-hidden="true"></i>
          <div>No account is shown to players, so nobody can deposit right now.</div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          {loadError ? (
            <EmptyState icon="fas fa-wifi" title="Couldn't load accounts" action={{ label: "Try again", onClick: load }} />
          ) : (
            <>
              <AdminToolbar
                search={list.search}
                onSearch={list.setSearch}
                placeholder="Search provider, name, number…"
                filters={
                  <FilterChips
                    label="Visibility"
                    value={status}
                    onChange={setStatus}
                    options={[
                      { value: "all", label: "All" },
                      { value: StatusEnum.ACTIVE, label: "Shown" },
                      { value: StatusEnum.INACTIVE, label: "Hidden" },
                    ]}
                  />
                }
                activeFilters={status !== "all" ? 1 : 0}
                onClearFilters={() => setStatus("all")}
              />
              <PaymentAccountTable
                accounts={list.pageItems}
                loading={loading}
                onEdit={openEdit}
                onDelete={handleDelete}
                empty={
                  accounts.length === 0
                    ? {
                        icon: "fas fa-building-columns",
                        title: "No payment accounts",
                        message: "Add a GCash, PayMaya or bank account so players can deposit.",
                        action: { label: "Add account", onClick: openNew },
                      }
                    : { icon: "fas fa-magnifying-glass", title: "No matching accounts", message: "Try another filter or search." }
                }
              />
              <PaginationControls
                currentPage={list.page}
                totalPages={list.totalPages}
                totalItems={list.totalItems}
                indexOfFirstItem={list.start}
                indexOfLastItem={list.end}
                onPageChange={list.setPage}
              />
            </>
          )}
        </div>
      </div>

      <PaymentAccountModal
        isOpen={isModalOpen}
        onClose={() => !saving && setIsModalOpen(false)}
        form={form}
        setForm={setForm}
        errors={errors}
        onSubmit={handleSubmit}
        editingId={editingId}
        saving={saving}
      />
    </section>
  );
};

export default PaymentAccountsPage;
