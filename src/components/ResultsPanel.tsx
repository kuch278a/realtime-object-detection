import type { Detection } from '@mediapipe/tasks-vision'

interface ResultsPanelProps {
  detections: Detection[]
}

function labelColor(label: string): string {
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 80%, 55%)`
}

export function ResultsPanel({ detections }: ResultsPanelProps) {
  return (
    <div className="results-panel">
      <h2 className="results-title">Detections</h2>
      {detections.length === 0 ? (
        <p className="results-empty">No objects detected</p>
      ) : (
        <ul className="results-list">
          {detections.map((det, index) => {
            const category = det.categories[0]
            if (!category) return null
            const label = category.categoryName
            const score = category.score
            const color = labelColor(label)
            const pct = Math.round(score * 100)
            return (
              <li key={`${label}-${index}`} className="results-row" style={{ opacity: 0.4 + score * 0.6 }}>
                <div className="results-row-header">
                  <span className="results-label">{label}</span>
                  <span className="results-score">{pct}%</span>
                </div>
                <div className="results-bar-track">
                  <div
                    className="results-bar-fill"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
