import { useState, useEffect, useRef } from 'react'
import { InferenceEngine } from 'inferencejs'

export interface InferenceJSDetection {
  x: number
  y: number
  width: number
  height: number
  class: string
  confidence: number
}

export interface UseInferenceJSResult {
  infer: (imageElement: HTMLVideoElement | HTMLImageElement) => Promise<InferenceJSDetection[]>
  status: 'loading' | 'ready' | 'error'
  error: string | null
}

export function useInferenceJS(): UseInferenceJSResult {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const engineRef = useRef<InferenceEngine | null>(null)
  const workerIdRef = useRef<string | null>(null)

  const apiKey = import.meta.env.VITE_ROBOFLOW_API_KEY
  const modelId = 'biruk-esayas/3d-printers-mcfj7-q85th-1-rfdetr-small-t1'

  useEffect(() => {
    async function initEngine() {
      if (!apiKey) {
        setError('Roboflow API key not configured')
        setStatus('error')
        return
      }

      try {
        console.log('[InferenceJS] Initializing engine...')
        const engine = new InferenceEngine()
        engineRef.current = engine

        console.log('[InferenceJS] Starting worker with model:', modelId)
        // Start the worker with the 3D printer model
        const workerId = await engine.startWorkerByModelId(modelId, apiKey)
        workerIdRef.current = workerId

        console.log('[InferenceJS] Worker started successfully:', workerId)
        setStatus('ready')
      } catch (err) {
        console.error('[InferenceJS] Initialization failed:', err)
        setError(err instanceof Error ? err.message : 'Failed to initialize InferenceJS')
        setStatus('error')
      }
    }

    initEngine()

    return () => {
      // Cleanup on unmount
      if (engineRef.current && workerIdRef.current) {
        console.log('[InferenceJS] Stopping worker')
        engineRef.current.stopWorker(workerIdRef.current)
      }
    }
  }, [apiKey])

  const infer = async (imageElement: HTMLVideoElement | HTMLImageElement): Promise<InferenceJSDetection[]> => {
    if (!engineRef.current || !workerIdRef.current) {
      throw new Error('InferenceJS not initialized')
    }

    try {
      const predictions = await engineRef.current.infer(workerIdRef.current, imageElement)
      return predictions.predictions || []
    } catch (err) {
      console.error('[InferenceJS] Inference error:', err)
      return []
    }
  }

  return { infer, status, error }
}
