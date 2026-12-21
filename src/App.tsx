import { useState, useContext, useCallback } from 'react'
import type { Detection } from '@mediapipe/tasks-vision'
import { DetectorProvider, DetectorContext } from './context/DetectorContext'
import { useRoboflowDetector } from './hooks/useRoboflowDetector'
import { WebcamView } from './components/WebcamView'
import { ResultsPanel } from './components/ResultsPanel'
import './App.css'

function AppInner() {
  const { status } = useContext(DetectorContext)
  const roboflow = useRoboflowDetector()
  const [detections, setDetections] = useState<Detection[]>([])
  const [useRoboflow, setUseRoboflow] = useState(false)

  // Check if Roboflow API is configured
  const hasRoboflowAPI = roboflow.status === 'ready'

  const handleDetections = useCallback((dets: Detection[]) => {
    setDetections(dets)
  }, [])

  if (status === 'loading' && !hasRoboflowAPI) {
    return (
      <div className="status-screen">
        <div className="spinner" />
        <p className="status-text">Initializing model…</p>
      </div>
    )
  }

  if (status === 'error' && !hasRoboflowAPI) {
    return (
      <div className="status-screen">
        <p className="status-error">Failed to initialize the object detection model.</p>
        <button className="retry-btn" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }

  if (status === 'error' && hasRoboflowAPI && !useRoboflow) {
    return (
      <div className="status-screen">
        <p className="status-error">Local model failed to load.</p>
        <button className="retry-btn" onClick={() => setUseRoboflow(true)}>
          Use Roboflow Cloud API Instead
        </button>
        <button className="retry-btn" style={{ marginTop: '12px', background: '#6c757d' }} onClick={() => window.location.reload()}>
          Retry Local Model
        </button>
      </div>
    )
  }

  const shouldUseRoboflow = hasRoboflowAPI && (useRoboflow || status === 'error')

  return (
    <div className="app-layout">
      <div className="webcam-pane">
        <WebcamView 
          onDetections={handleDetections}
          roboflowDetector={shouldUseRoboflow ? roboflow : undefined}
        />
      </div>
      <div className="results-pane">
        <ResultsPanel detections={detections} />
        {shouldUseRoboflow && (
          <div style={{ 
            padding: '12px 16px', 
            fontSize: '12px', 
            color: '#999', 
            borderTop: '1px solid #2a2a2a',
            textAlign: 'center'
          }}>
            🌐 Using Roboflow Cloud API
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
