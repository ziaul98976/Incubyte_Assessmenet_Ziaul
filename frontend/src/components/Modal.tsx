import { useEffect, type ReactNode } from "react";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-40 flex items-end justify-center bg-ink/60 p-4 backdrop-blur-sm sm:items-center"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-modal-panel max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-ink/10 bg-paper p-6 shadow-[0_30px_70px_-20px_rgb(29_24_54/0.55)] sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-ink/10 pb-4">
          <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-xl leading-none text-ink/50 transition hover:bg-ink/10 hover:text-ink"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
