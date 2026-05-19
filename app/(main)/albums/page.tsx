"use client";
import { useEffect, useState } from "react";

type Album = {
  id: number;
  name: string;
  cover_url: string | null;
  item_count: number;
  created_at: number;
};

export default function AlbumsPage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState("");
  const [cover, setCover] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const r = await fetch("/api/albums");
    const j = await r.json();
    setAlbums(j.albums || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    if (!name.trim()) {
      setError("Name required");
      return;
    }
    setBusy(true);
    setError("");
    let cover_url: string | null = null;
    if (cover) cover_url = cover;
    const res = await fetch("/api/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, cover_url }),
    });
    const j = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(j.error || "Failed");
      return;
    }
    setName("");
    setCover("");
    setShowNew(false);
    load();
  }

  async function uploadCover(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const j = await r.json();
    if (r.ok) setCover(j.url);
  }

  return (
    <main className="flex-grow px-gutter pt-8 md:pt-12 max-w-5xl mx-auto pb-32 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative">
        <div className="relative z-10">
          <div className="scrapbook-tape tape-tertiary -top-4 -left-6"></div>
          <h2 className="font-display-xl text-display-xl text-tertiary transform rotate-1 inline-block bg-surface px-4 py-2 border-4 border-tertiary shadow-[8px_8px_0px_0px_rgba(132,34,220,1)]">
            Albums
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-4 max-w-md bg-tertiary-container p-3 rounded-lg border-2 border-tertiary shadow-[4px_4px_0px_0px_rgba(132,34,220,1)] inline-block transform -rotate-1">
            Curated collections of your best memories.
          </p>
        </div>
        <div className="flex gap-4 self-start md:self-end">
          <button
            onClick={() => setShowNew(true)}
            className="bg-tertiary text-on-tertiary font-label-sm text-label-sm uppercase px-6 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] hover:shadow-[6px_6px_0px_0px_rgba(29,27,32,1)] hover:-translate-y-1 active:shadow-none active:translate-y-1 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined">create_new_folder</span>
            New Album
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-on-surface-variant py-12">Loading…</p>
      ) : albums.length === 0 ? (
        <div className="text-center py-16 bg-surface border-4 border-dashed border-outline-variant rounded-lg">
          <span className="material-symbols-outlined text-[64px] text-tertiary mb-4">
            photo_album
          </span>
          <h3 className="font-headline-md text-headline-md mb-2">No albums yet</h3>
          <p className="font-body-md text-on-surface-variant">
            Create your first album to organize memories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {albums.map((a, i) => (
            <article key={a.id} className="relative group cursor-pointer">
              <div className="scrapbook-tape tape-alt top-2 left-1/2 -translate-x-1/2 z-20"></div>
              <div className="bg-surface rounded-lg border-2 border-on-background shadow-[6px_6px_0px_0px_rgba(29,27,32,1)] p-4 transition-transform hover:-translate-y-2 hover:-rotate-2 duration-300">
                <div className="relative w-full aspect-square overflow-hidden rounded-sm border-2 border-on-background bg-surface-variant mb-4">
                  {a.cover_url ? (
                    <img
                      alt={a.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      src={a.cover_url}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[48px] text-on-surface-variant">
                        image
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="font-headline-md text-headline-md text-on-background mb-1">
                  {a.name}
                </h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  {a.item_count} Item{a.item_count === 1 ? "" : "s"}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {showNew && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowNew(false)}
        >
          <div
            className="bg-surface rounded-lg border-4 border-tertiary shadow-[10px_10px_0px_0px_rgba(132,34,220,1)] p-6 w-full max-w-md relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="scrapbook-tape tape-tertiary -top-3 -left-4 z-20"></div>
            <h3 className="font-headline-md text-headline-md text-tertiary italic transform -rotate-1 mb-6">
              New Album
            </h3>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Album name"
              className="w-full mb-3 px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-tertiary"
            />
            <label className="block w-full aspect-video rounded-sm border-2 border-dashed border-on-background bg-surface-variant mb-4 cursor-pointer overflow-hidden relative">
              {cover ? (
                <img src={cover} alt="cover" className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[40px] text-tertiary">
                    add_photo_alternate
                  </span>
                  <span className="font-label-sm text-label-sm uppercase mt-1">
                    Cover (optional)
                  </span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCover(f);
                }}
              />
            </label>
            {error && (
              <p className="mb-3 px-3 py-2 bg-error-container text-on-error-container border-2 border-error rounded text-sm">
                {error}
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowNew(false)}
                className="flex-1 bg-surface border-2 border-on-background rounded-full font-label-sm text-label-sm uppercase px-4 py-3 shadow-[2px_2px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={create}
                disabled={busy}
                className="flex-1 bg-tertiary text-on-tertiary font-label-sm text-label-sm uppercase px-4 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-60"
              >
                {busy ? "Creating…" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
