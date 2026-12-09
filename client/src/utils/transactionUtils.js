import { TransactionTypeEnum } from "../enums/enums";

export const txnStatus = {
  pending: { label: "Pending", variant: "warning", icon: "fas fa-hourglass-half" },
  approved: { label: "Approved", variant: "success", icon: "fas fa-check" },
  declined: { label: "Declined", variant: "danger", icon: "fas fa-xmark" },
};

export const isDeposit = (txn) => txn.type === TransactionTypeEnum.DEPOSIT;
