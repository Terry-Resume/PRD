export interface Person { id: string; name: string; initials: string; dept: string; type: string; status: string; role: string; team: string; email?: string; timezone?: string; capacity?: number; joinedInDemo?: boolean }
export const STUDIO: { name: string; founder: string; location: string; fictional: true }
export const GAMES: { id: string; name: string; code: string; pitch: string }[]
export const TEAM: Person[]
export const TEAMS: { id: string; label: string; color: string; icon: string; desc: string }[]
export function gameName(id: string): string
export function toolUrl(id: string): string
export function read<T = any>(name: string): T
export function write<T = any>(name: string, next: T | ((prev: T) => T), note?: string): T
export function subscribe(name: string, fn: () => void): () => void
export function log(text: string): void
export function reset(): void
export function uid(prefix?: string): string
export class ApiError extends Error { constructor(status: number, message: string); status: number }
export type Handler = (req: { params: Record<string, string>; query: Record<string, string>; body: any }) => any
export function routes(map: Record<string, Handler>): void
export function api<T = any>(method: string, url: string, body?: unknown): Promise<T>
export function financeData(): any
export function ticketRows(): Record<string, unknown>[]
