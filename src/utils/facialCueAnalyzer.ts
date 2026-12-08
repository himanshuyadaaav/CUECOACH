import type { Category } from '@mediapipe/tasks-vision'

export interface FacialCueDescription {
  id: string
  label: string
  description: string
}

const MOVEMENT_THRESHOLD = 0.35

/** Describes visible movement scores only; these are not emotion labels. */
export function analyzeFacialCues(categories: readonly Category[]): FacialCueDescription[] {
  const scores = new Map(categories.map(({ categoryName, score }) => [categoryName, score]))
  const score = (name: string) => scores.get(name) ?? 0
  const average = (...names: string[]) => names.reduce((total, name) => total + score(name), 0) / names.length
  const cues: FacialCueDescription[] = []

  if (score('jawOpen') >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'mouth-open', label: 'Mouth movement', description: 'The mouth appears open.' })
  }

  const browUp = Math.max(score('browInnerUp'), score('browOuterUpLeft'), score('browOuterUpRight'))
  const browDown = average('browDownLeft', 'browDownRight')
  if (browUp >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'brow-raised', label: 'Eyebrow movement', description: 'One or both eyebrows appear raised.' })
  } else if (browDown >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'brow-lowered', label: 'Eyebrow movement', description: 'One or both eyebrows appear lowered.' })
  }

  const eyesWide = average('eyeWideLeft', 'eyeWideRight')
  const eyesBlinking = average('eyeBlinkLeft', 'eyeBlinkRight')
  if (eyesWide >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'eyes-open', label: 'Eye movement', description: 'The eyes appear more open.' })
  } else if (eyesBlinking >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'eyes-blink', label: 'Eye movement', description: 'One or both eyes appear partly closed or blinking.' })
  }

  const smileMovement = average('mouthSmileLeft', 'mouthSmileRight')
  const frownMovement = average('mouthFrownLeft', 'mouthFrownRight')
  if (smileMovement >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'mouth-corners-up', label: 'Mouth-corner movement', description: 'The mouth corners show upward movement.' })
  } else if (frownMovement >= MOVEMENT_THRESHOLD) {
    cues.push({ id: 'mouth-corners-down', label: 'Mouth-corner movement', description: 'The mouth corners show downward movement.' })
  }

  return cues
}
