import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useFlowPreview } from '../context/FlowPreviewContext';
import { getFlowMediaStatusLabel, type FlowSlotId } from '../data/flowMedia';
import { useReducedMotion } from '../engine/useReducedMotion';
import type { Locale } from '../types/site';

export type FlowMediaStageVariant =
  | 'hero-backdrop'
  | 'cinema-card'
  | 'dossier-plate'
  | 'ambient-strip';

export interface FlowMediaStageProps {
  slotId: FlowSlotId;
  variant: FlowMediaStageVariant;
  locale: Locale;
  active?: boolean;
  className?: string;
  aspectClassName?: string;
  objectPosition?: string;
  priority?: boolean;
  showControls?: boolean;
  ariaLabel?: string;
  children?: ReactNode;
}

function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getDefaultAspectClass(variant: FlowMediaStageVariant, slotAspect: '16/9' | '16/10'): string {
  switch (variant) {
    case 'hero-backdrop':
    case 'ambient-strip':
      return 'h-full w-full';
    case 'cinema-card':
      return 'aspect-video w-full';
    case 'dossier-plate':
      return slotAspect === '16/10' ? 'aspect-16/10 w-full' : 'aspect-video w-full';
  }
}

export function FlowMediaStage({
  slotId,
  variant,
  locale,
  active = true,
  className = '',
  aspectClassName,
  objectPosition,
  priority = false,
  showControls,
  ariaLabel,
  children,
}: FlowMediaStageProps) {
  const { resolveSlot } = useFlowPreview();
  const reducedMotion = useReducedMotion();
  const resolved = resolveSlot(slotId);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);
  const expandButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const revealTokenRef = useRef<number>(0);

  const dialogTitleId = useId();

  const [isNearViewport, setIsNearViewport] = useState<boolean>(priority);
  const [isIntersecting, setIsIntersecting] = useState<boolean>(priority);
  const [isDocumentVisible, setIsDocumentVisible] = useState<boolean>(() => {
    if (typeof document === 'undefined') {
      return true;
    }
    return document.visibilityState !== 'hidden';
  });
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [videoReady, setVideoReady] = useState<boolean>(false);
  const [videoErrored, setVideoErrored] = useState<boolean>(false);
  const [userPlayOverride, setUserPlayOverride] = useState<boolean | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [lightboxPlaying, setLightboxPlaying] = useState<boolean>(false);
  const [lightboxCurrentTime, setLightboxCurrentTime] = useState<number>(0);
  const [lightboxDuration, setLightboxDuration] = useState<number>(0);

  const effectiveShowControls =
    showControls ?? (variant === 'cinema-card' || variant === 'dossier-plate');
  const resolvedObjectPosition = objectPosition ?? resolved.slot.objectPosition;
  const resolvedAspectClass =
    aspectClassName ?? getDefaultAspectClass(variant, resolved.slot.aspectRatio);

  const isDecorative =
    (variant === 'hero-backdrop' || variant === 'ambient-strip') && !ariaLabel;

  /* Track viewport proximity (220px preload margin) & visibility (0.12 threshold) */
  useEffect(() => {
    if (priority) {
      setIsNearViewport(true);
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      setIsIntersecting(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target !== node) {
            continue;
          }
          if (entry.isIntersecting) {
            setIsNearViewport(true);
          }
          const visible = entry.isIntersecting && entry.intersectionRatio >= 0.12;
          setIsIntersecting(visible);
        }
      },
      {
        rootMargin: '220px 0px',
        threshold: [0, 0.12, 0.25],
      },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [priority]);

  /* Pause immediately when tab becomes hidden */
  useEffect(() => {
    if (typeof document === 'undefined') {
      return undefined;
    }
    const handleVisibility = () => {
      setIsDocumentVisible(document.visibilityState !== 'hidden');
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  /* Reset atomic video reveal state cleanly whenever mediaKey changes */
  useEffect(() => {
    revealTokenRef.current += 1;
    setVideoReady(false);
    setVideoErrored(false);
    setIsPlaying(false);
    setUserPlayOverride(null);
  }, [resolved.mediaKey]);

  const shouldMountVideo = resolved.hasVideo && !videoErrored && (priority || isNearViewport);

  const wantsAutoPlay = reducedMotion
    ? userPlayOverride === true
    : userPlayOverride !== false &&
      (resolved.slot.playbackMode !== 'hover-or-visible' || isIntersecting || isHovered);

  const shouldPlayInline =
    shouldMountVideo &&
    active &&
    isIntersecting &&
    isDocumentVisible &&
    !lightboxOpen &&
    wantsAutoPlay;

  /* Atomic zero-flash first-frame reveal + race-safe play/pause coordination */
  useEffect(() => {
    const video = videoRef.current;
    if (!shouldMountVideo || !video) {
      return undefined;
    }

    const token = revealTokenRef.current;
    let frameHandle: number | null = null;

    const markFrameReady = () => {
      if (revealTokenRef.current !== token) {
        return;
      }
      setVideoReady(true);
    };

    const scheduleFirstFrameReveal = () => {
      if (typeof video.requestVideoFrameCallback === 'function') {
        frameHandle = video.requestVideoFrameCallback(() => {
          frameHandle = null;
          markFrameReady();
        });
      } else if (video.readyState >= 2) {
        markFrameReady();
      }
    };

    const handlePlaying = () => {
      if (revealTokenRef.current !== token) {
        return;
      }
      setIsPlaying(true);
      scheduleFirstFrameReveal();
    };

    const handleLoadedData = () => {
      if (revealTokenRef.current !== token) {
        return;
      }
      if (!reducedMotion && typeof video.requestVideoFrameCallback !== 'function') {
        if (video.readyState >= 2 && shouldPlayInline) {
          markFrameReady();
        }
      }
    };

    const handlePause = () => {
      if (revealTokenRef.current === token) {
        setIsPlaying(false);
      }
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('pause', handlePause);

    if (shouldPlayInline) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (revealTokenRef.current === token) {
            setIsPlaying(false);
          }
        });
      }
    } else {
      if (!video.paused) {
        video.pause();
      }
      setIsPlaying(false);
    }

    return () => {
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('pause', handlePause);
      if (frameHandle !== null && typeof video.cancelVideoFrameCallback === 'function') {
        video.cancelVideoFrameCallback(frameHandle);
      }
    };
  }, [reducedMotion, resolved.mediaKey, shouldMountVideo, shouldPlayInline]);

  /* Sync mute flag to inline and lightbox videos */
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
    if (lightboxVideoRef.current) {
      lightboxVideoRef.current.muted = isMuted;
    }
  }, [isMuted, lightboxOpen, shouldMountVideo]);

  const handleTogglePlay = useCallback(() => {
    setUserPlayOverride((prev) => {
      if (prev === null) {
        return reducedMotion ? true : !isPlaying;
      }
      return !prev;
    });
  }, [isPlaying, reducedMotion]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleOpenLightbox = useCallback(() => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    setLightboxCurrentTime(0);
    setLightboxDuration(0);
    setLightboxOpen(true);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxOpen(false);
    setLightboxPlaying(false);
    window.requestAnimationFrame(() => {
      const target = previousFocusRef.current ?? expandButtonRef.current;
      target?.focus();
    });
  }, []);

  /* Lightbox keyboard ESC, body scroll lock, focus entry, and video playback sync */
  useEffect(() => {
    if (!lightboxOpen || typeof document === 'undefined') {
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleCloseLightbox();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    const lbVideo = lightboxVideoRef.current;
    if (lbVideo && resolved.hasVideo && !reducedMotion) {
      lbVideo.muted = isMuted;
      const startPromise = lbVideo.play();
      if (startPromise && typeof startPromise.catch === 'function') {
        startPromise.catch(() => {
          setLightboxPlaying(false);
        });
      }
    }

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleCloseLightbox, isMuted, lightboxOpen, reducedMotion, resolved.hasVideo]);

  const handleLightboxTogglePlay = useCallback(() => {
    const lbVideo = lightboxVideoRef.current;
    if (!lbVideo) {
      return;
    }
    if (lbVideo.paused) {
      const p = lbVideo.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } else {
      lbVideo.pause();
    }
  }, []);

  const handleLightboxScrub = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);
    const lbVideo = lightboxVideoRef.current;
    if (lbVideo && Number.isFinite(nextTime)) {
      lbVideo.currentTime = nextTime;
      setLightboxCurrentTime(nextTime);
    }
  }, []);

  const showAmbientSheen = !reducedMotion && (!resolved.hasVideo || !videoReady);
  const frameRadiusClass =
    variant === 'hero-backdrop' || variant === 'ambient-strip' ? '' : 'rounded-xl';

  const statusText = getFlowMediaStatusLabel(resolved.sourceKind, locale);

  return (
    <>
      <div
        ref={containerRef}
        data-flow-slot={slotId}
        data-flow-variant={variant}
        data-flow-source={resolved.sourceKind}
        aria-hidden={isDecorative ? 'true' : undefined}
        aria-label={!isDecorative ? ariaLabel ?? resolved.slot.title[locale] : undefined}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative overflow-hidden ${frameRadiusClass} ${resolvedAspectClass} ${
          showAmbientSheen ? 'flow-sheen' : ''
        } ${className}`.trim()}
        style={{
          backgroundColor: 'var(--bg-vacuum)',
        }}
      >
        {/* Base Layer: High-luminance studio still or Flow still override at opacity: 1 (always eager to prevent rapid-scroll black stalls) */}
        <img
          src={resolved.posterUrl}
          alt={isDecorative ? '' : ariaLabel ?? resolved.slot.title[locale]}
          loading="eager"
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="block h-full w-full select-none object-cover"
          style={{
            objectPosition: resolvedObjectPosition,
            opacity: 1,
          }}
        />

        {/* Atomic Video Layer: mounted only when verified Flow or local audition video exists */}
        {shouldMountVideo && (
          <video
            key={resolved.mediaKey}
            ref={videoRef}
            muted={isMuted}
            playsInline
            loop
            preload={priority ? 'auto' : 'metadata'}
            poster={resolved.posterUrl}
            aria-hidden="true"
            onError={() => {
              setVideoErrored(true);
              setVideoReady(false);
            }}
            className="pointer-events-none absolute inset-0 z-[1] h-full w-full select-none object-cover"
            style={{
              objectPosition: resolvedObjectPosition,
              opacity: videoReady ? 1 : 0,
              transitionProperty: 'opacity',
              transitionDuration: '280ms',
              transitionTimingFunction: 'var(--ease-out-quart)',
            }}
          >
            {resolved.auditionVideoUrl ? (
              <source src={resolved.auditionVideoUrl} type={resolved.auditionVideoMime} />
            ) : (
              <>
                {resolved.videoWebmUrl && (
                  <source src={resolved.videoWebmUrl} type="video/webm" />
                )}
                {resolved.videoMp4Url && (
                  <source src={resolved.videoMp4Url} type="video/mp4" />
                )}
              </>
            )}
          </video>
        )}

        {/* Subtle bottom-edge-only vignette (<=22% height, gentle opacity) + hairline rim preserving full artwork luminance */}
        {(variant === 'cinema-card' || variant === 'dossier-plate') && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[22%]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(4, 7, 13, 0) 0%, rgba(4, 7, 13, 0.24) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit]"
              style={{
                boxShadow: 'inset 0 0 0 1px rgba(242, 246, 252, 0.1)',
              }}
            />
          </>
        )}

        {/* Optional parent-supplied overlay content */}
        {children}

        {/* Restrained Cryo-Glass Cinema Controls (>= 44px hit targets) */}
        {effectiveShowControls && (
          <div
            className="cryo-glass absolute right-3 bottom-3 z-20 flex items-center gap-1 rounded-full p-1"
            style={{
              position: 'absolute',
              borderRadius: '9999px',
            }}
          >
            {resolved.hasVideo && !videoErrored && (
              <>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-pressed={isPlaying}
                  aria-label={
                    isPlaying
                      ? locale === 'zh'
                        ? '暂停影院动态播放'
                        : 'Pause cinema loop'
                      : locale === 'zh'
                        ? '播放影院动态视频'
                        : 'Play cinema loop'
                  }
                  className="interactive-transition inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full"
                  style={{
                    color: isPlaying ? 'var(--accent-cyan)' : 'var(--text-primary)',
                    backgroundColor: isPlaying
                      ? 'rgba(56, 232, 255, 0.14)'
                      : 'transparent',
                  }}
                >
                  {isPlaying ? (
                    <Pause size={17} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Play size={17} strokeWidth={2} aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-pressed={!isMuted}
                  aria-label={
                    isMuted
                      ? locale === 'zh'
                        ? '开启音频'
                        : 'Unmute audio'
                      : locale === 'zh'
                        ? '静音'
                        : 'Mute audio'
                  }
                  className="interactive-transition inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full"
                  style={{
                    color: !isMuted ? 'var(--accent-gold)' : 'var(--text-primary)',
                    backgroundColor: !isMuted
                      ? 'rgba(244, 201, 122, 0.14)'
                      : 'transparent',
                  }}
                >
                  {isMuted ? (
                    <VolumeX size={17} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Volume2 size={17} strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
              </>
            )}

            <button
              ref={expandButtonRef}
              type="button"
              onClick={handleOpenLightbox}
              aria-label={
                locale === 'zh'
                  ? `全屏影院检视：${resolved.slot.title.zh}`
                  : `Expand cinema view: ${resolved.slot.title.en}`
              }
              className="interactive-transition inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full hover:bg-[rgba(56,232,255,0.14)]"
              style={{
                color: 'var(--text-primary)',
              }}
            >
              <Maximize2 size={17} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Accessible Full-Viewport Cinema Expand Lightbox */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8"
            style={{
              backgroundColor: 'rgba(4, 7, 13, 0.9)',
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseLightbox();
              }
            }}
          >
            <div
              className="cryo-glass relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl"
              style={{
                borderRadius: '18px',
                backgroundColor: 'rgba(9, 17, 30, 0.94)',
              }}
            >
              {/* Header bar */}
              <div
                className="flex items-center justify-between gap-4 border-b px-5 py-3.5"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="min-w-0">
                  <h3 id={dialogTitleId} className="type-subhead truncate">
                    {resolved.slot.title[locale]}
                  </h3>
                  <p
                    className="type-sm truncate tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {resolved.slot.placement[locale]} · {statusText}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleCloseLightbox}
                  aria-label={locale === 'zh' ? '关闭影院检视' : 'Close cinema view'}
                  className="interactive-transition inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: 'rgba(15, 27, 46, 0.78)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <X size={20} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {/* Cinema Viewport */}
              <div
                className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-3 sm:p-5"
                style={{ backgroundColor: 'var(--bg-vacuum)' }}
              >
                {resolved.hasVideo && !videoErrored ? (
                  <video
                    key={`lb-${resolved.mediaKey}`}
                    ref={lightboxVideoRef}
                    muted={isMuted}
                    playsInline
                    loop
                    poster={resolved.posterUrl}
                    onPlay={() => setLightboxPlaying(true)}
                    onPause={() => setLightboxPlaying(false)}
                    onLoadedMetadata={(event) => {
                      setLightboxDuration(event.currentTarget.duration || 0);
                    }}
                    onTimeUpdate={(event) => {
                      setLightboxCurrentTime(event.currentTarget.currentTime || 0);
                    }}
                    className="max-h-[68dvh] w-full rounded-xl object-contain"
                  >
                    {resolved.auditionVideoUrl ? (
                      <source
                        src={resolved.auditionVideoUrl}
                        type={resolved.auditionVideoMime}
                      />
                    ) : (
                      <>
                        {resolved.videoWebmUrl && (
                          <source src={resolved.videoWebmUrl} type="video/webm" />
                        )}
                        {resolved.videoMp4Url && (
                          <source src={resolved.videoMp4Url} type="video/mp4" />
                        )}
                      </>
                    )}
                  </video>
                ) : (
                  <img
                    src={resolved.posterUrl}
                    alt={resolved.slot.title[locale]}
                    loading="eager"
                    decoding="async"
                    className="max-h-[72dvh] w-full rounded-xl object-contain"
                  />
                )}
              </div>

              {/* Footer Controls / Scrubber or Studio Caption */}
              <div
                className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'rgba(4, 7, 13, 0.88)',
                }}
              >
                {resolved.hasVideo && !videoErrored ? (
                  <div className="flex w-full flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleLightboxTogglePlay}
                      aria-label={
                        lightboxPlaying
                          ? locale === 'zh'
                            ? '暂停视频'
                            : 'Pause video'
                          : locale === 'zh'
                            ? '播放视频'
                            : 'Play video'
                      }
                      className="interactive-transition inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: 'rgba(56, 232, 255, 0.12)',
                        borderColor: 'var(--border-coherent)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {lightboxPlaying ? (
                        <Pause size={18} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Play size={18} strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={
                        isMuted
                          ? locale === 'zh'
                            ? '开启音频'
                            : 'Unmute audio'
                          : locale === 'zh'
                            ? '静音'
                            : 'Mute audio'
                      }
                      className="interactive-transition inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: 'rgba(15, 27, 46, 0.72)',
                        borderColor: 'var(--border-hairline)',
                        color: !isMuted ? 'var(--accent-gold)' : 'var(--text-primary)',
                      }}
                    >
                      {isMuted ? (
                        <VolumeX size={18} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Volume2 size={18} strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>

                    <div className="flex min-w-[180px] flex-1 items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={lightboxDuration > 0 ? lightboxDuration : 1}
                        step={0.05}
                        value={Math.min(lightboxCurrentTime, lightboxDuration || 1)}
                        onChange={handleLightboxScrub}
                        aria-label={locale === 'zh' ? '拖动播放进度' : 'Seek video timeline'}
                        className="cryo-range"
                      />
                      <span
                        className="type-sm shrink-0 tabular-nums"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {formatTimecode(lightboxCurrentTime)} /{' '}
                        {formatTimecode(lightboxDuration)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="type-sm" style={{ color: 'var(--text-muted)' }}>
                    {resolved.slot.caption[locale]}
                  </p>
                )}

                <span
                  className="type-sm shrink-0 tabular-nums"
                  style={{ color: 'var(--accent-gold)' }}
                >
                  {resolved.slot.aspectRatio} · {resolved.slot.safeZone[locale]}
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default FlowMediaStage;
