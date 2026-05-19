"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Me = { id: number; name: string; email: string; avatar_url: string | null };

export default function TopAppBar({
  title = "MemorySnap",
  me,
}: {
  title?: string;
  me: Me | null;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <header className="w-full top-0 sticky z-40 bg-surface border-b-2 border-primary shadow-[4px_4px_0px_0px_rgba(236,91,19,1)] flex justify-between items-center px-gutter py-4 transition-all duration-150 backdrop-blur-md bg-opacity-90">
        <button
          onClick={() => setOpen((o) => !o)}
          className="text-primary hover:bg-primary-container hover:text-on-primary-container transition-transform hover:-rotate-2 active:scale-95 duration-150 p-2 rounded-full flex items-center justify-center"
          aria-label="Menu"
        >
          <span className="material-symbols-outlined text-[28px]">menu</span>
        </button>
        <Link href="/" className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-primary italic tracking-tighter cursor-pointer hover:scale-105 transition-transform">
          {title}
        </Link>
        <button
          onClick={() => setOpen((o) => !o)}
          className="w-10 h-10 rounded-full border-2 border-primary shadow-[2px_2px_0px_0px_rgba(236,91,19,1)] overflow-hidden hover:bg-primary-container transition-transform hover:-rotate-2 active:scale-95 duration-150 bg-surface-variant flex items-center justify-center"
          aria-label="Profile"
        >
          {me?.avatar_url ? (
            <img alt={me.name} className="w-full h-full object-cover" src={me.avatar_url} />
          ) : (
            <span className="font-bold text-primary">
              {me?.name ? me.name[0].toUpperCase() : "?"}
            </span>
          )}
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50" onClick={() => setOpen(false)}>
          <div
            className="absolute top-20 right-4 bg-surface border-2 border-primary shadow-[6px_6px_0px_0px_rgba(236,91,19,1)] rounded-lg p-4 min-w-[220px]"
            onClick={(e) => e.stopPropagation()}
          >
            {me ? (
              <>
                <p className="font-headline-md text-body-lg font-bold">{me.name}</p>
                <p className="font-label-sm text-label-sm text-on-surface-variant mb-3">{me.email}</p>
                <button
                  onClick={logout}
                  className="w-full bg-primary text-on-primary font-label-sm text-label-sm uppercase px-4 py-2 rounded-full border-2 border-on-background shadow-[2px_2px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="block text-center bg-primary text-on-primary font-label-sm text-label-sm uppercase px-4 py-2 rounded-full border-2 border-on-background shadow-[2px_2px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
