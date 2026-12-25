"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { getScene } from "@/lib/scenes";
import type { Template } from "@/lib/templates";

export function SceneThumb({ sceneId, className = "", live = false }: { sceneId: string; className?: string; live?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const scene = getScene(sceneId);
    ctx.save();
    ctx.filter = "none";
    scene.draw(ctx, cv.width, cv.height, 2.5);
    ctx.restore();
    if (live) animate();
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneId, live]);

  function animate() {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const scene = getScene(sceneId);
    const start = performance.now();
    const loop = (now: number) => {
      ctx.save();
      scene.draw(ctx, cv.width, cv.height, 2.5 + (now - start) / 1000);
      ctx.restore();
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  const stop = () => cancelAnimationFrame(raf.current);

  return (
    <canvas
      ref={ref}
      width={180}
      height={320}
      onMouseEnter={live ? undefined : animate}
      onMouseLeave={live ? undefined : stop}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

export function TemplateCard({
  t,
  href,
  onClick,
  compact,
}: {
  t: Template;
  href?: string;
  onClick?: () => void;
  compact?: boolean;
}) {
  const inner = (
    <>
      <div className="relative aspect-[9/14] overflow-hidden rounded-xl bg-zinc-900">
        <SceneThumb sceneId={t.sceneId} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <div className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 text-5xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
          {t.emoji}
        </div>
        {t.hot && (
          <span className="absolute left-2 top-2 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 px-2 py-0.5 text-[10px] font-bold text-white">
            🔥 TRENDING
          </span>
        )}
        <span className="absolute bottom-2 left-2 right-2 truncate text-xs font-semibold text-white">{t.name}</span>
      </div>
      {!compact && (
        <div className="mt-2 px-0.5">
          <p className="text-[11px] uppercase tracking-wider text-lime-300/80">{t.category}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">{t.desc}</p>
        </div>
      )}
    </>
  );
  const cls = "group block text-left transition hover:-translate-y-1";
  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
