import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const emoji = ["👋", "💚", "☕", "🏀", "🚀", "🌱"];
type Note = { id: string; name: string; emoji: string; message: string; created: number; approved: number };

async function request(key: string, body?: object) {
  const response = await fetch("/api/community", {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(key ? { Authorization: "Bearer " + key } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const value = await response.json();
  if (!response.ok) throw new Error(value.error || "Please try again later.");
  return value;
}

export default function GuestbookPage() {
  const [params] = useSearchParams();
  const review = params.has("review");
  return <Book key={String(review)} review={review} />;
}

function Book({ review }: { review: boolean }) {
  const [key, setKey] = useState("");
  const [notes, setNotes] = useState<Note[]>();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [icon, setIcon] = useState(emoji[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (review && !key) return;
    let current = true;
    request(review ? key : "")
      .then((data) => {
        if (current) {
          setNotes(data);
          setError("");
        }
      })
      .catch((err) => {
        if (current) {
          setNotes(undefined);
          setKey("");
          setError(err.message);
        }
      });
    return () => {
      current = false;
    };
  }, [review, key]);

  async function submit(action: string, id?: string) {
    setBusy(true);
    setError("");
    try {
      if (action === "sign") {
        await request("", { action, name, message, emoji: icon });
        setSent(true);
        setName("");
        setMessage("");
        setPreview(false);
      } else {
        await request(key, { action, id });
        setNotes(await request(key));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ink-prose guestbook">
      <h2 className="ink-label ink-label--first">Guestbook</h2>
      {review ? (
        <form
          className="note-form"
          onSubmit={(e) => {
            e.preventDefault();
            setKey(String(new FormData(e.currentTarget).get("key")).trim());
            e.currentTarget.reset();
          }}
        >
          {key && notes ? (
            <p>Reviewing as owner</p>
          ) : (
            <>
              <label>
                Review key
                <input type="password" autoComplete="off" name="key" required />
              </label>
              <button className="ink-link-action">Review notes</button>
            </>
          )}
          <Link to="/guestbook" className="ink-link-action">
            Exit review
          </Link>
        </form>
      ) : sent ? (
        <p role="status">Thanks for stopping by! Your note is waiting for review.</p>
      ) : (
        <>
          <p>Leave a note, ask a question, or tell me what you’re building.</p>
          <form
            className="note-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (preview) void submit("sign");
              else setPreview(true);
            }}
          >
            {preview ? (
              <article className="note">
                <strong>
                  {icon} {name}
                </strong>
                <p>{message}</p>
              </article>
            ) : (
              <>
                <label>
                  Name or nickname
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={32}
                    autoComplete="nickname"
                  />
                </label>
                <div className="note-icons" role="group" aria-label="Choose an emoji">
                  {emoji.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={item === icon}
                      onClick={() => setIcon(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <label>
                  Message <span>{message.length}/200</span>
                  <textarea
                    value={message}
                    rows={3}
                    maxLength={200}
                    required
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </label>
              </>
            )}
            <small>Notes are public after review. Please leave out links and contact details.</small>
            <button className="note-submit" disabled={busy || !notes || !name.trim() || !message.trim()}>
              {busy ? "Sending…" : preview ? "Sign guestbook" : "Preview note"}
            </button>
            {preview && (
              <button
                type="button"
                className="ink-link-action"
                disabled={busy}
                onClick={() => setPreview(false)}
              >
                Edit
              </button>
            )}
          </form>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <h3 className="ink-label">{review ? "Review queue" : "Notes"}</h3>
      {(!review || key) && !notes && !error && <p>Loading notes…</p>}
      {notes?.length === 0 && <p>No notes yet.</p>}
      {notes?.map((note) => (
        <article key={note.id} className="note">
          <strong>
            {note.emoji} {note.name}
          </strong>{" "}
          <span className="detail-meta">
            {new Date(note.created).toLocaleDateString("en-CA", { dateStyle: "medium" })}
          </span>
          <p>{note.message}</p>
          {review && key && (
            <div className="ink-item-links">
              {!note.approved && (
                <button
                  className="ink-link-action"
                  disabled={busy}
                  onClick={() => submit("approve", note.id)}
                >
                  Approve
                </button>
              )}
              <button
                className="ink-link-action"
                disabled={busy}
                onClick={() => {
                  if (window.confirm("Delete this note?")) void submit("delete", note.id);
                }}
              >
                Delete
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
