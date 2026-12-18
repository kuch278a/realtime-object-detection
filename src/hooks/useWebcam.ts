import { useState, useCallback, useEffect, type RefObject } from 'react'

export interface CameraDevice {
  deviceId: string
  label: string
  isFront: boolean
}

export interface UseWebcamResult {
  isStreaming: boolean
  error: string | null
  cameras: CameraDevice[]
  currentCameraId: string | null
  startWebcam: (deviceId?: string) => Promise<void>
  stopWebcam: () => void
  switchCamera: () => Promise<void>
}

export function useWebcam(videoRef: RefObject<HTMLVideoElement | null>): UseWebcamResult {
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cameras, setCameras] = useState<CameraDevice[]>([])
  const [currentCameraId, setCurrentCameraId] = useState<string | null>(null)

  // Enumerate cameras on mount
  useEffect(() => {
    async function getCameras() {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const videoDevices = devices
          .filter(device => device.kind === 'videoinput')
          .map(device => ({
            deviceId: device.deviceId,
            label: device.label || `Camera ${device.deviceId.slice(0, 8)}`,
            isFront: device.label.toLowerCase().includes('front') || 
                     device.label.toLowerCase().includes('user'),
          }))
        setCameras(videoDevices)
      } catch (err) {
        console.error('Failed to enumerate cameras:', err)
      }
    }
    getCameras()
  }, [])

  const startWebcam = useCallback(async (deviceId?: string) => {
    setError(null)
    try {
      const constraints: MediaStreamConstraints = {
        video: deviceId 
          ? { deviceId: { exact: deviceId } }
          : { facingMode: 'environment' } // Prefer back camera
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      const video = videoRef.current
      if (!video) return
      
      // Stop existing stream if any
      if (video.srcObject) {
        const oldStream = video.srcObject as MediaStream
        oldStream.getTracks().forEach(track => track.stop())
      }
      
      video.srcObject = stream
      await video.play()
      
      // Store the active camera ID
      const videoTrack = stream.getVideoTracks()[0]
      const settings = videoTrack.getSettings()
      setCurrentCameraId(settings.deviceId || null)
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
        } else if (err.name === 'OverconstrainedError') {
          message = 'The requested camera is not available. Trying default camera...'
          // Retry with default
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true })
            const video = videoRef.current
            if (video) {
              video.srcObject = stream
              await video.play()
              setIsStreaming(true)
              return
            }
          } catch {
            // Fall through to show error
          }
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
    setCurrentCameraId(null)
  }, [videoRef])

  const switchCamera = useCallback(async () => {
    if (cameras.length <= 1) return
    
    // Find the next camera
    const currentIndex = cameras.findIndex(cam => cam.deviceId === currentCameraId)
    const nextIndex = (currentIndex + 1) % cameras.length
    const nextCamera = cameras[nextIndex]
    
    await startWebcam(nextCamera.deviceId)
  }, [cameras, currentCameraId, startWebcam])

  return { 
    isStreaming, 
    error, 
    cameras, 
    currentCameraId, 
    startWebcam, 
    stopWebcam, 
    switchCamera 
  }
}
