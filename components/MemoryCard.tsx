"use client";
import { formatTimeAgo } from "@/lib/utils";

export type MemoryDTO = {
  id: number;
  caption: string | null;
  image_url: string;
  tags: string | null;
  user_name: string;
  user_avatar: string | null;
  circle_name: string | null;
  created_at: number;
};

const TAPE_VARIANTS = ["", "tape-alt", "tape-tertiary"] as const;
const SHADOWS = [
  "shadow-[8px_8px_0px_0px_rgba(236,91,19,1)] hover:shadow-[12px_12px_0px_0px_rgba(236,91,19,1)]",
  "shadow-[8px_8px_0px_0px_rgba(0,105,107,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,105,107,1)]",
  "shadow-[8px_8px_0px_0px_rgba(132,34,220,1)] hover:shadow-[12px_12px_0px_0px_rgba(132,34,220,1)]",
];

export default function MemoryCard({
  memory,
  index = 0,
}: {
  memory: MemoryDTO;
  index?: number;
}) {
  const tape = TAPE_VARIANTS[index % TAPE_VARIANTS.length];
  const shadow = SHADOWS[index % SHADOWS.length];
  const tags = (memory.tags || "").split(/\s+/).filter(Boolean);

  return (
    <article className="relative group">
      <div className={`scrapbook-tape ${tape} top-4 right-4 z-20`}></div>
      <div
        className={`bg-surface rounded-lg border-t-4 border-r-4 border-primary p-4 transition-transform hover:-translate-y-2 duration-300 ${shadow}`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full border-2 border-secondary overflow-hidden bg-surface-variant flex items-center justify-center">
            {memory.user_avatar ? (
              <img alt={memory.user_name} className="w-full h-full object-cover" src={memory.user_avatar} />
            ) : (
              <span className="font-bold text-primary">
                {memory.user_name?.[0]?.toUpperCase() ?? "?"}
              </span>
            )}
          </div>
          <div>
            <p className="font-headline-md text-body-lg font-bold">{memory.user_name}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant opacity-80">
              {formatTimeAgo(memory.created_at)}
              {memory.circle_name ? ` • ${memory.circle_name}` : ""}
            </p>
          </div>
        </div>
        <div className="relative w-full aspect-video md:aspect-[4/3] overflow-hidden rounded-sm border-2 border-on-background bg-surface-variant mb-4">
          <img
            alt={memory.caption || "memory"}
            className="w-full h-full object-cover transform transition-transform group-hover:scale-105 duration-500"
            src={memory.image_url}
          />
        </div>
        <div className="px-2">
          {memory.caption && (
            <p className="font-body-lg text-body-lg mb-4">{memory.caption}</p>
          )}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((t, i) => {
                const cls =
                  i % 3 === 0
                    ? "bg-tertiary-fixed text-on-tertiary-fixed border-tertiary"
                    : i % 3 === 1
                    ? "bg-secondary-container text-on-secondary-container border-secondary"
                    : "bg-primary-container text-on-primary-container border-primary";
                return (
                  <span
                    key={i}
                    className={`font-label-sm text-label-sm px-3 py-1 rounded-full border-2 washi-tape-edge ${cls}`}
                  >
                    {t}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
