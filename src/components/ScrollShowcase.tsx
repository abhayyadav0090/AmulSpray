import { useCallback, useEffect, useRef, useState } from 'react';
import { STORY_CHAPTERS } from '../data/catalog';
import {
  FRAME_MANIFEST,
  FRAME_TOTAL,
  buildProgressiveLoadOrder,
  clampFrameIndex,
  computeScrollProgress,
  findNearestLoadedFrame,
  getActiveChapterIndex,
  getFrameUrl,
  progressToFrameIndex,
} from '../utils/amulspray';

interface ScrollShowcaseProps {
  onSkipToShop: () => void;
}

const PRELOAD_CONCURRENCY = 6;
const LERP_FACTOR = 0.14;

export function ScrollShowcase({ onSkipToShop }: ScrollShowcaseProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(FRAME_TOTAL).fill(null)
  );
  const loadedFlagsRef = useRef<boolean[]>(new Array(FRAME_TOTAL).fill(false));
  const currentIdxRef = useRef<number>(0);
  const targetIdxRef = useRef<number>(0);
  const lastDrawnIdxRef = useRef<number>(-1);
  const rafRef = useRef<number | null>(null);
  const prefersReducedRef = useRef<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const [displayIndex, setDisplayIndex] = useState<number>(0);
  const [loadedPct, setLoadedPct] = useState<number>(0);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);

  const activeFrameNumber = FRAME_MANIFEST[displayIndex] ?? 1;
  const activeChapterIdx = getActiveChapterIndex(activeFrameNumber, STORY_CHAPTERS);

  const drawFrameIndex = useCallback((requestedIdx: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const resolvedIdx = findNearestLoadedFrame(
      requestedIdx,
      loadedFlagsRef.current
    );
    if (resolvedIdx < 0) return;
    if (!force && resolvedIdx === lastDrawnIdxRef.current) return;

    const img = imagesRef.current[resolvedIdx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale = Math.max(cw / iw, ch / ih) * 1.09;
    const dw = iw * scale;
    const dh = ih * scale;
    const maxShiftX = dw - cw;
    // Shift image slightly right on wide screens without exposing the left edge,
    // leaving plenty of right-side crop to hide the bottom-right corner mark.
    const dx =
      cw > 900
        ? Math.min(0, -maxShiftX * 0.25)
        : Math.max(-maxShiftX, -maxShiftX * 0.45);
    const dy = Math.max(ch - dh, Math.min(0, (ch - dh) * 0.12));

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#f5a5b9';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    lastDrawnIdxRef.current = resolvedIdx;
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.max(1, Math.round(rect.width * dpr));
    const nextH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
      drawFrameIndex(Math.round(currentIdxRef.current), true);
    }
  }, [drawFrameIndex]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startRaf = useCallback(() => {
    if (rafRef.current !== null) return;

    const step = () => {
      const diff = targetIdxRef.current - currentIdxRef.current;
      if (prefersReducedRef.current || Math.abs(diff) <= 0.08) {
        currentIdxRef.current = targetIdxRef.current;
        const settledIdx = clampFrameIndex(currentIdxRef.current);
        drawFrameIndex(settledIdx);
        setDisplayIndex((prev) => (prev === settledIdx ? prev : settledIdx));
        rafRef.current = null;
        return;
      }

      currentIdxRef.current += diff * LERP_FACTOR;
      const nextIdx = clampFrameIndex(currentIdxRef.current);
      drawFrameIndex(nextIdx);
      setDisplayIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [drawFrameIndex]);

  // Progressive keyframe-first frame preloader (zero blocking preloader, zero 404s)
  useEffect(() => {
    prefersReducedRef.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let cancelled = false;
    let completed = 0;
    let queuePos = 0;
    const loadOrder = buildProgressiveLoadOrder(FRAME_TOTAL);
    const images = imagesRef.current;
    const loadedFlags = loadedFlagsRef.current;

    const updateProgress = () => {
      const pct = Math.round((completed / FRAME_TOTAL) * 100);
      if (completed % 8 === 0 || completed === FRAME_TOTAL || completed === 1) {
        setLoadedPct(pct);
      }
    };

    const loadNext = () => {
      if (cancelled || queuePos >= loadOrder.length) return;
      const idx = loadOrder[queuePos];
      queuePos += 1;

      const img = new Image();
      img.decoding = 'async';
      images[idx] = img;

      const finish = (ok: boolean) => {
        if (cancelled) return;
        completed += 1;
        if (ok && img.naturalWidth > 0) {
          loadedFlags[idx] = true;
          const desired = clampFrameIndex(currentIdxRef.current);
          // Re-draw immediately when a closer frame arrives or on very first frame.
          if (
            lastDrawnIdxRef.current < 0 ||
            Math.abs(idx - desired) < Math.abs(lastDrawnIdxRef.current - desired)
          ) {
            drawFrameIndex(desired, true);
          }
        }
        updateProgress();
        loadNext();
      };

      img.onload = () => finish(true);
      img.onerror = () => finish(false);
      img.src = getFrameUrl(FRAME_MANIFEST[idx]);
    };

    resizeCanvas();
    for (let i = 0; i < PRELOAD_CONCURRENCY; i += 1) {
      loadNext();
    }

    window.addEventListener('resize', resizeCanvas);
    return () => {
      cancelled = true;
      stopRaf();
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [drawFrameIndex, resizeCanvas, stopRaf]);

  // Scroll-linked frame mapping using viewport-relative rect (no offsetTop bugs)
  useEffect(() => {
    const syncScroll = () => {
      const pageMax =
        document.documentElement.scrollHeight - window.innerHeight;
      if (progressBarRef.current) {
        const pct = pageMax > 0 ? Math.min(100, (window.scrollY / pageMax) * 100) : 0;
        progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
      }

      if (isScrubbing) return;
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const progress = computeScrollProgress(
        rect.top,
        rect.height,
        window.innerHeight
      );
      targetIdxRef.current = progressToFrameIndex(progress, FRAME_TOTAL);
      startRaf();
    };

    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [isScrubbing, startRaf]);

  // Clean up Web Audio context on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        gainNodeRef.current = null;
      }
    };
  }, []);

  const jumpToFrameNumber = (frameNum: number) => {
    const foundIdx = FRAME_MANIFEST.findIndex((n) => n >= frameNum);
    const idx = clampFrameIndex(foundIdx >= 0 ? foundIdx : FRAME_TOTAL - 1);
    const wrapper = wrapperRef.current;
    if (wrapper) {
      const maxScroll = wrapper.offsetHeight - window.innerHeight;
      const ratio = FRAME_TOTAL > 1 ? idx / (FRAME_TOTAL - 1) : 0;
      const targetY = wrapper.offsetTop + maxScroll * ratio;
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedRef.current ? 'auto' : 'smooth',
      });
    }
    targetIdxRef.current = idx;
    startRaf();
  };

  const handleScrubberChange = (rawIndex: number) => {
    const idx = clampFrameIndex(rawIndex);
    targetIdxRef.current = idx;
    currentIdxRef.current = idx;
    drawFrameIndex(idx);
    setDisplayIndex(idx);

    const wrapper = wrapperRef.current;
    if (wrapper) {
      const maxScroll = wrapper.offsetHeight - window.innerHeight;
      const ratio = FRAME_TOTAL > 1 ? idx / (FRAME_TOTAL - 1) : 0;
      window.scrollTo({ top: wrapper.offsetTop + maxScroll * ratio, behavior: 'auto' });
    }
  };

  const toggleSound = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        o1.type = 'triangle';
        o1.frequency.value = 110;
        o2.type = 'sine';
        o2.frequency.value = 164.81;
        filter.type = 'lowpass';
        filter.frequency.value = 340;
        filter.Q.value = 3;
        gain.gain.value = 0;
        o1.connect(filter);
        o2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        o1.start();
        o2.start();
        audioCtxRef.current = ctx;
        gainNodeRef.current = gain;
      }

      const ctx = audioCtxRef.current;
      const gain = gainNodeRef.current;
      if (!ctx || !gain) return;

      if (soundOn) {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
        setSoundOn(false);
      } else {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        gain.gain.setTargetAtTime(0.08, ctx.currentTime, 0.4);
        setSoundOn(true);
      }
    } catch {
      setSoundOn(false);
    }
  };

  const currentChapter = STORY_CHAPTERS[activeChapterIdx] ?? STORY_CHAPTERS[0];

  return (
    <>
      <div
        ref={progressBarRef}
        className="scroll-progress-bar"
        aria-hidden="true"
      />

      <section
        ref={wrapperRef}
        id="story"
        className="showcase-track"
        aria-label="Amulspray Rose visual story"
      >
        <div className="showcase-sticky">
          <div className="ambient-petals" aria-hidden="true">
            <span className="ambient-petal p1" />
            <span className="ambient-petal p2" />
            <span className="ambient-petal p3" />
            <span className="ambient-petal p4" />
            <span className="ambient-petal p5" />
            <span className="ambient-petal p6" />
          </div>

          <canvas
            ref={canvasRef}
            className="showcase-canvas"
            data-testid="showcase-canvas"
            data-frame={activeFrameNumber}
            data-loaded-pct={loadedPct}
          />
          <div className="showcase-scrim" aria-hidden="true" />

          {/* Active Story Chapter Overlay */}
          <div
            className={`chapter-stage align-${currentChapter.align}`}
            aria-live="polite"
            data-cursor-parallax="-20"
          >
            <div className="chapter-card" key={currentChapter.id}>
              <p className="chapter-kicker">
                {currentChapter.label}
                <span aria-hidden="true"> · </span>
                {currentChapter.eyebrow}
              </p>
              {activeChapterIdx === 0 ? (
                <h1 className="chapter-title">
                  {currentChapter.titlePrefix}{' '}
                  <em>{currentChapter.titleAccent}</em>
                </h1>
              ) : (
                <h2 className="chapter-title">
                  {currentChapter.titlePrefix}{' '}
                  <em>{currentChapter.titleAccent}</em>
                </h2>
              )}
              <p className="chapter-body">{currentChapter.body}</p>

              <div className="chapter-actions">
                {activeChapterIdx === STORY_CHAPTERS.length - 1 ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={onSkipToShop}
                  >
                    Shop Rose Packs
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary-light"
                    onClick={() =>
                      jumpToFrameNumber(
                        STORY_CHAPTERS[
                          Math.min(STORY_CHAPTERS.length - 1, activeChapterIdx + 1)
                        ].jumpFrame
                      )
                    }
                  >
                    Next Chapter
                  </button>
                )}
                <button
                  type="button"
                  className="btn-text-light"
                  onClick={onSkipToShop}
                >
                  Skip to Shop
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Control Dock */}
          <div className="showcase-dock" aria-label="Story controls">
            <div className="dock-chapters" role="tablist" aria-label="Story chapters">
              {STORY_CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeChapterIdx}
                  className={`dock-chapter-btn ${
                    idx === activeChapterIdx ? 'is-active' : ''
                  }`}
                  onClick={() => jumpToFrameNumber(chap.jumpFrame)}
                >
                  {chap.label}
                </button>
              ))}
            </div>

            <div className="dock-scrubber-group">
              <label htmlFor="frame-scrubber" className="sr-only">
                Scrub product animation frame
              </label>
              <input
                id="frame-scrubber"
                type="range"
                min={0}
                max={FRAME_TOTAL - 1}
                value={displayIndex}
                onPointerDown={() => setIsScrubbing(true)}
                onPointerUp={() => setIsScrubbing(false)}
                onPointerCancel={() => setIsScrubbing(false)}
                onChange={(e) => handleScrubberChange(Number(e.target.value))}
                className="dock-scrubber"
              />
              <span className="dock-counter" data-testid="frame-counter">
                {String(displayIndex + 1).padStart(3, '0')} / {FRAME_TOTAL}
              </span>
              <button
                type="button"
                className={`dock-sound-btn ${soundOn ? 'is-on' : ''}`}
                onClick={toggleSound}
                aria-label={soundOn ? 'Mute ambient tone' : 'Play ambient tone'}
                aria-pressed={soundOn}
              >
                {soundOn ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
