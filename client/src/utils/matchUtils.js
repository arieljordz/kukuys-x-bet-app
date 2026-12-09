import { MatchStatusEnum } from "../enums/enums";

// How a match is presented to players
const STATES = {
  [MatchStatusEnum.UPCOMING]: { label: "Open", variant: "success", icon: "fas fa-lock-open" },
  [MatchStatusEnum.ONGOING]: { label: "Live", variant: "danger", icon: "fas fa-circle" },
  [MatchStatusEnum.COMPLETED]: { label: "Finished", variant: "secondary", icon: "fas fa-flag-checkered" },
  [MatchStatusEnum.CANCELLED]: { label: "Cancelled", variant: "secondary", icon: "fas fa-ban" },
};

export const getMatchState = (match) =>
  STATES[match?.status] || { label: "Closed", variant: "secondary", icon: "fas fa-lock" };

export const isBettingOpen = (match) => match?.status === MatchStatusEnum.UPCOMING;

/** "Starts in 2d 4h", "Starts in 12m 30s", "Starting now" */
export const formatCountdown = (startTime, now = Date.now()) => {
  const ms = new Date(startTime).getTime() - now;
  if (Number.isNaN(ms)) return "";
  if (ms <= 0) return "Starting now";

  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;

  if (d > 0) return `Starts in ${d}d ${h}h`;
  if (h > 0) return `Starts in ${h}h ${m}m`;
  return `Starts in ${m}m ${sec}s`;
};

export const formatMatchTime = (startTime) =>
  new Date(startTime).toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
