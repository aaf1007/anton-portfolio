import Lightbox from "@/components/site/Lightbox";
import { photos } from "@/lib/gallery";
import { useState } from "react";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PhotosPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section aria-label="Life">
      <p className="ink-photo-intro">
        Snapshots from life between builds — food, friends, and the places I code from. Mostly shot on a phone.
      </p>

      {photos.length > 0 ? (
        <div className="ink-photo-grid">
          {photos.map((p, i) => (
            <button
              key={p.file}
              type="button"
              className="ink-photo-tile"
              aria-label={`Open ${p.name}`}
              onClick={() => setOpen(i)}
            >
              {p.kind === "video" ? (
                <video
                  src={p.src}
                  muted
                  loop
                  autoPlay={!reduce()}
                  playsInline
                  preload="metadata"
                  aria-hidden
                />
              ) : (
                <img src={p.src} alt={p.caption ?? p.name} loading="lazy" decoding="async" />
              )}
              {p.caption && <span className="ink-photo-cap">{p.caption}</span>}
            </button>
          ))}
        </div>
      ) : (
        <p className="ink-photo-intro">No photos yet.</p>
      )}

      {open !== null && (
        <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}
