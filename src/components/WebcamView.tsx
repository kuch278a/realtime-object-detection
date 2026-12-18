import { useRef, useEffect, useCallback, useContext } from 'react'
import type { Detection } from '@mediapipe/tasks-vision'
import { useWebcam } from '../hooks/useWebcam'
import { DetectorContext } from '../context/DetectorContext'

interface WebcamViewProps {
  onDetections: (detections: Detection[]) => void
}

function labelColor(label: string): string {
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 80%, 55%)`
}

export function WebcamView({ onDetections }: WebcamViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const lastVideoTimeRef = useRef<number>(-1)

  const { detector } = useContext(DetectorContext)
  const { isStreaming, error, cameras, startWebcam, switchCamera } = useWebcam(videoRef)

  // Sync canvas size with video element rendered size
  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    function syncSize() {
      if (!video || !canvas) return
      canvas.width = video.videoWidth || video.clientWidth
      canvas.height = video.videoHeight || video.clientHeight
    }

    video.addEventListener('loadeddata', syncSize)
    const ro = new ResizeObserver(syncSize)
    ro.observe(video)

    return () => {
      video.removeEventListener('loadeddata', syncSize)
      ro.disconnect()
    }
  }, [])

  const drawDetections = useCallback((detections: Detection[], canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (const det of detections) {
      const box = det.boundingBox
      if (!box) continue

      const category = det.categories[0]
      if (!category) continue

      const label = category.categoryName
      const score = category.score
      const color = labelColor(label)

      const x = box.originX
      const y = box.originY
      const w = box.width
      const h = box.height

      // Draw bounding box
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, w, h)

      // Draw label background
      const text = `${label} ${Math.round(score * 100)}%`
      ctx.font = '14px sans-serif'
      const textWidth = ctx.measureText(text).width
      const padding = 4
      const labelY = y > 20 ? y - 20 : y + h + 20

      ctx.fillStyle = color
      ctx.fillRect(x - 1, labelY - 16, textWidth + padding * 2, 20)

      // Draw label text
      ctx.fillStyle = '#000'
      ctx.fillText(text, x + padding - 1, labelY - 2)
    }
  }, [])

  // rAF detection loop
  useEffect(() => {
    if (!isStreaming || !detector) return

    function loop() {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) {
        rafRef.current = requestAnimationFrame(loop)
        return
      }

      if (video.currentTime !== lastVideoTimeRef.current && video.readyState >= 2) {
        lastVideoTimeRef.current = video.currentTime
        const result = detector!.detectForVideo(video, performance.now())
        const detections = result.detections ?? []
        onDetections(detections)
        drawDetections(detections, canvas)
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [isStreaming, detector, onDetections, drawDetections])

  // Auto-start webcam when component mounts
  useEffect(() => {
    startWebcam()
  }, [startWebcam])

  return (
    <div className="webcam-container">
      {error && (
        <div className="webcam-error">
          <p>{error}</p>
          <button onClick={() => startWebcam()}>Retry</button>
        </div>
      )}
      <div className="webcam-stack">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="webcam-video"
        />
        <canvas
          ref={canvasRef}
          className="webcam-canvas"
        />
        {isStreaming && cameras.length > 1 && (
          <button 
            className="camera-switch-btn"
            onClick={switchCamera}
            title="Switch camera"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 10l5 5-5 5" />
              <path d="M22 15H9a5 5 0 1 1 0-10h8" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
