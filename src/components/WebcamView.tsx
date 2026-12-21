import { useRef, useEffect, useCallback, useContext, useState } from 'react'
import type { Detection } from '@mediapipe/tasks-vision'
import { useWebcam } from '../hooks/useWebcam'
import { DetectorContext } from '../context/DetectorContext'
import type { UseRoboflowDetectorResult, RoboflowDetection } from '../hooks/useRoboflowDetector'

interface WebcamViewProps {
  onDetections: (detections: Detection[]) => void
  roboflowDetector?: UseRoboflowDetectorResult
}

function labelColor(label: string): string {
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 80%, 55%)`
}

export function WebcamView({ onDetections, roboflowDetector }: WebcamViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const lastVideoTimeRef = useRef<number>(-1)
  const lastRoboflowCallRef = useRef<number>(0)
  const [currentDetections, setCurrentDetections] = useState<Detection[]>([])
  const [isCapturing, setIsCapturing] = useState(false)

  const { detector } = useContext(DetectorContext)
  const { isStreaming, error, cameras, startWebcam, switchCamera } = useWebcam(videoRef)

  // Convert Roboflow detection to MediaPipe Detection format
  const convertRoboflowToMediaPipe = useCallback((rfDets: RoboflowDetection[], canvas: HTMLCanvasElement): Detection[] => {
    return rfDets.map(rf => ({
      categories: [{
        categoryName: rf.class,
        score: rf.confidence,
        index: 0,
        displayName: rf.class
      }],
      boundingBox: {
        originX: rf.x - rf.width / 2,
        originY: rf.y - rf.height / 2,
        width: rf.width,
        height: rf.height,
        angle: 0
      }
    } as Detection))
  }, [])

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

  // rAF detection loop - supports both local and Roboflow API
  useEffect(() => {
    if (!isStreaming) return
    if (!detector && !roboflowDetector) return

    async function loop() {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) {
        rafRef.current = requestAnimationFrame(loop)
        return
      }

      if (video.currentTime !== lastVideoTimeRef.current && video.readyState >= 2) {
        lastVideoTimeRef.current = video.currentTime

        let detections: Detection[] = []

        // Use Roboflow API if provided
        if (roboflowDetector) {
          const now = Date.now()
          // Throttle Roboflow API calls to 1 per second (avoid rate limits)
          if (now - lastRoboflowCallRef.current > 1000) {
            lastRoboflowCallRef.current = now
            try {
              // Capture current frame as base64
              const tempCanvas = document.createElement('canvas')
              tempCanvas.width = video.videoWidth
              tempCanvas.height = video.videoHeight
              const tempCtx = tempCanvas.getContext('2d')
              if (tempCtx) {
                tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height)
                const imageData = tempCanvas.toDataURL('image/jpeg', 0.8)
                const rfDetections = await roboflowDetector.detect(imageData)
                detections = convertRoboflowToMediaPipe(rfDetections, canvas)
              }
            } catch (err) {
              console.error('Roboflow detection error:', err)
            }
          }
        } 
        // Use local MediaPipe detector
        else if (detector) {
          const result = detector.detectForVideo(video, performance.now())
          detections = result.detections ?? []
        }

        setCurrentDetections(detections)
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
  }, [isStreaming, detector, roboflowDetector, onDetections, drawDetections, convertRoboflowToMediaPipe])

  // Auto-start webcam when component mounts
  useEffect(() => {
    startWebcam()
  }, [startWebcam])

  const captureImage = useCallback(() => {
    const video = videoRef.current
    if (!video || !isStreaming) return

    setIsCapturing(true)

    // Create a temporary canvas to capture the full frame with detections
    const captureCanvas = document.createElement('canvas')
    captureCanvas.width = video.videoWidth
    captureCanvas.height = video.videoHeight
    const ctx = captureCanvas.getContext('2d')
    if (!ctx) return

    // Draw the video frame
    ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height)

    // Draw bounding boxes and labels
    for (const det of currentDetections) {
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
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, w, h)

      // Draw label background
      const text = `${label} ${Math.round(score * 100)}%`
      ctx.font = 'bold 20px sans-serif'
      const textWidth = ctx.measureText(text).width
      const padding = 8
      const labelY = y > 30 ? y - 30 : y + h + 30

      ctx.fillStyle = color
      ctx.fillRect(x - 2, labelY - 24, textWidth + padding * 2, 32)

      // Draw label text
      ctx.fillStyle = '#000'
      ctx.fillText(text, x + padding - 2, labelY - 4)
    }

    // Convert to blob and download
    captureCanvas.toBlob((blob) => {
      if (!blob) {
        setIsCapturing(false)
        return
      }

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
      const objectNames = currentDetections
        .map(d => d.categories[0]?.categoryName)
        .filter((name, idx, arr) => name && arr.indexOf(name) === idx)
        .join('_')
      
      link.download = `detection_${objectNames || 'capture'}_${timestamp}.png`
      link.href = url
      link.click()
      URL.revokeObjectURL(url)

      setIsCapturing(false)
    }, 'image/png')
  }, [currentDetections, isStreaming])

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
        {isStreaming && (
          <button 
            className="capture-btn"
            onClick={captureImage}
            disabled={isCapturing}
            title="Capture image with detections"
          >
            {isCapturing ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" opacity="0.3" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
