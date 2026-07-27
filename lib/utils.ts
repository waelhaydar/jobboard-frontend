import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-')
    .trim();
}

export function isLocalHire(location?: string): boolean {
  const normalized = (location || '').trim().toLowerCase()
  return normalized.includes('lebanon')
}

export function getHireFee(location?: string): number {
  return isLocalHire(location) ? 150 : 300
}
