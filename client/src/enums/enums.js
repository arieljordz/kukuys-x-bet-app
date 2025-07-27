export const RoleEnum = Object.freeze({
  ADMIN: "admin",
  USER: "user",
});

export const PasswordEnum = Object.freeze({
  DEFAULT_PASS: "DefaultPass123!",
});

export const StatusEnum = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
});

export const PaymentAccountEnum = Object.freeze({
  GCASH: "GCash",
  PAYMAYA: "PayMaya",
  BANK_TRANSFER: "Bank Transfer",
});

export const TransactionTypeEnum = Object.freeze({
  DEPOSIT: "deposit",
  WITHDRAW: "withdraw",
});

export const TransactionStatusEnum = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  DECLINED: "declined",
});

export const MatchStatusEnum = Object.freeze({
  UPCOMING: "upcoming",
  ONGOING: "ongoing",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

export const BetStatusEnum = Object.freeze({
  PENDING: "pending",
  WON: "won",
  LOST: "lost",
  REFUNDED: "refunded",
});

export const ResultsEnum = Object.freeze({
  TEAM_A: "teamA",
  TEAM_B: "teamB",
  DRAW: "draw",
});
