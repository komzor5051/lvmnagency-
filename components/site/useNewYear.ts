import { useSyncExternalStore } from "react";

// Check the visitor's calendar, even when the page was built months ago.
function isNewYear() {
  const date = new Date();
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 14);
}

function subscribe(refresh: () => void) {
  document.addEventListener("visibilitychange", refresh);
  return () => document.removeEventListener("visibilitychange", refresh);
}

export function useNewYear() {
  return useSyncExternalStore(subscribe, isNewYear, () => false);
}
