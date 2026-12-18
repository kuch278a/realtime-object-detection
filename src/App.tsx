import { useState, useContext, useCallback } from 'react'
import type { Detection } from '@mediapipe/tasks-vision'
import { DetectorProvider, DetectorContext } from './context/DetectorContext'
import { WebcamView } from './components/WebcamView'
import { ResultsPanel } from './components/ResultsPanel'
import './App.css'

function AppInner() {
  const { status } = useContext(DetectorContext)
  const [detections, setDetections] = useState<Detection[]>([])

  const handleDetections = useCallback((dets: Detection[]) => {
    setDetections(dets)
  }, [])

  if (status === 'loading') {
    return (
      <div className="status-screen">
        <div className="spinner" />
        <p className="status-text">Initializing model…</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="status-screen">
        <p className="status-error">Failed to initialize the object detection model.</p>
        <button className="retry-btn" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="app-layout">
      <div className="webcam-pane">
        <WebcamView onDetections={handleDetections} />
      </div>
      <div className="results-pane">
        <ResultsPanel detections={detections} />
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
