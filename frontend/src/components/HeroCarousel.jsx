import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/campusLocations';

export default function HeroCarousel({
  heightClass = 'h-[360px] md:h-[420px]',
  overlayTitle,
  overlaySubtitle,
  compact = false,
  intervalMs = 6000,
  children,
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % CAMPUS_LOCATIONS.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, intervalMs]);

  const current = CAMPUS_LOCATIONS[index];
  const goPrev = () => setIndex((prev) => (prev - 1 + CAMPUS_LOCATIONS.length) % CAMPUS_LOCATIONS.length);
  const goNext = () => setIndex((prev) => (prev + 1) % CAMPUS_LOCATIONS.length);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-3xl overflow-hidden shadow-2xl border border-white/15 group select-none`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Crossfading Ken-Burns Background Slides */}
      {CAMPUS_LOCATIONS.map((loc, i) => {
        const isActive = i === index;
        return (
          <div
            key={loc.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          >
            {loc.isPortrait ? (
              <>
                <img
                  src={loc.image}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover blur-2xl scale-110 opacity-70"
                />
                <img
                  key={`${loc.id}-${isActive ? index : 'idle'}`}
                  src={loc.image}
                  alt={`${loc.name}, PEC Chandigarh`}
                  className={`absolute inset-0 w-full h-full object-contain ${
                    isActive ? 'cc-hero-zoom' : ''
                  }`}
                />
              </>
            ) : (
              <img
                key={`${loc.id}-${isActive ? index : 'idle'}`}
                src={loc.image}
                alt={`${loc.name}, PEC Chandigarh`}
                style={{ objectPosition: loc.objectPosition || 'center center' }}
                className={`w-full h-full object-cover ${isActive ? 'cc-hero-zoom' : ''} ${
                  loc.filterClass || ''
                }`}
              />
            )}
          </div>
        );
      })}

      {/* Royal Blue Gradient Overlay for Crisp Readability */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#061235]/95 via-[#0a1c4e]/50 to-[#0a1c4e]/25" />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#061235]/85 via-[#0a1c4e]/35 to-transparent" />

      {/* Foreground Content */}
      <div className="relative z-20 h-full flex flex-col justify-between p-5 sm:p-8">
        {/* Top row: Current Landmark Chip + Arrows */}
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-white text-xs font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse-orange" />
            <MapPin className="w-3.5 h-3.5 text-accent-400" />
            <span>{current.badge}</span>
            <span className="hidden sm:inline text-white/60">·</span>
            <span className="hidden sm:inline text-accent-300">{current.name}</span>
          </div>

          {!compact && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous campus location"
                className="w-9 h-9 rounded-full bg-white/12 hover:bg-accent-500 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next campus location"
                className="w-9 h-9 rounded-full bg-white/12 hover:bg-accent-500 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom row: Headline + Location Selector Pills */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-accent-400 text-xs font-bold uppercase tracking-[0.18em] mb-1.5">
              {current.accent} · PEC Chandigarh
            </div>
            <h1 className="font-display font-bold text-white text-2xl sm:text-4xl lg:text-[42px] leading-tight drop-shadow-sm">
              {overlayTitle || current.name}
            </h1>
            <p className="mt-2 text-royal-100/90 text-sm sm:text-base max-w-xl leading-relaxed">
              {overlaySubtitle || current.tagline}
            </p>
            {children && <div className="mt-4">{children}</div>}
          </div>

          {/* Interactive 6-landmark switcher */}
          <div className="flex flex-wrap gap-1.5 lg:max-w-xs lg:justify-end">
            {CAMPUS_LOCATIONS.map((loc, i) => {
              const active = i === index;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`relative overflow-hidden px-2.5 py-1.5 rounded-xl text-[11px] font-semibold backdrop-blur-md transition-all border ${
                    active
                      ? 'bg-accent-500 text-white border-accent-300 shadow-lg scale-[1.03]'
                      : 'bg-white/10 text-white/85 border-white/20 hover:bg-white/20'
                  }`}
                >
                  <span>{loc.name.replace('PEC ', '')}</span>
                  {active && !paused && (
                    <span
                      key={`bar-${index}`}
                      className="cc-progress-bar absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/85"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
