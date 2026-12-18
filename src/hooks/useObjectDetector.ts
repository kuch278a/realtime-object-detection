import { useEffect, useState } from 'react'
import { FilesetResolver, ObjectDetector } from '@mediapipe/tasks-vision'

export type DetectorStatus = 'loading' | 'ready' | 'error'

export interface UseObjectDetectorResult {
  detector: ObjectDetector | null
  status: DetectorStatus
}

export function useObjectDetector(): UseObjectDetectorResult {
  const [detector, setDetector] = useState<ObjectDetector | null>(null)
  const [status, setStatus] = useState<DetectorStatus>('loading')

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const vision = await FilesetResolver.forVisionTasks('/wasm')

        let det: ObjectDetector
        try {
          det = await ObjectDetector.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/efficientdet_lite0_float32.tflite',
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            scoreThreshold: 0.5,
            maxResults: 5,
          })
        } catch {
          // GPU failed, fall back to CPU
          det = await ObjectDetector.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/efficientdet_lite0_float32.tflite',
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            scoreThreshold: 0.5,
            maxResults: 5,
          })
        }

        if (!cancelled) {
          setDetector(det)
          setStatus('ready')
        } else {
          det.close()
        }
      } catch (err) {
        console.error('ObjectDetector init failed:', err)
        if (!cancelled) {
          setStatus('error')
        }
      }
    }

    init()

    return () => {
      cancelled = true
    }
  }, [])

  return { detector, status }
}
