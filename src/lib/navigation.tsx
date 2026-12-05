import { createContext, useContext } from 'react'

/** Number of in-app navigations since load (0 = first render, so focus is left alone). */
export const NavCountContext = createContext(0)

export function useNavCount(): number {
  return useContext(NavCountContext)
}

export interface NavState {
  scrollTo?: string
}

export function readNavState(state: unknown): NavState {
  return state && typeof state === 'object' ? (state as NavState) : {}
}

export const LINKS = {
  github: 'https://github.com/AbildayevTamerlan',
  linkedin: 'https://www.linkedin.com/in/tamerlan-abildayev-ba5273340',
} as const
