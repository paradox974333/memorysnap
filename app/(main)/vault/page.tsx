"use client";
import { useEffect, useState } from "react";
import MemoryCard, { type MemoryDTO } from "@/components/MemoryCard";
import NewMemoryModal from "@/components/NewMemoryModal";

export default function VaultPage() {
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [memories, setMemories] = useState<MemoryDTO[]>([]);
  const [showNew, setShowNew] = useState(false);

  async function loadMe() {
    const r = await fetch("/api/auth/me");
    const j = await r.json();
    setHasPin(!!j.user?.has_vault_pin);
  }

  async function loadMemories() {
    const r = await fetch("/api/memories?scope=vault");
    const j = await r.json();
    setMemories(j.memories || []);
  }

  useEffect(() => {
    loadMe();
  }, []);

  async function setupPin() {
    setError("");
    if (pin !== pin2) {
      setError("PINs don't match");
      return;
    }
    if (!/^\d{4,8}$/.test(pin)) {
      setError("PIN must be 4-8 digits");
      return;
    }
    setBusy(true);
    const r = await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    setBusy(false);
    if (!r.ok) {
      const j = await r.json();
      setError(j.error || "Failed");
      return;
    }
    setHasPin(true);
    setPin("");
    setPin2("");
  }

  async function unlock() {
    setError("");
    setBusy(true);
    const r = await fetch("/api/vault", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    setBusy(false);
    if (!r.ok) {
      const j = await r.json();
      setError(j.error || "Incorrect PIN");
      return;
    }
    setUnlocked(true);
    setPin("");
    loadMemories();
  }

  return (
    <main className="flex-grow px-gutter pt-8 md:pt-12 max-w-5xl mx-auto pb-32 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative">
        <div className="relative z-10">
          <div className="scrapbook-tape tape-alt -top-4 -left-6"></div>
          <h2 className="font-display-xl text-display-xl text-secondary transform -rotate-2 inline-block bg-surface px-4 py-2 border-4 border-secondary shadow-[8px_8px_0px_0px_rgba(0,105,107,1)]">
            The Vault
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-4 max-w-md bg-secondary-container p-3 rounded-lg border-2 border-secondary shadow-[4px_4px_0px_0px_rgba(0,105,107,1)] inline-block transform rotate-1">
            Your private, locked memories.
          </p>
        </div>
        {unlocked && (
          <button
            onClick={() => setShowNew(true)}
            className="bg-secondary text-on-secondary font-label-sm text-label-sm uppercase px-6 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] hover:-translate-y-1 active:shadow-none active:translate-y-1 transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined">add_a_photo</span>
            Add Private
          </button>
        )}
      </div>

      {hasPin === null ? (
        <p className="text-center text-on-surface-variant py-12">Loading…</p>
      ) : !unlocked ? (
        <div className="flex flex-col items-center justify-center p-12 bg-surface border-4 border-dashed border-outline-variant rounded-lg shadow-[8px_8px_0px_0px_rgba(29,27,32,0.1)]">
          <span className="material-symbols-outlined text-[64px] text-secondary mb-4">
            lock
          </span>
          {!hasPin ? (
            <>
              <h3 className="font-headline-md text-headline-md text-on-background text-center mb-2">
                Set Your Vault PIN
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant text-center mb-6 max-w-md">
                Choose a 4-8 digit PIN. It locks your private memories.
              </p>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN"
                className="mb-3 px-4 py-3 bg-surface border-2 border-on-background rounded-lg font-body-lg text-center tracking-[0.5em] focus:outline-none focus:border-secondary w-48"
              />
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={pin2}
                onChange={(e) => setPin2(e.target.value)}
                placeholder="Confirm"
                className="mb-4 px-4 py-3 bg-surface border-2 border-on-background rounded-lg font-body-lg text-center tracking-[0.5em] focus:outline-none focus:border-secondary w-48"
              />
              {error && (
                <p className="mb-3 px-3 py-2 bg-error-container text-on-error-container border-2 border-error rounded text-sm">
                  {error}
                </p>
              )}
              <button
                onClick={setupPin}
                disabled={busy}
                className="bg-secondary text-on-secondary font-label-sm text-label-sm uppercase px-8 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-60"
              >
                {busy ? "Saving…" : "Save PIN"}
              </button>
            </>
          ) : (
            <>
              <h3 className="font-headline-md text-headline-md text-on-background text-center mb-2">
                Vault is Locked
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant text-center mb-6 max-w-md">
                Enter your PIN to unlock your private memories.
              </p>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN"
                className="mb-4 px-4 py-3 bg-surface border-2 border-on-background rounded-lg font-body-lg text-center tracking-[0.5em] focus:outline-none focus:border-secondary w-48"
                onKeyDown={(e) => e.key === "Enter" && unlock()}
              />
              {error && (
                <p className="mb-3 px-3 py-2 bg-error-container text-on-error-container border-2 border-error rounded text-sm">
                  {error}
                </p>
              )}
              <button
                onClick={unlock}
                disabled={busy}
                className="bg-secondary text-on-secondary font-label-sm text-label-sm uppercase px-8 py-3 rounded-full border-2 border-on-background shadow-[4px_4px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all disabled:opacity-60"
              >
                {busy ? "Unlocking…" : "Unlock Vault"}
              </button>
            </>
          )}
        </div>
      ) : memories.length === 0 ? (
        <div className="text-center py-16 bg-surface border-4 border-dashed border-outline-variant rounded-lg">
          <span className="material-symbols-outlined text-[64px] text-secondary mb-4">
            inventory_2
          </span>
          <h3 className="font-headline-md text-headline-md mb-2">Vault is empty</h3>
          <p className="font-body-md text-on-surface-variant">
            Add private memories that only you can see.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {memories.map((m, i) => (
            <MemoryCard key={m.id} memory={m} index={i} />
          ))}
        </div>
      )}

      <NewMemoryModal
        open={showNew}
        onClose={() => setShowNew(false)}
        onCreated={loadMemories}
        defaultInVault
      />
    </main>
  );
}
