import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ECOSYNC_MEDIA } from '../assets/media';
import { PITCH_SLIDE_DECK } from '../data/hackathonData';

const SLIDE_IMAGES: Record<number, { src: string; alt: string }> = {
  1: {
    src: ECOSYNC_MEDIA.pitchSlide1,
    alt: 'Autonomous BVLOS quadcopter hovering over regional Australian eucalyptus mountain ridge with glowing telecommunications tower and twilight sky',
  },
  2: {
    src: ECOSYNC_MEDIA.pitchSlide2,
    alt: 'Dark unpowered Australian cell tower beside flooded river terrain during severe storm blackout',
  },
  3: {
    src: ECOSYNC_MEDIA.pitchSlide3,
    alt: 'Three-tier emergency communications architecture linking ground sensor and cellular tower to mid-altitude drone and orbital LEO satellite relay',
  },
  4: {
    src: ECOSYNC_MEDIA.pitchSlide4,
    alt: 'Sequential glowing cobalt and cyan API cost-control gates and network orchestration pathways',
  },
  5: {
    src: ECOSYNC_MEDIA.pitchSlide5,
    alt: 'Australian emergency operations console displaying multi-hazard tactical GIS terrain map, storm radar, and drone telemetry routes',
  },
  6: {
    src: ECOSYNC_MEDIA.pitchSlide6,
    alt: 'Emergency operations manager and telecom strategist reviewing regional dispatch ROI and cost analytics in a Melbourne office',
  },
  7: {
    src: ECOSYNC_MEDIA.pitchSlide7,
    alt: 'High-altitude view of southeastern Australia showing coastal fiber links and orbital satellite trajectories across Victoria, New South Wales, and Queensland',
  },
  8: {
    src: ECOSYNC_MEDIA.pitchSlide8,
    alt: 'Australian emergency response leaders and telecom engineers gathered beside a live command screen at the Melbourne Finale',
  },
};

function formatSlideNum(n: number): string {
  return String(n).padStart(2, '0');
}

function HighlightedBullet({ text }: { text: string }) {
  const colonIdx = text.indexOf(': ');
  const dashIdx = text.indexOf(' — ');
  const splitIdx =
    colonIdx !== -1 && colonIdx <= 44
      ? colonIdx
      : dashIdx !== -1 && dashIdx <= 44
        ? dashIdx
        : -1;

  if (splitIdx !== -1) {
    const isColon = splitIdx === colonIdx;
    const sepLen = isColon ? 2 : 3;
    const lead = text.slice(0, splitIdx).trim();
    const rest = text.slice(splitIdx + sepLen).trim();
    return (
      <span>
        <strong className="font-semibold text-white">{lead}:</strong>{' '}
        <span className="text-slate-300">{rest}</span>
      </span>
    );
  }

  return <span className="text-slate-200">{text}</span>;
}

interface PitchBriefViewProps {
  activeSlideIdx: number;
  onSlideChange: Dispatch<SetStateAction<number>>;
}

export function PitchBriefView({ activeSlideIdx, onSlideChange }: PitchBriefViewProps) {
  const [isSlideIndexVisible, setIsSlideIndexVisible] = useState(true);
  const slideCount = PITCH_SLIDE_DECK.length;
  const safeSlideIdx = Math.min(activeSlideIdx, slideCount - 1);
  const currentSlide = PITCH_SLIDE_DECK[safeSlideIdx];
  const slideImage = SLIDE_IMAGES[currentSlide.slideNumber] ?? SLIDE_IMAGES[1];

  const goPrev = () => onSlideChange((idx) => Math.max(0, idx - 1));
  const goNext = () => onSlideChange((idx) => Math.min(slideCount - 1, idx + 1));
  const isClosing = currentSlide.layout === 'closing';

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onSlideChange((idx) => Math.max(0, idx - 1));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onSlideChange((idx) => Math.min(slideCount - 1, idx + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSlideChange, slideCount]);

  return (
    <div className="pb-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {isSlideIndexVisible && (
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="flex items-center justify-between bg-slate-50 px-4 py-3 border-b border-slate-100">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                Slide index
              </span>
              <button
                type="button"
                aria-controls="pitch-slide-rail"
                aria-expanded={isSlideIndexVisible}
                aria-label="Hide slide index"
                title="Hide slide index"
                onClick={() => setIsSlideIndexVisible(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0064D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0064D2]"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                <span>Hide</span>
              </button>
            </div>
            <nav
              id="pitch-slide-rail"
              aria-label="Pitch deck slides"
              className="divide-y divide-slate-100"
              data-testid="pitch-slide-rail"
            >
              {PITCH_SLIDE_DECK.map((slide, idx) => {
                const isSelected = idx === safeSlideIdx;
                return (
                  <button
                    key={slide.slideNumber}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSlideChange(idx)}
                    className={`w-full text-left px-5 py-3 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0064D2] ${
                      isSelected ? 'bg-[#0064D2]/[0.07]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-mono text-slate-500 tabular-nums">
                      <span className="font-semibold text-[#0064D2]">
                        Slide {formatSlideNum(slide.slideNumber)}
                      </span>
                    </div>
                    <div className="text-base font-bold text-[#0B1528] mt-0.5 leading-snug">
                      {slide.title}
                    </div>
                    <div className="text-sm text-slate-500 mt-0.5 leading-snug">
                      {slide.navSummary}
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        <article
          className={`${
            isSlideIndexVisible ? 'lg:col-span-9' : 'lg:col-span-12'
          } relative bg-[#0B1528] text-white rounded-2xl overflow-hidden border border-slate-800 flex flex-col lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)] lg:min-h-[560px]`}
          aria-roledescription="slide"
          aria-label={`Slide ${safeSlideIdx + 1} of ${slideCount}: ${currentSlide.title}`}
        >
          {!isSlideIndexVisible && (
            <button
              type="button"
              aria-expanded={false}
              aria-label="Show slide index"
              title="Show slide index"
              onClick={() => setIsSlideIndexVisible(true)}
              className="absolute left-3 top-3 z-20 inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/30 bg-[#0B1528]/80 px-3 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-[#0B1528] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              <span>Show index</span>
            </button>
          )}
          <button
            type="button"
            aria-label="Previous slide"
            disabled={safeSlideIdx === 0}
            onClick={goPrev}
            className="absolute left-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55 disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-black/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            disabled={safeSlideIdx === slideCount - 1}
            onClick={goNext}
            className="absolute right-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/55 disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-black/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
          {/* Full-bleed background visual with content overlay. */}
          <img
            src={slideImage.src}
            alt={slideImage.alt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {isClosing ? (
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/95 via-[#0B1528]/55 to-[#0B1528]/15" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-[#0B1528]/90 via-50% to-[#0B1528]/20" />
          )}

          {isClosing ? (
            <div key={currentSlide.slideNumber} role="region" aria-label="Slide content" tabIndex={0} className="relative z-10 flex flex-col items-center text-center px-16 pt-48 pb-10 sm:px-20 lg:absolute lg:inset-x-0 lg:top-[49%] lg:bottom-0 lg:overflow-y-auto lg:pt-0 lg:pb-12 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#38BDF8]">
              <div className="text-sm sm:text-base font-mono uppercase tracking-[0.2em] text-sky-300/95">
                EcoSync-NTN · Telstra IoT Fest 2026
              </div>
              <h2
                className="mt-3 font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {currentSlide.title}
              </h2>
            </div>
          ) : (
            <div key={currentSlide.slideNumber} role="region" aria-label="Slide content" tabIndex={0} className="relative z-10 flex flex-col px-14 pt-48 pb-5 sm:px-16 sm:pt-56 lg:absolute lg:inset-x-0 lg:top-[49%] lg:bottom-0 lg:overflow-y-auto lg:pt-0 lg:pb-5 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#38BDF8]">
              <div className="space-y-3">
                <div>
                  <h2
                    className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight drop-shadow-sm"
                    style={{ textWrap: 'balance' }}
                  >
                    {currentSlide.title}
                  </h2>
                  <p className="mt-1 text-lg lg:text-xl text-slate-200 leading-snug">
                    {currentSlide.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {currentSlide.keyStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 backdrop-blur-sm"
                    >
                      <div className="font-display text-2xl lg:text-3xl font-bold text-[#38BDF8] tabular-nums leading-tight">
                        {stat.value}
                      </div>
                      <div className="text-sm lg:text-base font-mono text-slate-200 mt-0.5 leading-snug">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                <ul className="space-y-1.5" data-testid="slide-highlight-bullets">
                  {currentSlide.talkingPoints.map((point, idx) => (
                    <li
                      key={idx}
                      className="px-3.5 py-2 rounded-xl bg-slate-900/75 border border-white/10 backdrop-blur-sm text-base lg:text-lg leading-snug flex items-start gap-2.5"
                    >
                      <ChevronRight
                        className="mt-0.5 w-4 h-4 text-[#38BDF8] shrink-0"
                        aria-hidden="true"
                      />
                      <HighlightedBullet text={point} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
