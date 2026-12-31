import Hashids from "hashids";

const salt =
  import.meta.env.VITE_HASH_SALT ||
  import.meta.env.NEXT_PUBLIC_HASH_SALT ||
  "movie-night-salt";

const hashids = new Hashids(salt, 8);

export function encodeId(id: number) {
  return hashids.encode(id);
}

export function decodeId(hash: string): string | undefined {
  try {
    const decoded = hashids.decode(hash);
    if (decoded.length === 0) return undefined;
    return decoded[0].toString();
  } catch {
    return undefined;
  }
}
