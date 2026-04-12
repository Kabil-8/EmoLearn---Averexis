import { useRef, useState, useCallback } from 'react'
import { emotionApi } from '@/api'

export interface EmotionResult {
  emotion: string
  confidence: number
  probabilities: Record<string, number>
  adaptation: {
    action: string
    content: { id: string; type: string; title: string; description: string } | null
    message: string | null
    newDifficulty: string
  }
  logId: string
}

interface UseEmotionDetectionOptions {
  sessionId?: string
  onResult?: (result: EmotionResult) => void
  onError?: (error: string) => void
}

export const useEmotionDetection = (options: UseEmotionDetectionOptions = {}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<number | null>(null)

  const [isStreaming, setIsStreaming] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)
  const [result, setResult] = useState<EmotionResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [autoDetectInterval, setAutoDetectInterval] = useState(5000) // ms

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setIsStreaming(true)
      setError(null)
    } catch (err: any) {
      const msg = err.name === 'NotAllowedError'
        ? 'Camera permission denied. Please allow camera access.'
        : 'Failed to access camera. Please check your device.'
      setError(msg)
      options.onError?.(msg)
    }
  }, [options])

  const stopCamera = useCallback(() => {
    stopAutoDetect()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setIsStreaming(false)
  }, [])

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !isStreaming) return null

    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(video, 0, 0)
    return canvas.toDataURL('image/jpeg', 0.8)
  }, [isStreaming])

  const detect = useCallback(async () => {
    if (isDetecting || !isStreaming) return

    const image = captureFrame()
    if (!image) return

    setIsDetecting(true)
    try {
      const res = await emotionApi.detect({ image, sessionId: options.sessionId })
      const emotionResult: EmotionResult = res.data.data
      setResult(emotionResult)
      options.onResult?.(emotionResult)
      setError(null)
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Emotion detection failed'
      setError(msg)
      options.onError?.(msg)
    } finally {
      setIsDetecting(false)
    }
  }, [isDetecting, isStreaming, captureFrame, options])

  const startAutoDetect = useCallback((intervalMs?: number) => {
    const ms = intervalMs ?? autoDetectInterval
    setAutoDetectInterval(ms)
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = window.setInterval(detect, ms)
  }, [detect, autoDetectInterval])

  const stopAutoDetect = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  return {
    videoRef,
    canvasRef,
    isStreaming,
    isDetecting,
    result,
    error,
    autoDetectInterval,
    startCamera,
    stopCamera,
    detect,
    startAutoDetect,
    stopAutoDetect,
  }
}
