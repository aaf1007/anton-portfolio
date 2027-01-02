import { photoDetails } from "@/data/portfolio";
import { useCallback, useEffect, useState } from "react";

/**
 * The life page shows two kinds of photos:
 * - uploads from /life?manage, stored in Vercel Blob and listed by /api/photos (newest first);
 * - everything in src/assets/gallery/, bundled at build time. Files whose names start with a
 *   date (2026-10-15-sunset.jpg) come first, newest first; the rest follow alphabetically.
 */
const found = import.meta.glob(
  "../assets/gallery/*.{jpg,jpeg,png,webp,gif,avif,mp4,webm,mov,JPG,JPEG,PNG,WEBP,GIF,MP4,MOV}",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
) as Record<string, string>;

export type Photo = {
  /** set on uploads: their row in /api/photos, used to delete them */
  id?: string;
  /** the file's name in the folder, e.g. 2026-06-04-udon.jpg (the key for captions); unique per photo */
  file: string;
  src: string;
  kind: "image" | "video";
  /** the name without its date, for the window's title bar, e.g. udon.jpg */
  title: string;
  /** a readable name: the caption, or the file name tidied up ("udon") */
  name: string;
  caption?: string;
  taken?: string;
  topic: string;
};

const DATED = /^(\d{4}-\d{2}-\d{2})[-_ ]?/;

export const photos: Photo[] = Object.entries(found)
  .map(([path, src]) => {
    const file = path.split("/").pop()!;
    const title = file.replace(DATED, "");
    const { caption, topic } = photoDetails[file] ?? {};
    const bare = title.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    return {
      file,
      src,
      kind: /\.(mp4|webm|mov)$/i.test(file) ? ("video" as const) : ("image" as const),
      title,
      name: caption ?? bare,
      taken: file.match(DATED)?.[1],
      topic: topic ?? "Life",
      caption,
    };
  })
  .sort((a, b) => {
    const da = DATED.test(a.file);
    const db = DATED.test(b.file);
    if (da !== db) return da ? -1 : 1;
    return da ? b.file.localeCompare(a.file) : a.file.localeCompare(b.file);
  });

type Upload = { id: string; url: string; kind: "image" | "video"; caption: string | null; taken: string };

export function fromUpload(row: Upload): Photo {
  const caption = row.caption ?? undefined;
  const ext = row.url.split(".").pop() ?? "";
  return {
    id: row.id,
    file: row.id,
    src: row.url,
    kind: row.kind,
    title: (caption ?? row.taken) + "." + ext,
    name: caption ?? row.taken,
    taken: row.taken,
    topic: "Life",
    caption,
  };
}

async function loadUploads(): Promise<Photo[]> {
  try {
    const response = await fetch("/api/photos");
    if (!response.ok) return [];
    const data = (await response.json()) as { photos: Upload[] };
    return data.photos.map(fromUpload);
  } catch {
    return []; // uploads stay hidden; the bundled photos still show
  }
}

/** Uploaded photos followed by the bundled ones. Shows the bundled ones until the list arrives. */
export function usePhotos() {
  const [uploads, setUploads] = useState<Photo[]>([]);
  const reload = useCallback(() => loadUploads().then(setUploads), []);
  useEffect(() => {
    loadUploads().then(setUploads);
  }, []);
  return { photos: [...uploads, ...photos], reload };
}
