"use client";

import Image from "next/image";
import { useState, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, X } from "lucide-react";
import { clsx } from "clsx";

interface GalleryImage {
  url: string;
  alt?: string;
}

interface ImageGalleryProps {
  images: GalleryImage[];
  productName: string;
}

export default function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [active, setActive]   = useState(0);
  const [zoomed, setZoomed]   = useState(false);

  const fallback = [{ url: "https://placehold.co/600x800/f5f5f5/1a1a1a?text=Product", alt: productName }];
  const imgs = images.length > 0 ? images : fallback;

  const prev = useCallback(() => setActive((i) => (i - 1 + imgs.length) % imgs.length), [imgs.length]);
  const next = useCallback(() => setActive((i) => (i + 1) % imgs.length), [imgs.length]);

  // ── Touch swipe (mobile) ────────────────────────────────────────────────
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    const dy = touchStartY.current - e.changedTouches[0].clientY;
    // Only trigger swipe if mostly horizontal (not a scroll gesture)
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx > 0) next(); else prev();
    }
  };

  return (
    <>
      <div className="space-y-3">
        {/* Main image */}
        <div
          className="relative aspect-[4/5] bg-neutral-50 overflow-hidden group"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Image
            src={imgs[active].url}
            alt={imgs[active].alt ?? productName}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />

          {/* Zoom button */}
          <button
            onClick={() => setZoomed(true)}
            className="absolute top-4 right-4 w-9 h-9 bg-white/90 flex items-center justify-center
                       opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            aria-label="Zoom image"
          >
            <ZoomIn size={15} />
          </button>

          {/* Prev / Next arrows — only if multiple images */}
          {imgs.length > 1 && (
            <>
              {/* Always visible on mobile, hover-only on desktop */}
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 flex items-center justify-center
                           opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-white"
                aria-label="Previous image"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 flex items-center justify-center
                           opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-white"
                aria-label="Next image"
              >
                <ChevronRight size={15} />
              </button>
            </>
          )}

          {/* Dot indicators (mobile) */}
          {imgs.length > 1 && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 md:hidden">
              {imgs.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={clsx("w-1.5 h-1.5 rounded-full transition-colors", i === active ? "bg-black" : "bg-black/30")}
                />
              ))}
            </div>
          )}
        </div>

        {/* Thumbnails — desktop */}
        {imgs.length > 1 && (
          <div className="hidden md:grid grid-cols-4 gap-2">
            {imgs.map((img, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={clsx(
                  "relative aspect-square bg-neutral-50 overflow-hidden border-2 transition-colors",
                  i === active ? "border-black" : "border-transparent hover:border-neutral-300"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt ?? `View ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="100px"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <button
            onClick={() => setZoomed(false)}
            className="absolute top-6 right-6 text-white hover:text-neutral-300 transition-colors"
            aria-label="Close zoom"
          >
            <X size={22} />
          </button>

          {imgs.length > 1 && (
            <button onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-neutral-300 p-2"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          <div
            className="relative max-w-2xl w-full aspect-[4/5]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={imgs[active].url}
              alt={imgs[active].alt ?? productName}
              fill
              className="object-contain"
              sizes="800px"
            />
          </div>

          {imgs.length > 1 && (
            <button onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-neutral-300 p-2"
            >
              <ChevronRight size={28} />
            </button>
          )}

          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase text-neutral-500">
            {active + 1} / {imgs.length}
          </p>
        </div>
      )}
    </>
  );
}
