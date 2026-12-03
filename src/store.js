import { create } from 'zustand'
export const useStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('parkease-user') || 'null'),
  setUser: user => { localStorage.setItem('parkease-user', JSON.stringify(user)); set({ user }) },
  logout: () => { localStorage.removeItem('parkease-user'); set({ user: null }) }
}))
