"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { path: "/", icon: "auto_awesome_motion", label: "Feed" },
  { path: "/albums", icon: "photo_album", label: "Albums" },
  { path: "/vault", icon: "inventory_2", label: "Vault" },
  { path: "/circles", icon: "group_work", label: "Circles" },
];

export default function BottomNavBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 w-full h-20 flex justify-around items-center px-4 pb-safe bg-surface border-t-2 border-primary z-50 rounded-t-lg shadow-[0px_-4px_0px_0px_rgba(236,91,19,0.1)] md:hidden">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link
            key={item.path}
            href={item.path}
            className={`relative flex flex-col items-center justify-center p-2 transition-all duration-200 group ${
              isActive
                ? "bg-secondary-container text-on-secondary-container rounded-full px-4 py-1 shadow-[2px_2px_0px_0px_rgba(0,105,107,1)] -translate-y-1 active:translate-y-0 active:shadow-none"
                : "text-on-surface-variant hover:text-primary hover:scale-110 active:scale-95"
            }`}
          >
            <span
              className={`material-symbols-outlined transition-transform ${
                isActive ? "fill-icon" : "group-hover:-rotate-6"
              }`}
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span
              className={`font-label-sm text-label-sm uppercase tracking-widest mt-1 ${
                isActive ? "font-bold" : ""
              }`}
            >
              {item.label}
            </span>
            {isActive && item.path === "/vault" && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-surface"></span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
