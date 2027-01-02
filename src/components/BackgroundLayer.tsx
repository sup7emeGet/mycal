import { useEffect, useRef } from 'react'

export interface ActiveBackground {
  kind: 'video' | 'image'
  src: string
}

interface BackgroundLayerProps {
  background: ActiveBackground | null
  scrimOpacity: number
  onMediaError?: () => void
}

export function BackgroundLayer({
  background,
  scrimOpacity,
  onMediaError,
}: BackgroundLayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    if (background?.kind !== 'video') return
    const el = videoRef.current
    if (!el) return
    el.muted = true
    el.defaultMuted = true
    const playPromise = el.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay may still be blocked until interaction in rare webviews
      })
    }
  }, [background?.kind, background?.src])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#131314]"
    >
      {background?.kind === 'video' && (
        <video
          ref={videoRef}
          key={background.src}
          src={background.src}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          preload="auto"
          onError={onMediaError}
          className="h-full w-full object-cover"
        />
      )}

      {background?.kind === 'image' && (
        <img
          key={background.src}
          src={background.src}
          alt=""
          onError={onMediaError}
          className="h-full w-full object-cover"
        />
      )}

      {background && (
        <div
          className="absolute inset-0 bg-black transition-opacity duration-200"
          style={{ opacity: Math.min(0.8, Math.max(0.2, scrimOpacity / 100)) }}
        />
      )}
    </div>
  )
}
