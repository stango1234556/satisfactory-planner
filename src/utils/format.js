import { isFluid } from "../data/gameData";

// Rounds to at most 2 decimals and drops trailing zeros (e.g. 2.50 -> "2.5").
export function formatNumber(value, decimals = 2) {
  return Number(value.toFixed(decimals)).toLocaleString();
}

export function formatRate(value) {
  return `${formatNumber(value)}/min`;
}

// Like formatRate, but fluids are shown in m³/min.
export function formatItemRate(value, itemId) {
  return isFluid(itemId) ? `${formatNumber(value)} m³/min` : formatRate(value);
}

export function formatPercent(fraction) {
  return `${formatNumber(fraction * 100, 2)}%`;
}

// Whole buildings needed to cover a fractional machine count.
export function ceilCount(value) {
  return Math.ceil(value - 1e-9);
}

// URL-safe base64 for JSON (handles unicode).
export function encodeState(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeState(text) {
  try {
    const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked; nothing else to do.
  }
}
