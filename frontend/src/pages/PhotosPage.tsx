import Lightbox from "@/components/site/Lightbox";
import PhotoManager from "@/components/site/PhotoManager";
import { usePhotos } from "@/lib/gallery";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PhotosPage() {
  const [open, setOpen] = useState<number | null>(null);
  const [params] = useSearchParams();
  const manage = params.has("manage");
  const [owner, setOwner] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const { photos, reload } = usePhotos();

  async function remove(id: string) {
    setDeleteError("");
    const response = await fetch("/api/photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    }).catch(() => null);
    setConfirming(null);
    if (response?.ok) await reload();
    else setDeleteError("Couldn’t delete that photo. Please try again.");
  }

  return (
    <section aria-label="Life">
      <p className="ink-photo-intro">
        Moments from my life outside of work and school.
      </p>

      {manage && <PhotoManager onChange={() => void reload()} onOwner={setOwner} />}
      {deleteError && <p className="ink-photo-intro" role="alert">{deleteError}</p>}

      {photos.length > 0 ? (
        <div className="ink-photo-grid">
          {photos.map((p, i) => (
            <div key={p.file} className="ink-photo-item">
              <button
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
              {manage && owner && p.id && (
                <button
                  type="button"
                  className="ink-photo-delete"
                  onClick={() => (confirming === p.id ? void remove(p.id!) : setConfirming(p.id!))}
                  onBlur={() => setConfirming((id) => (id === p.id ? null : id))}
                >
                  {confirming === p.id ? "Delete for good?" : "Delete"}
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="ink-photo-intro">No photos yet.</p>
      )}

      {!manage && <Link to="/life?manage" className="ink-link-action life-add">Add photos</Link>}

      {open !== null && photos[open] && (
        <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}
