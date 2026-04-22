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
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-card !p-0 overflow-hidden border-white/5 shadow-2xl relative group">
            {/* Animated border gradient */}
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/20 via-accent-purple/20 to-accent-cyan/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            
            {/* Webcam view */}
            <div className="relative bg-black rounded-b-none overflow-hidden" style={{ aspectRatio: '16/9' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transition-all duration-700 ${isStreaming ? 'opacity-80 scale-100' : 'opacity-0 scale-110'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Holographic scanning effect */}
              {isStreaming && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 background-size-[100%_2px,3px_100%]" />
                  <div className="scan-line !bg-gradient-to-r !from-transparent !via-brand-400 !to-transparent !h-[1px] shadow-[0_0_15px_rgba(26,77,255,0.8)]" />
                  
                  {/* Digital interface elements */}
                  <div className="absolute top-6 left-6 font-mono text-[10px] text-brand-400 space-y-1 opacity-60">
                    <div>SCAN_MODE: ACTIVE</div>
                    <div>LATENCY: 42MS</div>
                    <div>FRAME_ID: {Math.floor(Math.random() * 100000)}</div>
                  </div>

                  {/* Corner brackets */}
                  {['top-6 left-6 border-l border-t', 'top-6 right-6 border-r border-t',
                    'bottom-6 left-6 border-l border-b', 'bottom-6 right-6 border-r border-b'].map((cls, i) => (
                    <div key={i} className={`absolute w-8 h-8 ${cls} border-brand-500/40`} />
                  ))}
                </div>
              )}

              {/* Overlay when not streaming */}
              {!isStreaming && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-surface-base/95">
                  <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center animate-float border border-white/10">
                    <Camera size={32} className="text-white/20" />
                  </div>
                  <div className="text-center">
                    <h2 className="font-display font-bold text-white text-xl mb-2">Initialize Visual Interface</h2>
                    <p className="text-white/30 font-body text-sm max-w-xs mx-auto">
                      Permission required to access optical sensory input for real-time analysis
                    </p>
                  </div>
                </div>
              )}

              {/* Status Tags */}
              <div className="absolute top-6 right-6 flex flex-col gap-2 items-end">
                {sessionActive && (
                  <div className="flex items-center gap-2 bg-black/80 border border-accent-red/40
                                  rounded-full px-4 py-1.5 text-[10px] font-display font-bold text-accent-red tracking-[0.1em]">
                    <span className="w-2 h-2 bg-accent-red rounded-full animate-pulse shadow-[0_0_8px_rgba(255,61,87,0.8)]" />
                    BETA_STREAM
                  </div>
                )}
                {isDetecting && (
                  <div className="flex items-center gap-2 bg-brand-500/20 border border-brand-500/40
                                  rounded-full px-4 py-1.5 text-[10px] font-display font-bold text-brand-400 tracking-[0.1em]">
                    <RefreshCw size={12} className="animate-spin" />
                    ANALYZING_PATTERNS
                  </div>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="p-6 bg-surface-overlay/60 flex flex-wrap gap-4">
              {!sessionActive ? (
                <button onClick={handleStartSession} className="btn-primary flex-1 justify-center !h-14">
                  <Play size={20} fill="currentColor" />
                  <span>Establish Neural Link</span>
                </button>
              ) : (
                <>
                  <button onClick={detect} disabled={isDetecting}
                    className="btn-secondary flex-1 justify-center !h-14 group">
                    <Zap size={20} className="group-hover:fill-brand-400 transition-all" />
                    <span>Trigger Analysis</span>
                  </button>
                  <button onClick={handleStop} className="btn-secondary !text-accent-red !border-accent-red/20 !bg-accent-red/5 hover:!bg-accent-red/10 !h-14 !px-6">
                    <Square size={20} fill="currentColor" />
                  </button>
                </>
              )}
            </div>

            {error && (
              <div className="mx-6 mb-6 flex items-center gap-3 p-4 bg-accent-red/10 border border-accent-red/20 rounded-2xl text-accent-red text-xs font-display font-bold uppercase tracking-wide animate-fade-in shadow-lg">
                <AlertTriangle size={18} />
                {error}
              </div>
            )}
          </div>

          {/* Probability bars */}
          {probs.length > 0 && (
            <div className="glass-card border-white/5 !p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-display font-bold text-xs text-white/40 uppercase tracking-[0.2em]">
                  Spectral Probability
                </h3>
                <div className="text-[10px] font-mono text-white/20">Confidence_Threshold: 0.15</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                {probs.map(([emotion, prob]) => {
                  const ec = getEmotionConfig(emotion)
                  const pct = Math.round((prob as number) * 100)
                  return (
                    <div key={emotion} className="space-y-2 group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl group-hover:scale-125 transition-transform duration-300">{ec.emoji}</span>
                          <span className="text-[11px] font-display font-bold text-white/60 group-hover:text-white transition-colors">{ec.label}</span>
                        </div>
                        <span className="text-[10px] font-mono text-white/40">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden relative">
                        <div
                          className="h-full rounded-full transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1)"
                          style={{ width: `${pct}%`, backgroundColor: ec.color }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Right panel: result + log ────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current result */}
          <div className="glass-card border-white/5 !p-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap size={40} className="text-white" />
            </div>
            
            <h3 className="font-display font-bold text-xs text-white/40 uppercase tracking-[0.2em] mb-8">
              Neural State Analysis
            </h3>

            {result && cfg ? (
              <div className="space-y-8 animate-fade-in">
                {/* Big emotion display */}
                <div className="text-center py-6 relative">
                  <div className="text-8xl mb-8 animate-float drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                    {cfg.emoji}
                  </div>
                  <div className="inline-flex items-center gap-3 bg-white/5 rounded-2xl px-6 py-3 border border-white/20 shadow-xl">
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: cfg.color }} />
                    <span className="font-display font-bold text-lg text-white tracking-tight uppercase">{cfg.label}</span>
                  </div>
                  <div className="mt-8 space-y-2">
                    <p className="text-[11px] font-display font-bold text-white/30 uppercase tracking-widest">{cfg.description}</p>
                    <p className="text-sm text-brand-400 font-body font-medium italic">"{cfg.tip}"</p>
                  </div>
                </div>

                {/* Adaptation */}
                {result.adaptation.action !== 'none' && result.adaptation.content && (
                  <div className="bg-gradient-to-br from-white/[0.03] to-transparent rounded-2xl p-6 border border-white/5 relative group/content">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-500/20 to-accent-purple/20 rounded-2xl blur opacity-0 group-hover/content:opacity-100 transition duration-500" />
                    <div className="relative">
                      <div className="text-[9px] font-display font-bold text-brand-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                        <span className="w-4 h-[1px] bg-brand-400" />
                        AI_ADAPTATION_RECOMMENDED
                      </div>
                      <div className="font-display font-bold text-white text-base mb-2 group-hover/content:text-brand-400 transition-colors">
                        {result.adaptation.content.title}
                      </div>
                      <div className="text-[11px] text-white/30 font-body leading-relaxed mb-4">
                        {result.adaptation.content.description}
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-[9px] font-mon font-bold text-brand-400 uppercase tracking-widest">
                        {ADAPTATION_LABELS[result.adaptation.action]}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-20 bg-black/20 rounded-3xl border border-dashed border-white/5">
                <div className="text-6xl mb-6 opacity-10">🎭</div>
                <p className="text-white/20 font-display font-bold text-xs uppercase tracking-[0.2em]">
                  {sessionActive ? 'Awaiting sensory input…' : 'Establish neural link to begin'}
                </p>
              </div>
            )}
          </div>

          {/* Adaptation log */}
          <div className="glass-card border-white/5 !p-8 shadow-xl">
            <h3 className="font-display font-bold text-xs text-white/40 uppercase tracking-[0.2em] mb-6 flex items-center justify-between">
              Synchronicity Log
              <span className="text-[10px] font-mono text-white/10 uppercase font-normal">Buffer_Size: 20</span>
            </h3>
            {adaptationLog.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                {adaptationLog.map((entry, i) => {
                  const ec = getEmotionConfig(entry.emotion)
                  return (
                    <div key={i} className="flex items-start gap-4 p-3 rounded-xl hover:bg-white/[0.02] border border-transparent transition-all group animate-fade-in">
                      <span className="text-[10px] font-mono text-white/10 flex-shrink-0 mt-1">{entry.time}</span>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{ec.emoji}</span>
                          <span className="text-[10px] font-display font-bold uppercase tracking-wider" style={{ color: ec.color }}>{ec.label}</span>
                        </div>
                        <p className="text-[11px] text-white/40 font-body leading-relaxed">{entry.msg}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-10 opacity-20">
                <div className="w-8 h-[1px] bg-white mx-auto mb-4" />
                <p className="text-[10px] font-display font-bold uppercase tracking-widest">
                  Awaiting behavioral shifts
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
