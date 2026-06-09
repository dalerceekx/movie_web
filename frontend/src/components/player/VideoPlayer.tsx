import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatTime } from '@/utils/format'

interface VideoPlayerProps {
  src: string
  poster?: string
  autoPlay?: boolean
  onProgress?: (currentTime: number, duration: number) => void
  onEnded?: () => void
  className?: string
}

export function VideoPlayer({
  src,
  poster,
  autoPlay = false,
  onProgress,
  onEnded,
  className,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const hideTimer = useRef<number | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const isHls = src.endsWith('.m3u8')

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90,
      })
      hlsRef.current = hls
      hls.loadSource(src)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false)
        if (autoPlay) {
          video.play().catch(() => {})
        }
      })
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setError('Video yuklanmadi')
          setIsLoading(false)
        }
      })
      return () => {
        hls.destroy()
        hlsRef.current = null
      }
    } else {
      video.src = src
      const onLoaded = () => {
        setIsLoading(false)
        if (autoPlay) video.play().catch(() => {})
      }
      video.addEventListener('loadedmetadata', onLoaded)
      return () => video.removeEventListener('loadedmetadata', onLoaded)
    }
  }, [src, autoPlay])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play()
    } else {
      video.pause()
    }
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setIsMuted(video.muted)
  }

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value)
    const video = videoRef.current
    if (video) {
      video.volume = v
      video.muted = v === 0
    }
    setVolume(v)
    setIsMuted(v === 0)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = Number(e.target.value)
    if (videoRef.current) videoRef.current.currentTime = t
    setCurrentTime(t)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const handleMouseMove = () => {
    setShowControls(true)
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      if (isPlaying) setShowControls(false)
    }, 3000)
  }

  useEffect(() => {
    if (!isPlaying && hideTimer.current) {
      clearTimeout(hideTimer.current)
    }
  }, [isPlaying])

  if (error) {
    return (
      <div className={cn('aspect-video bg-dark-900 flex items-center justify-center', className)}>
        <div className="text-center">
          <p className="text-red-400 mb-2">{error}</p>
          <p className="text-sm text-dark-500">Video manbasi mavjud emas</p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative bg-black group select-none', className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        poster={poster}
        className="w-full aspect-video"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => {
          const t = (e.target as HTMLVideoElement).currentTime
          setCurrentTime(t)
          if (onProgress && duration > 0) onProgress(t, duration)
        }}
        onLoadedMetadata={(e) => setDuration((e.target as HTMLVideoElement).duration)}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onEnded={() => {
          setIsPlaying(false)
          onEnded?.()
        }}
        onClick={togglePlay}
        playsInline
      />

      {/* Loading */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none">
          <Loader2 className="w-12 h-12 text-white animate-spin" />
        </div>
      )}

      {/* Center play button */}
      {!isPlaying && !isLoading && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center group/play"
        >
          <div className="w-20 h-20 rounded-full bg-brand-600/90 flex items-center justify-center group-hover/play:scale-110 transition-transform shadow-2xl">
            <Play className="w-9 h-9 text-white fill-white ml-1" />
          </div>
        </button>
      )}

      {/* Controls */}
      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transition-opacity duration-300',
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        )}
      >
        {/* Progress bar */}
        <div className="mb-3">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-dark-700 rounded-full appearance-none cursor-pointer accent-brand-500"
            style={{
              background: `linear-gradient(to right, #dc2626 0%, #dc2626 ${
                duration ? (currentTime / duration) * 100 : 0
              }%, #3f3f46 ${duration ? (currentTime / duration) * 100 : 0}%, #3f3f46 100%)`,
            }}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={togglePlay}
            className="p-2 hover:bg-white/10 rounded-full transition"
            aria-label={isPlaying ? 'Pauza' : "O'ynatish"}
          >
            {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white fill-white" />}
          </button>

          <div className="flex items-center gap-2 group/vol">
            <button
              onClick={toggleMute}
              className="p-2 hover:bg-white/10 rounded-full transition"
              aria-label={isMuted ? 'Ovozni yoqish' : 'Ovozni o\'chirish'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5 text-white" />
              ) : (
                <Volume2 className="w-5 h-5 text-white" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={handleVolume}
              className="w-0 group-hover/vol:w-20 transition-all h-1.5 accent-brand-500"
            />
          </div>

          <div className="text-sm text-white font-medium tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>

          <div className="ml-auto">
            <button
              onClick={toggleFullscreen}
              className="p-2 hover:bg-white/10 rounded-full transition"
              aria-label="To'liq ekran"
            >
              {isFullscreen ? (
                <Minimize className="w-5 h-5 text-white" />
              ) : (
                <Maximize className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
