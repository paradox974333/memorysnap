"use client";
import { useEffect, useState } from "react";
import NewMemoryModal from "@/components/NewMemoryModal";
import MemoryCard, { type MemoryDTO } from "@/components/MemoryCard";

export default function FeedPage() {
  const [memories, setMemories] = useState<MemoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/memories?scope=feed");
    const j = await res.json();
    setMemories(j.memories || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="flex-grow px-gutter pt-8 md:pt-12 max-w-5xl mx-auto pb-32 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative">
        <div className="relative z-10">
          <div className="scrapbook-tape -top-4 -left-6"></div>
          <h2 className="font-display-xl text-display-xl text-primary transform -rotate-1 inline-block bg-surface px-4 py-2 border-4 border-primary shadow-[8px_8px_0px_0px_rgba(0,105,107,1)]">
            The Feed
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-4 max-w-md bg-secondary-container p-3 rounded-lg border-2 border-secondary shadow-[4px_4px_0px_0px_rgba(0,105,107,1)] inline-block transform rotate-1">
            What's new in your circles.
          </p>
        </div>
        <div className="flex gap-4 self-start md:self-end">
          <button
            onClick={() => setShowNew(true)}
            className="bg-primary text-on-primary font-label-sm text-label-sm uppercase px-6 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] hover:shadow-[6px_6px_0px_0px_rgba(29,27,32,1)] hover:-translate-y-1 active:shadow-none active:translate-y-1 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined">add_a_photo</span>
            New Memory
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-center text-on-surface-variant py-12">Loading…</p>
      ) : memories.length === 0 ? (
        <div className="text-center py-16 bg-surface border-4 border-dashed border-outline-variant rounded-lg">
          <span className="material-symbols-outlined text-[64px] text-primary mb-4">
            photo_library
          </span>
          <h3 className="font-headline-md text-headline-md mb-2">No memories yet</h3>
          <p className="font-body-md text-on-surface-variant mb-6">
            Tap "New Memory" to upload your first photo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-gutter">
          {memories.map((m, i) => (
            <div key={m.id} className={i % 3 === 0 ? "md:col-span-8" : "md:col-span-6"}>
              <MemoryCard memory={m} index={i} />
            </div>
          ))}
        </div>
      )}

      <NewMemoryModal
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={load}
      />
    </main>
  );
}
