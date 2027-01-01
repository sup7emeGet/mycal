import { useEffect, useRef, useState } from 'react'
import { Loader2, Mic, Square } from 'lucide-react'
import { formatDuration } from '../lib/dates'

interface VoiceRecorderProps {
  recordLabel: string
  stopLabel: string
  uploadingLabel: string
  uploading?: boolean
  onRecorded: (blob: Blob, durationSeconds: number) => Promise<void> | void
  compact?: boolean
}

function getSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return ''
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ]
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type
  }
  return ''
}

export function VoiceRecorder({
  recordLabel,
  stopLabel,
  uploadingLabel,
  uploading = false,
  onRecorded,
  compact = false,
}: VoiceRecorderProps) {
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const timerRef = useRef<number | null>(null)
  const startedAtRef = useRef<number>(0)

  const cleanup = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    mediaRecorderRef.current = null
  }

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = null
        mediaRecorderRef.current.stop()
      }
      cleanup()
    }
  }, [])

  const startRecording = async () => {
    setError(null)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Microphone recording is not supported in this browser.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mimeType = getSupportedMimeType()
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)

      chunksRef.current = []
      startedAtRef.current = Date.now()
      setElapsed(0)

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data)
        }
      }

      recorder.onstop = () => {
        const duration = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        chunksRef.current = []
        cleanup()
        setRecording(false)
        setElapsed(0)
        if (blob.size > 0) {
          void onRecorded(blob, duration)
        }
      }

      mediaRecorderRef.current = recorder
      recorder.start(250)
      setRecording(true)
      timerRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000))
      }, 250)
    } catch (err) {
      cleanup()
      setRecording(false)
      setError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone access denied. Allow mic permission in browser settings.'
          : 'Could not start recording.',
      )
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2.5">
        {!recording ? (
          <button
            type="button"
            disabled={uploading}
            onClick={startRecording}
            className={`inline-flex items-center gap-2 rounded-full border border-[#3c4043] bg-[#282a2c] font-medium text-[#e3e3e3] transition hover:border-[#8ab4f8]/60 hover:bg-[#333639] disabled:opacity-50 ${
              compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8ab4f8]" />
                <span>{uploadingLabel}</span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5 text-[#f28b82]" />
                <span>{recordLabel}</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className={`animate-rec-pulse inline-flex items-center gap-2 rounded-full bg-red-500/90 font-semibold text-white transition hover:bg-red-500 ${
              compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'
            }`}
          >
            <Square className="h-3 w-3 fill-current" />
            <span>{stopLabel}</span>
            <span className="ml-1 rounded-full bg-black/25 px-2 py-0.5 font-mono text-[11px]">
              {formatDuration(elapsed)}
            </span>
          </button>
        )}

        {recording && (
          <span className="flex items-center gap-1.5 text-[11px] text-red-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />
            Recording…
          </span>
        )}
      </div>

      {error && (
        <p className="text-[11px] text-red-300">{error}</p>
      )}
    </div>
  )
}
