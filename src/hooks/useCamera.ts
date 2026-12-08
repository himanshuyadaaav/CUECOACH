import { useCallback, useEffect, useRef, useState } from 'react'

export type CameraStatus = 'idle' | 'requesting' | 'streaming' | 'error'

function getCameraErrorMessage(error: unknown): string {
  if (!navigator.mediaDevices?.getUserMedia) {
    return 'Camera access is unavailable in this browser or page. Open CueCoach on localhost or over HTTPS and try a supported browser.'
  }

  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
      return 'Camera permission was denied. Allow camera access in your browser settings, then try again.'
    }
    if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
      return 'No camera was found. Connect a camera and try again.'
    }
    if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
      return 'The camera could not start. It may be in use by another app; close that app and try again.'
    }
    if (error.name === 'OverconstrainedError') {
      return 'The available camera cannot satisfy the requested settings.'
    }
  }

  return 'The camera could not be started. Check your camera connection and browser permissions, then try again.'
}

export function useCamera() {
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const requestIdRef = useRef(0)
  const requestInFlightRef = useRef(false)
  const mountedRef = useRef(true)

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1
    const stream = streamRef.current
    streamRef.current = null
    stream?.getTracks().forEach((track) => track.stop())
    if (mountedRef.current) {
      setStatus(requestInFlightRef.current ? 'requesting' : 'idle')
      setError(null)
    }
  }, [])

  const startCamera = useCallback(async (): Promise<MediaStream | null> => {
    if (streamRef.current || requestInFlightRef.current) return streamRef.current

    const requestId = ++requestIdRef.current
    requestInFlightRef.current = true
    setStatus('requesting')
    setError(null)

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is unavailable')
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user' },
      })

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        if (mountedRef.current) setStatus('idle')
        return null
      }

      streamRef.current = stream
      setStatus('streaming')
      return stream
    } catch (cause) {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setStatus('error')
        setError(getCameraErrorMessage(cause))
      } else if (mountedRef.current) {
        setStatus('idle')
      }
      return null
    } finally {
      requestInFlightRef.current = false
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      requestIdRef.current += 1
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [])

  return { status, error, startCamera, stopCamera }
}
