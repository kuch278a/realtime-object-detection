import { useState, useEffect } from 'react'

export type DetectorStatus = 'loading' | 'ready' | 'error'

export interface RoboflowDetection {
  x: number
  y: number
  width: number
  height: number
  class: string
  confidence: number
}

export interface UseRoboflowDetectorResult {
  detect: (imageData: string) => Promise<RoboflowDetection[]>
  status: DetectorStatus
  error: string | null
}

export function useRoboflowDetector(): UseRoboflowDetectorResult {
  const [status, setStatus] = useState<DetectorStatus>('loading')
  const [error, setError] = useState<string | null>(null)

  const apiKey = import.meta.env.VITE_ROBOFLOW_API_KEY
  const modelId = import.meta.env.VITE_ROBOFLOW_MODEL || 'biruk-esayas/3d-printers-mcfj7/1'

  useEffect(() => {
    if (!apiKey) {
      setError('Roboflow API key not configured. Add VITE_ROBOFLOW_API_KEY to .env')
      setStatus('error')
    } else {
      setStatus('ready')
    }
  }, [apiKey])

  const detect = async (imageData: string): Promise<RoboflowDetection[]> => {
    if (!apiKey) {
      throw new Error('Roboflow API key not configured')
    }

    try {
      // Remove data URL prefix if present
      const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData

      const response = await fetch(
        `https://detect.roboflow.com/${modelId}?api_key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: base64Data,
        }
      )

      if (!response.ok) {
        throw new Error(`Roboflow API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      return data.predictions || []
    } catch (err) {
      console.error('Roboflow detection error:', err)
      throw err
    }
  }

  return { detect, status, error }
}
