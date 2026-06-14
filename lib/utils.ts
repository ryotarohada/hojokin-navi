import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 同一オリジンのAPIへの絶対URLを返す。
 * ページURLに Basic 認証情報（user:pass@host）が含まれていても、
 * location.origin は認証情報を含まないため fetch がそれを拒否しない。
 */
export function apiUrl(path: string): string {
  if (typeof window !== "undefined") {
    return new URL(path, window.location.origin).toString()
  }
  return path
}
