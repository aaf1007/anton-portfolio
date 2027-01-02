import { Coffee, Hand, Heart, Rocket, Sprout } from "lucide-react";
import { TbBallBasketball } from "react-icons/tb";
import { links } from "@/data/portfolio";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

// The guestbook API stores the original emoji values for both new and existing notes.
const noteIcons = [
  { value: "👋", label: "Wave", Icon: Hand },
  { value: "💚", label: "Heart", Icon: Heart },
  { value: "☕", label: "Coffee", Icon: Coffee },
  { value: "🏀", label: "Basketball", Icon: TbBallBasketball },
  { value: "🚀", label: "Rocket", Icon: Rocket },
  { value: "🌱", label: "Sprout", Icon: Sprout },
];

function NoteIcon({ value }: { value: string }) {
  const Icon = noteIcons.find((item) => item.value === value)?.Icon ?? Hand;
  return <Icon size={17} aria-hidden />;
}

type Note = { id: string; name: string; emoji: string; message: string; created: number; approved: number };

class SignInRequired extends Error {}

async function request({ review = false, body }: { review?: boolean; body?: object } = {}) {
  const response = await fetch(review ? "/api/community?auth=review" : "/api/community", {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const value = await response.json();
  if (response.status === 401) throw new SignInRequired(value.error);
  if (!response.ok) throw new Error(value.error || "Please try again later.");
  return value;
}

export default function GuestbookPage() {
  const [params] = useSearchParams();
  const review = params.has("review");
  // Signing out reloads whichever review page is open by then, even if the request outlived the one that sent it.
  const [signOuts, setSignOuts] = useState(0);
  return (
    <Book
      key={review ? `review-${signOuts}` : "public"}
      review={review}
      onSignedOut={() => setSignOuts((count) => count + 1)}
    />
  );
}

function Book({ review, onSignedOut }: { review: boolean; onSignedOut: () => void }) {
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Note[]>();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [icon, setIcon] = useState(noteIcons[0].value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    let current = true;
    request({ review })
      .then((data) => {
        if (current) {
          setNotes(data);
          setError("");
        }
      })
      .catch((err) => {
        if (current) {
          setNotes(undefined);
          if (!(err instanceof SignInRequired)) setError(err.message);
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [review]);

  async function submit(action: string, id?: string) {
    setBusy(true);
    setError("");
    try {
      if (action === "sign") {
        await request({ body: { action, name, message, emoji: icon } });
        setSent(true);
        setName("");
        setMessage("");
        setPreview(false);
      } else {
        await request({ body: { action, id } });
        if (action.startsWith("logout")) onSignedOut();
        else setNotes(await request({ review: true }));
      }
    } catch (err) {
      if (err instanceof SignInRequired) setNotes(undefined);
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (review && !notes) {
    const loginError = params.get("error");
    return (
      <div className="ink-prose guestbook">
        <h2 className="ink-label ink-label--first">Guestbook review</h2>
        {loading ? (
          <p role="status">Checking sign-in…</p>
        ) : (
          <div className="note-form">
            <p>Only @aaf1007 can review guestbook notes.</p>
            {(error || loginError) && (
              <p role="alert">
                {error ||
                  (loginError === "denied"
                    ? "That GitHub account doesn’t have access."
                    : "GitHub sign-in didn’t finish. Please try again.")}
              </p>
            )}
            <a className="note-submit" href="/api/community?auth=login">
              Sign in with GitHub
            </a>
            <Link to="/guestbook" className="ink-link-action">
              Back to guestbook
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (!review && !notes) {
    return (
      <div className="ink-prose guestbook">
        {error ? (
          <p role="alert">
            The guestbook is temporarily unavailable. <a href="/guestbook">Try again</a> or{" "}
            <a href={`mailto:${links.email}`}>email me</a>.
          </p>
        ) : (
          <p role="status">Loading notes…</p>
        )}
      </div>
    );
  }

  return (
    <div className="ink-prose guestbook">
      {review ? (
        <div className="ink-item-links">
          <span>Signed in as @aaf1007</span>
          <button className="ink-link-action" disabled={busy} onClick={() => submit("logout")}>
            Sign out
          </button>
          <button className="ink-link-action" disabled={busy} onClick={() => submit("logout-everywhere")}>
            Sign out everywhere
          </button>
          <Link to="/guestbook" className="ink-link-action">
            Back to guestbook
          </Link>
        </div>
      ) : sent ? (
        <p role="status">Thanks for stopping by! Your note is waiting for review.</p>
      ) : (
        <>
          <p className="page-intro">Leave a note, ask a question, or tell me what you’re building.</p>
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
                  <NoteIcon value={icon} /> {name}
                </strong>
                <p>{message}</p>
              </article>
            ) : (
              <>
                <label className="comment-name">
                  <NoteIcon value={icon} />
                  <input
                    aria-label="Name or nickname"
                    placeholder="Name or nickname"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={32}
                    autoComplete="nickname"
                  />
                </label>
                <textarea
                  aria-label="Message"
                  placeholder="Leave a note…"
                  value={message}
                  rows={3}
                  maxLength={200}
                  required
                  onChange={(e) => setMessage(e.target.value)}
                />
                <div className="comment-tools">
                  <div className="note-icons" role="group" aria-label="Choose an icon">
                    {noteIcons.map(({ value, label, Icon }) => (
                      <button
                        key={value}
                        aria-label={label}
                        title={label}
                        type="button"
                        aria-pressed={value === icon}
                        onClick={() => setIcon(value)}
                      >
                        <Icon size={17} aria-hidden />
                      </button>
                    ))}
                  </div>
                  <span>{message.length}/200</span>
                </div>
              </>
            )}
            <div className="comment-actions">
              <small>Notes appear after review. Please leave out links and contact details.</small>
              <button className="db-primary" disabled={busy || !notes || !name.trim() || !message.trim()}>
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
            </div>
          </form>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <h2 className="ink-label">{review ? "Review queue" : "Notes"}</h2>

      {notes?.length === 0 && <p>No notes yet.</p>}
      {notes?.map((note) => (
        <article key={note.id} className="note">
          <strong>
            <NoteIcon value={note.emoji} /> {note.name}
          </strong>{" "}
          <span className="detail-meta">
            {new Date(note.created).toLocaleDateString("en-CA", { dateStyle: "medium" })}
          </span>
          <p>{note.message}</p>
          {review && (
            <div className="ink-item-links">
              {!note.approved && (
                <button className="ink-link-action" disabled={busy} onClick={() => submit("approve", note.id)}>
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
      {!review && (
        <Link to="/guestbook?review" className="ink-link-action">
          Owner sign-in
        </Link>
      )}
    </div>
  );
}
