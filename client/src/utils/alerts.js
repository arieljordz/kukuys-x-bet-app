import Swal from "sweetalert2";
import { toast } from "react-toastify";

/*
 * Feedback rules for the whole app:
 *  - success / info            → toast (notify.success / notify.info)
 *  - form validation errors    → inline next to the field (not here)
 *  - request failures          → toast (notify.error)
 *  - destructive / money moves → confirmAction() before doing it
 */

export const notify = {
  success: (msg) => toast.success(msg),
  info: (msg) => toast.info(msg),
  warn: (msg) => toast.warn(msg),
  error: (msg) => toast.error(msg),
  // Pull a readable message out of an axios error
  fromError: (err, fallback = "Something went wrong. Please try again.") =>
    toast.error(err?.response?.data?.message || fallback),
};

const themed = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  customClass: {
    confirmButton: "btn btn-primary",
    cancelButton: "btn btn-outline-secondary",
    denyButton: "btn btn-outline-danger",
  },
});

/**
 * Ask before a destructive or money-moving action.
 * Resolves true when confirmed.
 *
 * await confirmAction({ title: "Approve withdrawal?", text: "₱500 to GCash 0917…",
 *                       confirmText: "Approve", danger: false })
 */
export const confirmAction = async ({
  title,
  text,
  html,
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
  icon = danger ? "warning" : "question",
}) => {
  const result = await themed.fire({
    title,
    text,
    html,
    icon,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    focusCancel: danger,
    customClass: {
      confirmButton: `btn ${danger ? "btn-danger" : "btn-primary"}`,
      cancelButton: "btn btn-outline-secondary",
    },
  });
  return result.isConfirmed;
};

export { themed as ThemedSwal };
