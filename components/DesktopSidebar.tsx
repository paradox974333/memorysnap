"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { path: "/", icon: "auto_awesome_motion", label: "Feed" },
  { path: "/albums", icon: "photo_album", label: "Albums" },
  { path: "/vault", icon: "inventory_2", label: "Vault" },
  { path: "/circles", icon: "group_work", label: "Circles" },
];

export default function DesktopSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 flex-col bg-surface border-r-2 border-outline-variant p-6 z-30 pt-24">
      <nav className="flex flex-col gap-4">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full font-headline-md text-body-lg font-bold transition-transform ${
                isActive
                  ? "bg-secondary-container text-on-secondary-container border-2 border-secondary shadow-[4px_4px_0px_0px_rgba(0,105,107,1)] transform -rotate-1 hover:scale-105"
                  : "text-on-surface-variant hover:bg-surface-variant hover:text-primary"
              }`}
            >
              <span className={`material-symbols-outlined ${isActive ? "fill-icon" : ""}`}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto mb-10">
        <div className="p-4 bg-primary-fixed rounded-lg border-2 border-primary shadow-[4px_4px_0px_0px_rgba(236,91,19,1)] relative">
          <div className="scrapbook-tape -top-3 right-2 z-10"></div>
          <h3 className="font-headline-md text-body-lg font-bold text-on-primary-fixed mb-2">
            Upgrade to Pro
          </h3>
          <p className="font-body-md text-label-sm text-on-primary-fixed-variant mb-4">
            Unlock unlimited scrapbook pages.
          </p>
          <button className="bg-primary text-on-primary font-label-sm text-label-sm uppercase px-4 py-2 w-full border-2 border-on-background shadow-[2px_2px_0px_0px_rgba(29,27,32,1)] active:shadow-none active:translate-y-1 transition-all rounded-full">
            Explore
          </button>
        </div>
      </div>
    </aside>
  );
}
