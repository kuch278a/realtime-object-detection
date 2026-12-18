import { useState, useCallback, type RefObject } from 'react'

export interface UseWebcamResult {
  isStreaming: boolean
  error: string | null
  startWebcam: () => Promise<void>
  stopWebcam: () => void
}

export function useWebcam(videoRef: RefObject<HTMLVideoElement | null>): UseWebcamResult {
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startWebcam = useCallback(async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      const video = videoRef.current
      if (!video) return
      video.srcObject = stream
      await video.play()
      setIsStreaming(true)
    } catch (err) {
      let message = 'Could not access the camera.'
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          message = 'Camera permission denied. Please allow camera access and try again.'
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          message = 'No camera found on this device.'
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          message = 'Camera is in use by another application.'
        }
      }
      setError(message)
      setIsStreaming(false)
    }
  }, [videoRef])

  const stopWebcam = useCallback(() => {
    const video = videoRef.current
    if (video && video.srcObject) {
      const stream = video.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      video.srcObject = null
    }
    setIsStreaming(false)
  }, [videoRef])

  return { isStreaming, error, startWebcam, stopWebcam }
}
