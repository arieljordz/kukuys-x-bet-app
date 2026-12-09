// Single source of truth for navigation, shared by the side menu,
// bottom tab bar, admin sheet and top-bar page titles.

export const playerNav = [
  { path: "/place-bet", label: "Place Bet", icon: "fas fa-gamepad" },
  { path: "/bet-history", label: "Bet History", icon: "fas fa-clock-rotate-left" },
];

export const walletNav = [
  { path: "/deposit-funds", label: "Deposit", icon: "fas fa-circle-arrow-down" },
  { path: "/withdraw-funds", label: "Withdraw", icon: "fas fa-circle-arrow-up" },
  { path: "/transactions", label: "Transactions", icon: "fas fa-receipt" },
];

export const adminNav = [
  { path: "/manage-verification", label: "Verification", icon: "fas fa-user-check" },
  { path: "/manage-matches", label: "Matches", icon: "fas fa-trophy" },
  { path: "/payment-accounts", label: "Payment Accounts", icon: "fas fa-building-columns" },
  { path: "/all-users", label: "Users", icon: "fas fa-users" },
];

export const accountNav = [
  { path: "/my-account", label: "My Account", icon: "fas fa-user" },
  { path: "/documentation", label: "How to Bet", icon: "fas fa-circle-question" },
];

// Bottom tab bar (phones). `match` lists every path that lights the tab up.
export const tabNav = [
  { path: "/place-bet", label: "Bet", icon: "fas fa-gamepad", match: ["/place-bet"] },
  { path: "/bet-history", label: "History", icon: "fas fa-clock-rotate-left", match: ["/bet-history"] },
  {
    path: "/deposit-funds",
    label: "Wallet",
    icon: "fas fa-wallet",
    match: walletNav.map((i) => i.path),
  },
  { path: "/my-account", label: "Account", icon: "fas fa-user", match: ["/my-account", "/documentation"] },
];

const allItems = [...playerNav, ...walletNav, ...adminNav, ...accountNav];

export const getPageTitle = (pathname) =>
  allItems.find((i) => pathname.startsWith(i.path))?.label ?? "";

export const isPathActive = (pathname, paths) =>
  paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
