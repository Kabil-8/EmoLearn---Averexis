import { useEffect, useRef, useState } from 'react'
import { useEmotionDetection } from '@/hooks/useEmotionDetection'
import { learningApi } from '@/api'
import { getEmotionConfig, ADAPTATION_LABELS } from '@/utils/emotions'
import EmotionBadge from '@/components/common/EmotionBadge'
import { Brain, Camera, CameraOff, Zap, Play, Square, RefreshCw, AlertTriangle } from 'lucide-react'

export default function EmotionPage() {
  const [sessionId, setSessionId] = useState<string | undefined>()
  const [sessionActive, setSessionActive] = useState(false)
  const [adaptationLog, setAdaptationLog] = useState<{ time: string; msg: string; emotion: string }[]>([])

  const {
    videoRef, canvasRef, isStreaming, isDetecting, result, error,
    startCamera, stopCamera, detect, startAutoDetect, stopAutoDetect,
  } = useEmotionDetection({
    sessionId,
    onResult: (r) => {
      if (r.adaptation.message) {
        setAdaptationLog((prev) => [{
          time: new Date().toLocaleTimeString(),
          msg: r.adaptation.message!,
          emotion: r.emotion,
        }, ...prev].slice(0, 20))
      }
    },
  })

  const handleStartSession = async () => {
    try {
      const res = await learningApi.startSession({ subject: 'Emotion Lab', topic: 'Live Detection' })
      setSessionId(res.data.data.session._id)
      setSessionActive(true)
      await startCamera()
      startAutoDetect(5000)
    } catch (e) { console.error(e) }
  }

  const handleStop = async () => {
    stopAutoDetect()
    stopCamera()
    if (sessionId) {
      await learningApi.endSession(sessionId, { completionPercentage: 100 })
    }
    setSessionActive(false)
    setSessionId(undefined)
  }

  const cfg = result ? getEmotionConfig(result.emotion) : null

  // Sort probabilities for display
  const probs = result
    ? Object.entries(result.probabilities)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 6)
    : []

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="section-title flex items-center gap-3">
          <Brain size={28} className="text-brand-400" />
          Emotion Lab
        </h1>
        <p className="section-subtitle">Real-time emotion detection with adaptive content recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── Webcam panel ─────────────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-4">
          <div className="glass-card">
            {/* Webcam view */}
            <div className="relative bg-surface-base rounded-xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transition-opacity duration-300 ${isStreaming ? 'opacity-100' : 'opacity-0'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Overlay when not streaming */}
              {!isStreaming && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-surface-overlay flex items-center justify-center">
                    <Camera size={28} className="text-white/30" />
                  </div>
                  <p className="text-white/40 font-body text-sm text-center max-w-xs">
                    Start a session to activate your webcam and begin emotion detection
                  </p>
                </div>
              )}

              {/* Scanning animation when detecting */}
              {isStreaming && (
                <>
                  <div className="scan-line" />
                  {/* Corner brackets */}
                  {['top-4 left-4 border-l-2 border-t-2', 'top-4 right-4 border-r-2 border-t-2',
                    'bottom-4 left-4 border-l-2 border-b-2', 'bottom-4 right-4 border-r-2 border-b-2'].map((cls, i) => (
                    <div key={i} className={`absolute w-6 h-6 ${cls} border-brand-500`} />
                  ))}
                </>
              )}

              {/* Live indicator */}
              {sessionActive && (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm
                                rounded-full px-3 py-1.5 text-xs font-mono text-accent-red">
                  <span className="w-1.5 h-1.5 bg-accent-red rounded-full animate-pulse" />
                  LIVE
                </div>
              )}

              {/* Detecting indicator */}
              {isDetecting && (
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm
                                rounded-full px-3 py-1.5 text-xs font-mono text-brand-400">
                  <RefreshCw size={11} className="animate-spin" />
                  Analyzing…
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-3 mt-4">
              {!sessionActive ? (
                <button onClick={handleStartSession} className="btn-primary flex-1 justify-center">
                  <Play size={16} /> Start Detection Session
                </button>
              ) : (
                <>
                  <button onClick={detect} disabled={isDetecting}
                    className="btn-secondary flex-1 justify-center">
                    <Zap size={16} /> Detect Now
                  </button>
                  <button onClick={handleStop} className="btn-secondary text-accent-red border-accent-red/30 hover:bg-accent-red/10">
                    <Square size={16} /> Stop
                  </button>
                </>
              )}
            </div>

            {error && (
              <div className="mt-3 flex items-center gap-2 p-3 bg-accent-red/10 border border-accent-red/20 rounded-xl text-accent-red text-sm">
                <AlertTriangle size={15} />
                {error}
              </div>
            )}
          </div>

          {/* Probability bars */}
          {probs.length > 0 && (
            <div className="glass-card">
              <h3 className="font-display font-semibold text-sm text-white/60 uppercase tracking-wider mb-4">
                Emotion Probabilities
              </h3>
              <div className="space-y-3">
                {probs.map(([emotion, prob]) => {
                  const ec = getEmotionConfig(emotion)
                  const pct = Math.round((prob as number) * 100)
                  return (
                    <div key={emotion} className="flex items-center gap-3">
                      <span className="text-base w-6">{ec.emoji}</span>
                      <span className="text-xs font-body text-white/60 w-20">{ec.label}</span>
                      <div className="flex-1 h-2 bg-surface-base rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, backgroundColor: ec.color, opacity: 0.8 }}
                        />
                      </div>
                      <span className="text-xs font-mono text-white/40 w-9 text-right">{pct}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Right panel: result + log ────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Current result */}
          <div className={`glass-card transition-all duration-500 ${cfg ? 'border-opacity-50' : ''}`}
            style={cfg ? { borderColor: `${cfg.color}30` } : {}}>
            <h3 className="font-display font-semibold text-sm text-white/40 uppercase tracking-wider mb-4">
              Current Detection
            </h3>

            {result && cfg ? (
              <div className="space-y-4 animate-fade-in">
                {/* Big emotion display */}
                <div className="text-center py-4">
                  <div className="text-6xl mb-3">{cfg.emoji}</div>
                  <EmotionBadge emotion={result.emotion} confidence={result.confidence} size="lg" />
                  <p className="text-xs text-white/40 font-body mt-3">{cfg.description}</p>
                  <p className="text-sm text-white/60 font-body mt-1 italic">"{cfg.tip}"</p>
                </div>

                {/* Adaptation */}
                {result.adaptation.action !== 'none' && result.adaptation.content && (
                  <div className="bg-surface-base rounded-xl p-4 border border-surface-border/40">
                    <div className="text-xs font-display font-semibold text-white/40 uppercase tracking-wider mb-2">
                      Content Adaptation
                    </div>
                    <div className="font-display font-semibold text-white text-sm mb-1">
                      {result.adaptation.content.title}
                    </div>
                    <div className="text-xs text-white/50 font-body mb-2">
                      {result.adaptation.content.description}
                    </div>
                    <span className="text-xs font-mono bg-brand-500/10 text-brand-400 px-2 py-1 rounded">
                      {ADAPTATION_LABELS[result.adaptation.action]}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="text-5xl mb-3 opacity-20">🎭</div>
                <p className="text-white/30 text-sm font-body">
                  {sessionActive ? 'Waiting for next detection…' : 'Start a session to detect emotions'}
                </p>
              </div>
            )}
          </div>

          {/* Adaptation log */}
          <div className="glass-card">
            <h3 className="font-display font-semibold text-sm text-white/40 uppercase tracking-wider mb-3">
              Adaptation Log
            </h3>
            {adaptationLog.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {adaptationLog.map((entry, i) => {
                  const ec = getEmotionConfig(entry.emotion)
                  return (
                    <div key={i} className="flex items-start gap-2 text-xs animate-fade-in">
                      <span className="text-white/30 font-mono flex-shrink-0 mt-0.5">{entry.time}</span>
                      <span style={{ color: ec.color }}>{ec.emoji}</span>
                      <span className="text-white/60 font-body">{entry.msg}</span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-white/25 text-xs font-body text-center py-4">
                Adaptations will appear here as emotions change
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
