import { bottts } from "@dicebear/collection";
import { createAvatar } from "@dicebear/core";

const DARK_PALETTE = ["#0f172a", "#1e293b", "#020617", "#111827"];

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getInitials(label: string): string {
  const words = label.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "MN";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function buildSvgDataUri(
  text: string,
  bgColor: string,
  rounded: boolean,
): string {
  const rx = rounded ? "256" : "48";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="${bgColor}"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#e5e7eb" font-family="sans-serif" font-size="180" font-weight="700">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function generateMovieAvatar(title: string) {
  const bg = DARK_PALETTE[hashSeed(title || "Movie") % DARK_PALETTE.length];
  return buildSvgDataUri(getInitials(title || "Movie"), bg, false);
}

export function generateUserAvatar(name: string) {
  return buildSvgDataUri(getInitials(name || "User"), "#e50914", true);
}

export function generateServerAvatar(title: string) {
  const avatar = createAvatar(bottts, {
    seed: title,
    backgroundColor: ["0f172a", "1e293b", "020617", "000000"],
    radius: 20,
    size: 512,
    scale: 80,
  });

  return avatar.toDataUri();
}
