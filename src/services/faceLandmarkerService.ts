import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

// Keep the pinned CDN version in sync with @mediapipe/tasks-vision in package.json.
const MEDIAPIPE_WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/wasm'
const FACE_LANDMARKER_MODEL = '/models/face_landmarker.task'

export async function createFaceLandmarker(): Promise<FaceLandmarker> {
  let vision
  try {
    vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT)
  } catch (error) {
    throw new Error(
      'MediaPipe could not load its WebAssembly runtime. Check your internet connection and allow access to jsDelivr, then try again.',
      { cause: error },
    )
  }

  try {
    return await FaceLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: false,
    })
  } catch (error) {
    throw new Error(
      'The Face Landmarker model could not be loaded from /models/face_landmarker.task. Confirm the model asset is available and try again.',
      { cause: error },
    )
  }
}
