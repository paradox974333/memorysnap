"use client";
import { useEffect, useRef, useState } from "react";

type Circle = { id: number; name: string };
type Album = { id: number; name: string };

export default function NewMemoryModal({
  open,
  onClose,
  onCreated,
  defaultInVault = false,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  defaultInVault?: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState("");
  const [circles, setCircles] = useState<Circle[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [circleId, setCircleId] = useState<string>("");
  const [albumId, setAlbumId] = useState<string>("");
  const [inVault, setInVault] = useState(defaultInVault);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setInVault(defaultInVault);
    fetch("/api/circles")
      .then((r) => r.json())
      .then((d) => setCircles(d.circles || []));
    fetch("/api/albums")
      .then((r) => r.json())
      .then((d) => setAlbums(d.albums || []));
  }, [open, defaultInVault]);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!open) return null;

  async function submit() {
    if (!file) {
      setError("Choose a photo first");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const up = await fetch("/api/upload", { method: "POST", body: fd });
      const upJson = await up.json();
      if (!up.ok) throw new Error(upJson.error || "Upload failed");

      const res = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_url: upJson.url,
          caption,
          tags,
          circle_id: circleId ? Number(circleId) : null,
          album_id: albumId ? Number(albumId) : null,
          in_vault: inVault,
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Save failed");

      setFile(null);
      setCaption("");
      setTags("");
      setCircleId("");
      setAlbumId("");
      onCreated();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-lg border-4 border-primary shadow-[10px_10px_0px_0px_rgba(0,105,107,1)] p-6 w-full max-w-lg my-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="scrapbook-tape -top-3 -left-4 z-20"></div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-headline-md text-headline-md text-primary italic transform -rotate-1">
            New Memory
          </h2>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary p-2 rounded-full hover:bg-surface-variant"
            aria-label="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <label
          htmlFor="memory-file"
          className="relative block w-full aspect-video rounded-sm border-4 border-dashed border-on-background bg-surface-variant mb-4 cursor-pointer overflow-hidden hover:border-primary transition-colors"
        >
          {preview ? (
            <img src={preview} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined text-[48px] text-primary">add_a_photo</span>
              <span className="font-label-sm text-label-sm uppercase mt-2">Tap to choose photo</span>
            </div>
          )}
          <input
            id="memory-file"
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>

        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="What's the story?"
          rows={2}
          className="w-full mb-3 px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
        />

        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags (e.g. hiking, nature)"
          className="w-full mb-3 px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
        />

        <div className="grid grid-cols-2 gap-3 mb-3">
          <select
            value={circleId}
            onChange={(e) => setCircleId(e.target.value)}
            className="px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
            disabled={inVault}
          >
            <option value="">No Circle</option>
            {circles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            className="px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
          >
            <option value="">No Album</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={inVault}
            onChange={(e) => setInVault(e.target.checked)}
            className="w-5 h-5 rounded border-2 border-on-background"
          />
          <span className="font-body-md text-body-md">Save to private Vault</span>
        </label>

        {error && (
          <p className="mb-3 px-3 py-2 bg-error-container text-on-error-container border-2 border-error rounded font-body-md text-sm">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 bg-surface border-2 border-on-background rounded-full font-label-sm text-label-sm uppercase px-4 py-3 shadow-[2px_2px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={submitting}
            className="flex-1 bg-primary text-on-primary font-label-sm text-label-sm uppercase px-4 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-60"
          >
            {submitting ? "Saving…" : "Save Memory"}
          </button>
        </div>
      </div>
    </div>
  );
}
