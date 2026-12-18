import { createContext, type ReactNode } from 'react'
import type { ObjectDetector } from '@mediapipe/tasks-vision'
import { useObjectDetector, type DetectorStatus } from '../hooks/useObjectDetector'

export interface DetectorContextValue {
  detector: ObjectDetector | null
  status: DetectorStatus
}

export const DetectorContext = createContext<DetectorContextValue>({
  detector: null,
  status: 'loading',
})

interface DetectorProviderProps {
  children: ReactNode
}

export function DetectorProvider({ children }: DetectorProviderProps) {
  const { detector, status } = useObjectDetector()

  return (
    <DetectorContext.Provider value={{ detector, status }}>
      {children}
    </DetectorContext.Provider>
  )
}
