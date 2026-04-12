import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'

interface EmotionUpdate {
  emotion: string
  confidence: number
  probabilities: Record<string, number>
  timestamp: string
  logId: string
}

interface ContentAdaptation {
  action: string
  content: { id: string; type: string; title: string; description: string } | null
  emotion: string
  message: string
}

interface SocketContextType {
  isConnected: boolean
  latestEmotion: EmotionUpdate | null
  latestAdaptation: ContentAdaptation | null
  liveEmotions: { userId: string; emotion: string; timestamp: string }[]
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated } = useAuth()
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [latestEmotion, setLatestEmotion] = useState<EmotionUpdate | null>(null)
  const [latestAdaptation, setLatestAdaptation] = useState<ContentAdaptation | null>(null)
  const [liveEmotions, setLiveEmotions] = useState<{ userId: string; emotion: string; timestamp: string }[]>([])

  useEffect(() => {
    if (!isAuthenticated || !token) return

    const socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socketRef.current = socket

    socket.on('connect', () => setIsConnected(true))
    socket.on('disconnect', () => setIsConnected(false))
    socket.on('connect_error', (err) => console.warn('Socket error:', err.message))

    socket.on('emotion:update', (data: EmotionUpdate) => {
      setLatestEmotion(data)
    })

    socket.on('content:adapt', (data: ContentAdaptation) => {
      setLatestAdaptation(data)
    })

    // Admin live feed
    socket.on('emotion:live', (data: { userId: string; emotion: string; timestamp: string }) => {
      setLiveEmotions((prev) => [data, ...prev].slice(0, 50))
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [isAuthenticated, token])

  return (
    <SocketContext.Provider value={{ isConnected, latestEmotion, latestAdaptation, liveEmotions }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket must be used within SocketProvider')
  return ctx
}
