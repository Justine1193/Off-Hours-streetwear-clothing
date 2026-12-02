import { useEffect, useRef } from 'react'
import { setScrollLocked } from '../lib/smoothScroll'

/**
 * Native <dialog> wrapper: showModal() gives us a focus trap, inert background
 * and Esc-to-close for free. `variant` picks drawer vs centred styling.
 */
export default function Modal({ open, onClose, label, variant = 'center', children, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  useEffect(() => {
    if (!open) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    setScrollLocked(true)
    return () => {
      document.documentElement.style.overflow = prev
      setScrollLocked(false)
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`modal modal--${variant} ${className}`}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose() // click on backdrop
      }}
    >
      <div className="modal__inner">{children}</div>
    </dialog>
  )
}
