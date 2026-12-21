import { useState, useContext, useCallback } from 'react'
import type { Detection } from '@mediapipe/tasks-vision'
import { DetectorProvider, DetectorContext } from './context/DetectorContext'
import { useInferenceJS } from './hooks/useInferenceJS'
import { WebcamView } from './components/WebcamView'
import { ResultsPanel } from './components/ResultsPanel'
import './App.css'

function AppInner() {
  const { status } = useContext(DetectorContext)
  const inferenceJS = useInferenceJS()
  const [detections, setDetections] = useState<Detection[]>([])
  const [useInferenceJS, setUseInferenceJS] = useState(false)

  // Check if InferenceJS is configured and ready
  const hasInferenceJS = inferenceJS.status === 'ready'

  const handleDetections = useCallback((dets: Detection[]) => {
    setDetections(dets)
  }, [])

  if (status === 'loading' && !hasInferenceJS) {
    return (
      <div className="status-screen">
        <div className="spinner" />
        <p className="status-text">Initializing model…</p>
      </div>
    )
  }

  if (status === 'error' && !hasInferenceJS) {
    return (
      <div className="status-screen">
        <p className="status-error">Failed to initialize the object detection model.</p>
        <button className="retry-btn" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }

  // If MediaPipe is loading, show loading screen even if InferenceJS is ready
  if (status === 'loading') {
    return (
      <div className="status-screen">
        <div className="spinner" />
        <p className="status-text">Initializing models…</p>
        {hasInferenceJS && <p className="status-text" style={{ fontSize: '12px', color: '#999' }}>InferenceJS ready, waiting for MediaPipe…</p>}
      </div>
    )
  }

  if (status === 'error' && hasInferenceJS && !useInferenceJS) {
    return (
      <div className="status-screen">
        <p className="status-error">MediaPipe model failed to load.</p>
        <button className="retry-btn" onClick={() => setUseInferenceJS(true)}>
          Use InferenceJS Only (3D Printers)
        </button>
        <button className="retry-btn" style={{ marginTop: '12px', background: '#6c757d' }} onClick={() => window.location.reload()}>
          Retry MediaPipe Model
        </button>
      </div>
    )
  }

  // Use InferenceJS alongside MediaPipe, or as fallback if MediaPipe fails
  const shouldUseInferenceJS = hasInferenceJS && (useInferenceJS || status === 'ready')
  const useBothModels = status === 'ready' && hasInferenceJS

  return (
    <div className="app-layout">
      <div className="webcam-pane">
        <WebcamView 
          onDetections={handleDetections}
          inferenceJSDetector={shouldUseInferenceJS ? inferenceJS : undefined}
        />
      </div>
      <div className="results-pane">
        <ResultsPanel detections={detections} />
        {useBothModels && (
          <div style={{ 
            padding: '12px 16px', 
            fontSize: '12px', 
            color: '#999', 
            borderTop: '1px solid #2a2a2a',
            textAlign: 'center'
          }}>
            🔄 Dual Detection: MediaPipe (90 objects) + InferenceJS (3D Printers)
          </div>
        )}
        {shouldUseInferenceJS && !useBothModels && (
          <div style={{ 
            padding: '12px 16px', 
            fontSize: '12px', 
            color: '#999', 
            borderTop: '1px solid #2a2a2a',
            textAlign: 'center'
          }}>
            🚀 Using InferenceJS Only (3D Printers)
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <DetectorProvider>
      <AppInner />
    </DetectorProvider>
  )
}
