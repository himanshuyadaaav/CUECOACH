import { Button, Spinner } from '@fluentui/react-components'
import { VideoOffRegular, VideoRegular, WarningRegular } from '@fluentui/react-icons'
import { FaceLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useCamera } from '../../hooks/useCamera'
import { createFaceLandmarker } from '../../services/faceLandmarkerService'
import { classifyFace, createFaceInput } from '../../services/expressionClassifierService'
import type { ExpressionPredictionState } from '../../types/expression'
import { analyzeFacialCues, type FacialCueDescription } from '../../utils/facialCueAnalyzer'

interface LiveCameraProps {
  onObservationChange: (faceDetected: boolean, cues: FacialCueDescription[]) => void
  onExpressionChange: (prediction: ExpressionPredictionState) => void
}

function drawLandmarks(canvas: HTMLCanvasElement, landmarks: NormalizedLandmark[]) {
  const bounds = canvas.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  const pixelWidth = Math.round(bounds.width * pixelRatio)
  const pixelHeight = Math.round(bounds.height * pixelRatio)
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth
    canvas.height = pixelHeight
  }

  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  context.clearRect(0, 0, bounds.width, bounds.height)
  context.strokeStyle = 'rgba(115, 245, 207, 0.88)'
  context.lineWidth = 1.2
  context.beginPath()

  for (const connection of FaceLandmarker.FACE_LANDMARKS_CONTOURS) {
    const start = landmarks[connection.start]
    const end = landmarks[connection.end]
    if (!start || !end) continue
    context.moveTo(start.x * bounds.width, start.y * bounds.height)
    context.lineTo(end.x * bounds.width, end.y * bounds.height)
  }

  context.stroke()
}

export function LiveCamera({ onObservationChange, onExpressionChange }: LiveCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkerRef = useRef<FaceLandmarker | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const sessionIdRef = useRef(0)
  const lastAnalysisKeyRef = useRef<string>('')
  const lastFaceDetectedRef = useRef<boolean | null>(null)
  const onObservationChangeRef = useRef(onObservationChange)
  const onExpressionChangeRef = useRef(onExpressionChange)
  const classificationRequestIdRef = useRef(0)
  const [isInitializing, setIsInitializing] = useState(false)
  const [runtimeError, setRuntimeError] = useState<string | null>(null)
  const [faceDetected, setFaceDetected] = useState<boolean | null>(null)
  const [videoAspectRatio, setVideoAspectRatio] = useState('16 / 9')
  const { status: cameraStatus, error: cameraError, startCamera, stopCamera } = useCamera()

  onObservationChangeRef.current = onObservationChange
  onExpressionChangeRef.current = onExpressionChange

  const publishObservation = useCallback((detected: boolean, cues: FacialCueDescription[]) => {
    const key = cues.map((cue) => cue.id).join('|')
    if (lastFaceDetectedRef.current === detected && lastAnalysisKeyRef.current === key) return
    lastFaceDetectedRef.current = detected
    lastAnalysisKeyRef.current = key
    setFaceDetected(detected)
    onObservationChangeRef.current(detected, cues)
  }, [])

  const stopSession = useCallback(() => {
    sessionIdRef.current += 1
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    landmarkerRef.current?.close()
    landmarkerRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    if (canvasRef.current) {
      const context = canvasRef.current.getContext('2d')
      context?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
    setIsInitializing(false)
    setRuntimeError(null)
    setFaceDetected(null)
    setVideoAspectRatio('16 / 9')
    lastFaceDetectedRef.current = null
    lastAnalysisKeyRef.current = ''
    onObservationChangeRef.current(false, [])
    classificationRequestIdRef.current += 1
    onExpressionChangeRef.current({ status: 'idle' })
    stopCamera()
  }, [stopCamera])

  const startSession = useCallback(async () => {
    if (cameraStatus === 'requesting' || cameraStatus === 'streaming' || isInitializing) return

    const sessionId = ++sessionIdRef.current
    setRuntimeError(null)
    setFaceDetected(null)
    lastFaceDetectedRef.current = null
    lastAnalysisKeyRef.current = ''
    onObservationChangeRef.current(false, [])
    classificationRequestIdRef.current += 1
    onExpressionChangeRef.current({ status: 'idle' })
    setIsInitializing(true)

    const stream = await startCamera()
    if (!stream || sessionId !== sessionIdRef.current) {
      setIsInitializing(false)
      return
    }

    try {
      const video = videoRef.current
      if (!video) throw new Error('The camera preview is unavailable.')
      video.srcObject = stream
      await video.play()
      if (sessionId !== sessionIdRef.current) return

      const landmarker = await createFaceLandmarker()
      if (sessionId !== sessionIdRef.current) {
        landmarker.close()
        return
      }

      landmarkerRef.current = landmarker
      setIsInitializing(false)
      let lastVideoTime = -1
      let lastInferenceAt = 0
      let lastPublishedAt = 0
      let lastClassificationAt = 0
      let classificationInFlight = false
      let classifierDisabled = false
      let classificationStartedForFace = false

      const renderFrame = () => {
        if (sessionId !== sessionIdRef.current) return
        const activeVideo = videoRef.current
        const activeLandmarker = landmarkerRef.current
        if (!activeVideo || !activeLandmarker || activeVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          animationFrameRef.current = requestAnimationFrame(renderFrame)
          return
        }

        const now = performance.now()
        if (activeVideo.currentTime !== lastVideoTime && now - lastInferenceAt >= 66) {
          lastVideoTime = activeVideo.currentTime
          lastInferenceAt = now
          try {
            const result = activeLandmarker.detectForVideo(activeVideo, now)
            const landmarks = result.faceLandmarks[0]
            const detected = Boolean(landmarks)
            if (canvasRef.current) drawLandmarks(canvasRef.current, landmarks ?? [])

            if (detected && now - lastPublishedAt >= 250) {
              const cues = analyzeFacialCues(result.faceBlendshapes[0]?.categories ?? [])
              publishObservation(true, cues)
              lastPublishedAt = now
            } else if (!detected && lastFaceDetectedRef.current !== false) {
              classificationRequestIdRef.current += 1
              onExpressionChangeRef.current({ status: 'idle' })
              classificationStartedForFace = false
              classifierDisabled = false
              publishObservation(false, [])
              lastPublishedAt = now
            }

            if (detected && !classifierDisabled && !classificationInFlight && now - lastClassificationAt >= 750) {
              lastClassificationAt = now
              let input: Float32Array | null = null
              try {
                input = createFaceInput(activeVideo, landmarks ?? [])
              } catch {
                classifierDisabled = true
                onExpressionChangeRef.current({
                  status: 'error',
                  message: 'The face crop could not be prepared. Try moving your face into the center of the camera view.',
                })
              }
              if (!input) {
                if (!classifierDisabled) {
                  classifierDisabled = true
                  onExpressionChangeRef.current({
                    status: 'error',
                    message: 'A usable face crop could not be created. Move your face fully into view and try again.',
                  })
                }
              } else {
                if (!classificationStartedForFace) {
                  onExpressionChangeRef.current({ status: 'loading' })
                  classificationStartedForFace = true
                }
                classificationInFlight = true
                const requestId = ++classificationRequestIdRef.current
                void classifyFace(input)
                  .then((classification) => {
                    if (sessionId === sessionIdRef.current && requestId === classificationRequestIdRef.current) {
                      onExpressionChangeRef.current({ status: 'ready', result: classification })
                    }
                  })
                  .catch((error: unknown) => {
                    if (sessionId !== sessionIdRef.current || requestId !== classificationRequestIdRef.current) return
                    classifierDisabled = true
                    const message = error instanceof Error ? error.message : 'The local expression model could not classify this face.'
                    onExpressionChangeRef.current({ status: 'error', message })
                  })
                  .finally(() => {
                    classificationInFlight = false
                  })
              }
            }
          } catch {
            stopSession()
            setRuntimeError('Face tracking stopped unexpectedly. Stop the camera and try again.')
            return
          }
        }

        animationFrameRef.current = requestAnimationFrame(renderFrame)
      }

      animationFrameRef.current = requestAnimationFrame(renderFrame)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The Face Landmarker could not be started.'
      stopSession()
      setRuntimeError(message)
    }
  }, [cameraStatus, isInitializing, publishObservation, startCamera, stopSession])

  useEffect(() => () => {
    sessionIdRef.current += 1
    if (animationFrameRef.current !== null) cancelAnimationFrame(animationFrameRef.current)
    landmarkerRef.current?.close()
    landmarkerRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    stopCamera()
  }, [stopCamera])

  const busy = cameraStatus === 'requesting' || isInitializing
  const active = cameraStatus === 'streaming'
  let statusMessage = 'Camera is off. Select Start camera to request access.'
  if (cameraStatus === 'requesting') statusMessage = 'Waiting for camera permission…'
  else if (cameraError) statusMessage = cameraError
  else if (runtimeError) statusMessage = runtimeError
  else if (isInitializing) statusMessage = 'Camera started. Loading the face-landmark model…'
  else if (active && faceDetected === true) statusMessage = 'Face detected. Facial landmarks are being outlined.'
  else if (active && faceDetected === false) statusMessage = 'No face detected. Position a face in the camera view.'
  else if (active) statusMessage = 'Camera is on. Looking for a face…'

  return (
    <section className="card live-camera" aria-labelledby="camera-heading">
      <div className="live-camera-heading">
        <div className="live-camera-title">
          <p className="eyebrow">On-device preview</p>
          <h2 id="camera-heading">Camera and face landmarks</h2>
        </div>
        <div className="camera-controls">
          <Button appearance="primary" icon={<VideoRegular />} onClick={() => void startSession()} disabled={busy || active}>
            Start camera
          </Button>
          <Button appearance="secondary" icon={<VideoOffRegular />} onClick={stopSession} disabled={!active && !busy}>
            Stop camera
          </Button>
        </div>
      </div>

      <div className="camera-stage" style={{ aspectRatio: videoAspectRatio }}>
        <video
          ref={videoRef}
          className="camera-video"
          autoPlay
          playsInline
          muted
          aria-label="Live camera preview. Video is processed in this browser and is not uploaded."
          onLoadedMetadata={(event) => {
            const video = event.currentTarget
            if (video.videoWidth && video.videoHeight) setVideoAspectRatio(`${video.videoWidth} / ${video.videoHeight}`)
          }}
        />
        <canvas ref={canvasRef} className="camera-landmarks" aria-hidden="true" />
        {!active && !busy && (
          <div className="camera-stage-placeholder">
            <span className="camera-placeholder-icon"><VideoRegular aria-hidden="true" /></span>
            <span>Your camera preview will appear here after you start the camera.</span>
          </div>
        )}
      </div>

      <div className={`camera-status-panel${runtimeError || cameraError ? ' camera-status-error' : ''}`}>
        <p className="camera-status" role="status" aria-live="polite">
          {busy ? <Spinner size="small" aria-hidden="true" /> : runtimeError || cameraError ? <WarningRegular aria-hidden="true" /> : <span className={`camera-status-dot${active ? ' is-active' : ''}`} aria-hidden="true" />}
          <span>{statusMessage}</span>
        </p>
        <p className="muted camera-privacy-note">Video frames are processed locally in this browser. CueCoach does not upload or store camera video.</p>
      </div>
    </section>
  )
}
