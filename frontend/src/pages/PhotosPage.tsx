import { Calendar, FileText, ImageIcon, Plus, Tag, Video, X } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Lightbox from "@/components/site/Lightbox";
import PhotoManager from "@/components/site/PhotoManager";
import DatabaseToolbar from "@/components/workspace/DatabaseToolbar";
import { usePhotos } from "@/lib/gallery";
import { usePreference } from "@/lib/workspace";

const dateLabel = new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeZone: "UTC" });

export default function PhotosPage() {
  const [params] = useSearchParams();
  const manage = params.has("manage");
  const [owner, setOwner] = useState(false);
  const [confirming, setConfirming] = useState<string>();
  const [deleteError, setDeleteError] = useState("");
  const { photos, reload } = usePhotos();
  const [view, setView] = usePreference("life-view", "Gallery");
  const [opened, setOpened] = useState<string>();
  const [topic, setTopic] = useState("");
  const [alphabetical, setAlphabetical] = useState(false);
  const [search, setSearch] = useState<string>();
  const topics = [...new Set(photos.map((photo) => photo.topic))];
  const visible = photos.filter(
    (photo) =>
      (!topic || photo.topic === topic) &&
      (!search ||
        [photo.name, photo.topic, photo.taken].join(" ").toLowerCase().includes(search.trim().toLowerCase())),
  );
  if (alphabetical) visible.sort((a, b) => a.name.localeCompare(b.name));
  const index = visible.findIndex((photo) => photo.file === opened);
  const table = view === "Table";
  const gallery = view !== "List" && !table;

  async function remove(id: string) {
    setDeleteError("");
    const response = await fetch("/api/photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    }).catch(() => null);
    setConfirming(undefined);
    if (response?.ok) await reload();
    else setDeleteError("Couldn’t delete that photo. Please try again.");
  }

  return (
    <section aria-label="Life" className="life-page">
      <p className="page-intro">Moments from my life outside of work and school.</p>
      {manage && <PhotoManager onChange={() => void reload()} onOwner={setOwner} />}
      {deleteError && (
        <p className="ink-photo-intro" role="alert">
          {deleteError}
        </p>
      )}
      <div className="database">
        <DatabaseToolbar
          subject="photo"
          view={gallery ? "Gallery" : view}
          setView={setView}
          search={search}
          setSearch={setSearch}
          alphabetical={alphabetical}
          setAlphabetical={setAlphabetical}
          filtered={!!topic}
          filters={
            <label>
              Topic
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">All topics</option>
                {topics.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          }
        >
          <Link
            className="db-primary"
            to={manage ? "/life" : "/life?manage"}
            aria-label={manage ? "Back to Life" : "Add photos"}
          >
            {manage ? <X /> : <Plus />}
            <span>{manage ? "Done" : "Add photos"}</span>
          </Link>
        </DatabaseToolbar>
        {topic && (
          <button className="clear-filters" onClick={() => setTopic("")}>
            {topic}
            <X size={14} />
            Clear filter
          </button>
        )}
        {visible.length > 0 ? (
          <div className="db-scroll">
            <div className={gallery ? "photo-gallery" : table ? "photo-table" : "photo-list"}>
              {table && (
                <div className="photo-head">
                  <span>Aa Name</span>
                  <span>
                    <Tag /> Topic
                  </span>
                  <span>
                    <Calendar /> Date
                  </span>
                  <span>
                    <ImageIcon /> Type
                  </span>
                </div>
              )}
              {visible.map((photo) => (
                <div key={photo.file} className="ink-photo-item">
                  <button
                    className="ink-photo-tile"
                    aria-label={"Open " + photo.name}
                    onClick={() => setOpened(photo.file)}
                  >
                    <span className="photo-title">
                      <span className="photo-media">
                        {photo.kind === "video" ? (
                          <video
                            src={photo.src}
                            muted
                            loop
                            autoPlay={!matchMedia("(prefers-reduced-motion: reduce)").matches}
                            playsInline
                            preload="metadata"
                            aria-hidden
                          />
                        ) : (
                          <img src={photo.src} alt="" loading="lazy" decoding="async" />
                        )}
                      </span>
                      <span className="photo-name">
                        {gallery && (photo.kind === "video" ? <Video /> : <FileText />)}
                        {photo.name}
                      </span>
                    </span>
                    <span className="photo-tag">
                      <span className="chip" data-tag={photo.topic}>
                        {photo.topic}
                      </span>
                    </span>
                    {table && (
                      <>
                        <span>{photo.taken ? dateLabel.format(new Date(photo.taken)) : "—"}</span>
                        <span>{photo.kind === "video" ? "Video" : "Photo"}</span>
                      </>
                    )}
                  </button>
                  {manage && owner && photo.id && (
                    <button
                      className="ink-photo-delete"
                      onClick={() =>
                        confirming === photo.id && photo.id ? void remove(photo.id) : setConfirming(photo.id)
                      }
                      onBlur={() => setConfirming(undefined)}
                    >
                      {confirming === photo.id ? "Delete for good?" : "Delete"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : photos.length ? (
          <p>
            No matches.{" "}
            <button
              className="ink-link-action"
              onClick={() => {
                setTopic("");
                setSearch(undefined);
              }}
            >
              Reset search and filters
            </button>
          </p>
        ) : (
          <p>No photos yet.</p>
        )}
      </div>
      {index >= 0 && (
        <Lightbox
          photos={visible}
          index={index}
          onIndex={(next) => setOpened(visible[next].file)}
          onClose={() => setOpened(undefined)}
        />
      )}
    </section>
  );
}
