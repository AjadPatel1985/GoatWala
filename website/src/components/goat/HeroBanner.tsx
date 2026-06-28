import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { HERO, HERO_BANNER_SLIDES } from "../../data/farmContent";

const INTERVAL_MS = 6000;

const REMOTE_FALLBACK =
  "https://images.unsplash.com/photo-1500595046743-cd271d694d30?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80";

function HeroSlideImage({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className="h-full w-full object-cover object-center"
      fetchPriority={priority ? "high" : "low"}
      loading={priority ? "eager" : "lazy"}
      onError={() => {
        if (currentSrc !== REMOTE_FALLBACK) setCurrentSrc(REMOTE_FALLBACK);
      }}
    />
  );
}

export function HeroBanner() {
  const [index, setIndex] = useState(0);
  const total = HERO_BANNER_SLIDES.length;

  useEffect(() => {
    if (total <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % total);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [total]);

  const go = (next: number) => {
    setIndex((i) => (i + next + total) % total);
  };

  return (
    <div className="absolute inset-0">
      {HERO_BANNER_SLIDES.map((slide, i) => (
        <div
          key={slide.src}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={i !== index}
        >
          <HeroSlideImage src={slide.src} alt={slide.alt} priority={i === 0} />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-brand-950/92 via-brand-900/78 to-brand-900/45" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-950/65 via-brand-950/20 to-transparent" />

      {total > 1 ? (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/20 bg-brand-950/40 p-2.5 text-white backdrop-blur-sm transition hover:bg-brand-950/60 sm:left-4 sm:inline-flex"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/20 bg-brand-950/40 p-2.5 text-white backdrop-blur-sm transition hover:bg-brand-950/60 sm:right-4 sm:inline-flex"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>

          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2 sm:bottom-8">
            {HERO_BANNER_SLIDES.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-8 bg-gold-400" : "w-2 bg-white/50 hover:bg-white/80"
                }`}
                aria-label={`Show slide ${i + 1}: ${slide.alt}`}
                aria-current={i === index}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export { HERO };
