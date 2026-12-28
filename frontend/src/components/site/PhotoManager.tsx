import { uploadPresigned } from "@vercel/blob/client";
import { useEffect, useState } from "react";

type Status = { owner: boolean; uploads: boolean };
type Item = { key: string; file: File; caption: string; taken: string; progress?: number; error?: string };

const accept = "image/*,video/mp4,video/webm,video/quicktime";
const longSide = 2000;
const day = (time: number) => new Date(time - new Date(time).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const slug = (name: string) =>
  name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "photo";

async function post(url: string, body: object) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data;
}

/**
 * Shrinks a photo to 2000px on its long side and re-encodes it as JPEG, so phone photos
 * (including HEIC, where the browser can read it) upload fast and show everywhere.
 * GIFs keep their animation; videos go up as they are.
 */
async function prepare(file: File): Promise<{ body: Blob; ext: string; type: string }> {
  if (file.type.startsWith("video/")) {
    const ext = file.type === "video/quicktime" ? "mov" : file.type.split("/")[1];
    return { body: file, ext, type: file.type };
  }
  if (file.type === "image/gif") return { body: file, ext: "gif", type: file.type };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This browser can’t read that image. Try a JPEG or PNG, or upload it from Safari.");
  }
  const scale = Math.min(1, longSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const body = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!body) throw new Error("Couldn’t prepare that image.");
  return { body, ext: "jpg", type: "image/jpeg" };
}

/** The owner's panel on /life?manage: sign in with GitHub, then upload photos and videos. */
export default function PhotoManager({ onChange, onOwner }: { onChange: () => void; onOwner: (owner: boolean) => void }) {
  const [status, setStatus] = useState<Status | "loading" | "error">("loading");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const loginError = new URLSearchParams(location.search).get("error");

  useEffect(() => {
    fetch("/api/photos?manage")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Status) => {
        setStatus({ owner: data.owner, uploads: data.uploads });
        onOwner(data.owner);
      })
      .catch(() => setStatus("error"));
  }, [onOwner]);

  const update = (key: string, patch: Partial<Item>) =>
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...patch } : item)));

  async function send() {
    setBusy(true);
    for (const item of items) {
      if (item.progress === 100) continue;
      try {
        update(item.key, { progress: 0, error: undefined });
        const { body, ext, type } = await prepare(item.file);
        const blob = await uploadPresigned(`life/${item.taken}-${slug(item.file.name)}.${ext}`, body, {
          access: "public",
          handleUploadUrl: "/api/photos",
          contentType: type,
          multipart: body.size > 20 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => update(item.key, { progress: Math.min(99, Math.round(percentage)) }),
        });
        await post("/api/photos", {
          action: "add",
          url: blob.url,
          pathname: blob.pathname,
          kind: type.startsWith("video/") ? "video" : "image",
          caption: item.caption,
          taken: item.taken,
        });
        setItems((list) => list.filter((other) => other.key !== item.key));
        onChange();
      } catch (error) {
        update(item.key, { progress: undefined, error: error instanceof Error ? error.message : String(error) });
      }
    }
    setBusy(false);
  }

  async function signOut(everywhere = false) {
    setSignOutError("");
    try {
      await post("/api/community", { action: everywhere ? "logout-everywhere" : "logout" });
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : "Couldn’t sign out. Please try again.");
      return;
    }
    setStatus({ owner: false, uploads: status !== "loading" && status !== "error" && status.uploads });
    onOwner(false);
  }

  if (status === "loading") return <p className="ink-photo-intro" role="status">Checking sign-in…</p>;
  if (status === "error") return <p className="ink-photo-intro" role="alert">Photo uploads are unavailable right now.</p>;

  if (!status.owner) {
    return (
      <div className="note-form life-manage">
        <p>Only @aaf1007 can add photos.</p>
        {loginError && (
          <p role="alert">
            {loginError === "denied"
              ? "That GitHub account doesn’t have access."
              : "GitHub sign-in didn’t finish. Please try again."}
          </p>
        )}
        <a className="note-submit" href="/api/community?auth=login&next=life">
          Sign in with GitHub
        </a>
      </div>
    );
  }

  return (
    <div className="note-form life-manage">
      <div className="life-manage-head">
        <strong>Add to life</strong>
        <span>
          <button type="button" className="ink-link-action" disabled={busy} onClick={() => void signOut()}>
            Sign out
          </button>
          <button type="button" className="ink-link-action" disabled={busy} onClick={() => void signOut(true)}>
            Sign out everywhere
          </button>
        </span>
      </div>
      {signOutError && <p role="alert">{signOutError}</p>}
      {!status.uploads ? (
        <p role="alert">
          Uploads aren’t set up yet: connect a public Vercel Blob store to this project, then redeploy.
        </p>
      ) : (
        <>
          <label className="life-manage-pick">
            Choose photos or videos
            <input
              type="file"
              multiple
              accept={accept}
              disabled={busy}
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                setItems((list) => [
                  ...list,
                  ...files.map((file) => ({
                    key: crypto.randomUUID(),
                    file,
                    caption: "",
                    taken: day(file.lastModified || Date.now()),
                  })),
                ]);
                e.target.value = "";
              }}
            />
          </label>
          {items.map((item) => (
            <div key={item.key} className="life-manage-item">
              <span className="life-manage-name">
                {item.file.name}
                {item.progress !== undefined && <span> · {item.progress}%</span>}
              </span>
              <div className="life-manage-fields">
                <input
                  aria-label={`Caption for ${item.file.name}`}
                  placeholder="Caption (optional)"
                  maxLength={120}
                  value={item.caption}
                  disabled={busy}
                  onChange={(e) => update(item.key, { caption: e.target.value })}
                />
                <input
                  type="date"
                  aria-label={`Date for ${item.file.name}`}
                  value={item.taken}
                  required
                  disabled={busy}
                  onChange={(e) => update(item.key, { taken: e.target.value })}
                />
                <button
                  type="button"
                  className="ink-link-action"
                  disabled={busy}
                  onClick={() => setItems((list) => list.filter((other) => other.key !== item.key))}
                >
                  Remove
                </button>
              </div>
              {item.error && <p role="alert">{item.error}</p>}
            </div>
          ))}
          {items.length > 0 && (
            <button
              type="button"
              className="note-submit"
              disabled={busy || items.some((item) => !item.taken)}
              onClick={() => void send()}
            >
              {busy ? "Uploading…" : `Upload ${items.length === 1 ? "1 file" : items.length + " files"}`}
            </button>
          )}
          <small>Photos are resized to 2000px before upload. Videos up to 200 MB; MP4 plays everywhere.</small>
        </>
      )}
    </div>
  );
}
