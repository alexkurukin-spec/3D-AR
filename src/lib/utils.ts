import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Объединяет классы Tailwind, разрешая конфликты (shadcn-style `cn`). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Простой генератор id без внешних зависимостей. */
export function uid(prefix = 'b'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}
