import type { InferenceSession } from 'onnxruntime-web/wasm'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'
import { EXPRESSION_LABELS, type ExpressionClassificationResult, type ExpressionLabel } from '../types/expression'
import type { NormalizedLandmark } from '@mediapipe/tasks-vision'

const MODEL_URL = '/models/emotion-ferplus-8.onnx'
const INPUT_WIDTH = 64
const INPUT_HEIGHT = 64
const FACE_MARGIN = 0.2

type OnnxRuntime = typeof import('onnxruntime-web/wasm')

let runtimePromise: Promise<OnnxRuntime> | null = null
let sessionPromise: Promise<InferenceSession> | null = null

function loadRuntime(): Promise<OnnxRuntime> {
  if (!runtimePromise) {
    runtimePromise = import('onnxruntime-web/wasm')
      .then((ort) => {
        // Vite serves this explicit asset URL in dev and production, where ORT's
        // default path relative to its dependency bundle does not resolve.
        ort.env.wasm.wasmPaths = { wasm: wasmUrl }
        return ort
      })
      .catch((error: unknown) => {
        runtimePromise = null
        throw error
      })
  }
  return runtimePromise
}

function validateModelContract(session: InferenceSession): { inputName: string; outputName: string } {
  const input = session.inputMetadata[0]
  const output = session.outputMetadata[0]
  const expectedInputShape = [1, 1, INPUT_HEIGHT, INPUT_WIDTH]
  const expectedOutputShape = [1, EXPRESSION_LABELS.length]

  if (session.inputNames.length !== 1 || !input || !input.isTensor || input.type !== 'float32'
    || input.shape.length !== expectedInputShape.length
    || input.shape.some((dimension, index) => dimension !== expectedInputShape[index])) {
    throw new Error('The FER+ model input contract is not the expected float32 1×1×64×64 tensor.')
  }

  if (session.outputNames.length !== 1 || !output || !output.isTensor || output.type !== 'float32'
    || output.shape.length !== expectedOutputShape.length
    || output.shape.some((dimension, index) => dimension !== expectedOutputShape[index])) {
    throw new Error('The FER+ model output contract is not the expected float32 1×8 tensor.')
  }

  return { inputName: input.name, outputName: output.name }
}

/** Load and validate the local model once. Concurrent first calls share the same promise. */
export function loadExpressionClassifier(): Promise<InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = loadRuntime()
      .then((ort) => ort.InferenceSession.create(MODEL_URL, { executionProviders: ['wasm'] }))
      .then((session) => {
        try {
          validateModelContract(session)
          return session
        } catch (error) {
          void session.release()
          throw error
        }
      })
      .catch((error: unknown) => {
        sessionPromise = null
        throw new Error(
          error instanceof Error
            ? `The local expression model could not be initialized: ${error.message}`
            : 'The local expression model could not be initialized. Check that /models/emotion-ferplus-8.onnx is available.',
          { cause: error },
        )
      })
  }
  return sessionPromise
}

/** Create a square, margin-padded face crop from the current video frame as raw grayscale pixels. */
export function createFaceInput(video: HTMLVideoElement, landmarks: readonly NormalizedLandmark[]): Float32Array | null {
  const videoWidth = video.videoWidth
  const videoHeight = video.videoHeight
  if (videoWidth < 16 || videoHeight < 16 || landmarks.length === 0) return null
  if (landmarks.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) return null

  const xs = landmarks.map(({ x }) => x * videoWidth)
  const ys = landmarks.map(({ y }) => y * videoHeight)
  const left = Math.max(0, Math.min(...xs))
  const right = Math.min(videoWidth, Math.max(...xs))
  const top = Math.max(0, Math.min(...ys))
  const bottom = Math.min(videoHeight, Math.max(...ys))
  const faceWidth = right - left
  const faceHeight = bottom - top
  if (faceWidth < 8 || faceHeight < 8) return null

  const cropSize = Math.min(Math.min(videoWidth, videoHeight), Math.max(faceWidth, faceHeight) * (1 + FACE_MARGIN * 2))
  if (cropSize < 16) return null
  const centerX = (left + right) / 2
  const centerY = (top + bottom) / 2
  const sourceX = Math.max(0, Math.min(videoWidth - cropSize, centerX - cropSize / 2))
  const sourceY = Math.max(0, Math.min(videoHeight - cropSize, centerY - cropSize / 2))

  const canvas = document.createElement('canvas')
  canvas.width = INPUT_WIDTH
  canvas.height = INPUT_HEIGHT
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null

  context.drawImage(video, sourceX, sourceY, cropSize, cropSize, 0, 0, INPUT_WIDTH, INPUT_HEIGHT)
  const { data } = context.getImageData(0, 0, INPUT_WIDTH, INPUT_HEIGHT)
  const grayscale = new Float32Array(INPUT_WIDTH * INPUT_HEIGHT)
  for (let pixel = 0; pixel < grayscale.length; pixel += 1) {
    const offset = pixel * 4
    // FER+ expects one grayscale channel. Keep raw 0–255 pixel values as in its model card.
    grayscale[pixel] = 0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2]
  }
  return grayscale
}

function stableSoftmax(logits: readonly number[]): number[] {
  const max = Math.max(...logits)
  const exponentials = logits.map((value) => Math.exp(value - max))
  const total = exponentials.reduce((sum, value) => sum + value, 0)
  if (!Number.isFinite(total) || total <= 0) throw new Error('The expression model returned invalid scores.')
  return exponentials.map((value) => value / total)
}

export async function classifyFace(input: Float32Array): Promise<ExpressionClassificationResult> {
  if (input.length !== INPUT_WIDTH * INPUT_HEIGHT) {
    throw new Error('The face crop is incomplete. Reposition your face and try again.')
  }

  const session = await loadExpressionClassifier()
  const { inputName, outputName } = validateModelContract(session)
  const ort = await loadRuntime()
  const inputTensor = new ort.Tensor('float32', input, [1, 1, INPUT_HEIGHT, INPUT_WIDTH])
  const output = (await session.run({ [inputName]: inputTensor }))[outputName]
  if (!output || !(output.data instanceof Float32Array) || output.data.length !== EXPRESSION_LABELS.length) {
    throw new Error('The expression model returned an unexpected output tensor.')
  }

  const normalizedScores = stableSoftmax(Array.from(output.data))
  const bestIndex = normalizedScores.reduce((best, score, index) => score > normalizedScores[best] ? index : best, 0)
  const scores = Object.fromEntries(EXPRESSION_LABELS.map((label, index) => [label, normalizedScores[index]])) as Record<ExpressionLabel, number>

  return {
    label: EXPRESSION_LABELS[bestIndex],
    score: normalizedScores[bestIndex] ?? null,
    scores,
    source: 'model',
    timestamp: new Date().toISOString(),
  }
}
