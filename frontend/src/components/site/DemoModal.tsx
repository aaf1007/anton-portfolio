import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function DemoModal({
  title,
  src,
  onClose,
}: {
  title: string;
  src: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="ink-demo-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} demo video`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ink-demo-modal">
        <div className="ink-demo-head">
          <span>{title} &middot; demo</span>
          <button type="button" className="ink-demo-close" onClick={onClose}>
            close
          </button>
        </div>
        <video src={src} controls autoPlay playsInline preload="metadata" />
      </div>
    </div>,
    document.body,
  );
}
