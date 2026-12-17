import type { ReactNode } from 'react'
export function useCollection<T = any>(name: string): [T, (next: T | ((prev: T) => T), note?: string) => T]
export function apiFetch(url: string, init?: RequestInit): Promise<Response>
export function useSession(): { demo: true; role: string; user: { id: string; name: string } }
export function StudioShell(props: { app: string; children: ReactNode }): JSX.Element
