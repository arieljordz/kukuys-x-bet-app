// Single source of truth for navigation, shared by the side menu,
// bottom tab bar, admin sheet and top-bar page titles.

export const playerNav = [
  { path: "/place-bet", label: "Place Bet", icon: "fas fa-gamepad" },
  { path: "/bet-history", label: "Bet History", icon: "fas fa-clock-rotate-left" },
  { path: "/wallet", label: "Wallet", icon: "fas fa-wallet" },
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
  { path: "/wallet", label: "Wallet", icon: "fas fa-wallet", match: ["/wallet"] },
  { path: "/my-account", label: "Account", icon: "fas fa-user", match: ["/my-account", "/documentation"] },
];

const allItems = [...playerNav, ...adminNav, ...accountNav];

export const getPageTitle = (pathname) =>
  allItems.find((i) => pathname.startsWith(i.path))?.label ?? "";

export const isPathActive = (pathname, paths) =>
  paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
