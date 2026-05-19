"use client";
import { useEffect, useState } from "react";

type Circle = {
  id: number;
  name: string;
  description: string | null;
  cover_url: string | null;
  member_count: number;
  memory_count: number;
};

export default function CirclesPage() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [cover, setCover] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const r = await fetch("/api/circles");
    const j = await r.json();
    setCircles(j.circles || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function uploadCover(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const j = await r.json();
    if (r.ok) setCover(j.url);
  }

  async function create() {
    if (!name.trim()) {
      setError("Name required");
      return;
    }
    setBusy(true);
    setError("");
    const r = await fetch("/api/circles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description: desc,
        cover_url: cover || null,
      }),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) {
      setError(j.error || "Failed");
      return;
    }
    setName("");
    setDesc("");
    setCover("");
    setShowNew(false);
    load();
  }

  return (
    <main className="flex-grow px-gutter pt-8 md:pt-12 max-w-5xl mx-auto pb-32 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative">
        <div className="relative z-10">
          <div className="scrapbook-tape -top-4 -left-6"></div>
          <h2 className="font-display-xl text-display-xl text-primary transform rotate-1 inline-block bg-surface px-4 py-2 border-4 border-primary shadow-[8px_8px_0px_0px_rgba(236,91,19,1)]">
            Circles
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-4 max-w-md bg-primary-container p-3 rounded-lg border-2 border-primary shadow-[4px_4px_0px_0px_rgba(236,91,19,1)] text-on-primary-container inline-block transform -rotate-1">
            Groups to share memories with.
          </p>
        </div>
        <div className="flex gap-4 self-start md:self-end">
          <button
            onClick={() => setShowNew(true)}
            className="bg-primary text-on-primary font-label-sm text-label-sm uppercase px-6 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] hover:-translate-y-1 active:shadow-none active:translate-y-1 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined">group_add</span>
            New Circle
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-on-surface-variant py-12">Loading…</p>
      ) : circles.length === 0 ? (
        <div className="text-center py-16 bg-surface border-4 border-dashed border-outline-variant rounded-lg">
          <span className="material-symbols-outlined text-[64px] text-primary mb-4">
            group_work
          </span>
          <h3 className="font-headline-md text-headline-md mb-2">No circles yet</h3>
          <p className="font-body-md text-on-surface-variant">
            Create a circle to share memories with a group.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {circles.map((c) => (
            <article
              key={c.id}
              className="bg-surface rounded-lg border-4 border-on-background shadow-[8px_8px_0px_0px_rgba(29,27,32,1)] p-6 flex flex-col sm:flex-row items-center gap-6 transform transition-transform hover:-translate-y-1"
            >
              <div className="w-24 h-24 rounded-full border-4 border-primary shadow-[4px_4px_0px_0px_rgba(236,91,19,1)] overflow-hidden flex-shrink-0 bg-surface-variant flex items-center justify-center">
                {c.cover_url ? (
                  <img src={c.cover_url} alt={c.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-[40px] text-primary">
                    group
                  </span>
                )}
              </div>
              <div className="flex-grow text-center sm:text-left">
                <h3 className="font-headline-md text-headline-md text-on-background mb-2">
                  {c.name}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-2">
                  {c.member_count} Member{c.member_count === 1 ? "" : "s"} •{" "}
                  {c.memory_count} Memor{c.memory_count === 1 ? "y" : "ies"}
                </p>
                {c.description && (
                  <p className="font-body-md text-sm text-on-surface-variant italic">
                    {c.description}
                  </p>
                )}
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
            className="bg-surface rounded-lg border-4 border-primary shadow-[10px_10px_0px_0px_rgba(236,91,19,1)] p-6 w-full max-w-md relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="scrapbook-tape -top-3 -left-4 z-20"></div>
            <h3 className="font-headline-md text-headline-md text-primary italic transform -rotate-1 mb-6">
              New Circle
            </h3>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Circle name"
              className="w-full mb-3 px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full mb-3 px-3 py-2 bg-surface border-2 border-on-background rounded-lg font-body-md text-body-md focus:outline-none focus:border-primary"
            />
            <label className="block w-full aspect-video rounded-sm border-2 border-dashed border-on-background bg-surface-variant mb-4 cursor-pointer overflow-hidden relative">
              {cover ? (
                <img src={cover} alt="cover" className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[40px] text-primary">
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
                className="flex-1 bg-primary text-on-primary font-label-sm text-label-sm uppercase px-4 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-60"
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
