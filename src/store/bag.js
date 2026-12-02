import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { getProductById, lineKey } from '../lib/catalog'

const MAX_QTY = 10

export const useBag = create(
  persist(
    (set) => ({
      lines: [], // { key, id, color, size, qty }
      isOpen: false,
      lastAdded: 0, // timestamp, lets the bag pill pulse

      add: ({ id, color, size, qty = 1 }) =>
        set((s) => {
          const key = lineKey({ id, color, size })
          const existing = s.lines.find((l) => l.key === key)
          const lines = existing
            ? s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
            : [...s.lines, { key, id, color, size, qty: Math.min(MAX_QTY, qty) }]
          return { lines, lastAdded: Date.now() }
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.key !== key)
              : s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: 'offhours-bag-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      // Drop lines whose product no longer exists (e.g. catalogue changed between visits).
      merge: (persisted, current) => ({
        ...current,
        lines: (persisted?.lines || []).filter((l) => getProductById(l.id)),
      }),
    },
  ),
)

export const MAX_LINE_QTY = MAX_QTY

/** Derived values; call inside components with the hook's state. */
export function bagTotals(lines) {
  let count = 0
  let subtotal = 0
  for (const l of lines) {
    const p = getProductById(l.id)
    if (!p) continue
    count += l.qty
    subtotal += p.price * l.qty
  }
  return { count, subtotal }
}
