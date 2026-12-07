import { useEffect } from 'react'

// A side drawer. It stays mounted and slides with a CSS transition (not a keyframe),
// so opening and closing can be interrupted mid-way without jumping.
export default function Sheet({ open, onClose, label, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-30 bg-ink/40 transition-opacity duration-200 ease-out-strong ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <aside
        role="dialog" aria-modal="true" aria-label={label} inert={!open}
        className={`fixed right-0 top-0 z-40 flex h-dvh w-full max-w-md flex-col bg-paper shadow-[-12px_0_40px_-12px_rgb(18_22_29/0.35)] transition-transform duration-[280ms] ease-drawer ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {children}
      </aside>
    </>
  )
}
