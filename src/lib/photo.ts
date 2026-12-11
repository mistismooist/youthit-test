import stampMark from '../assets/write/stamp-mark.svg'
import exifr from 'exifr'
import { stampLines } from '../store'

// Certification photos are framed 335 × 393 in the design.
export const PHOTO_ASPECT = 335 / 393
const OUT_W = 1005 // 3× of 335

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = reject
    r.readAsDataURL(file)
  })
}

/** Draw a source (image or video frame) cropped to the certification frame, optionally with the timestamp. */
export async function composePhoto(
  source: CanvasImageSource & { width?: number; height?: number },
  srcW: number,
  srcH: number,
  stampTime: number | null,
): Promise<string> {
  const outW = OUT_W
  const outH = Math.round(OUT_W / PHOTO_ASPECT)
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')!

  // object-fit: cover
  const scale = Math.max(outW / srcW, outH / srcH)
  const dw = srcW * scale
  const dh = srcH * scale
  ctx.drawImage(source, (outW - dw) / 2, (outH - dh) / 2, dw, dh)

  if (stampTime != null) await drawStamp(ctx, outW, outH, stampTime)
  return canvas.toDataURL('image/jpeg', 0.85)
}

/** Timestamp spec from Figma (frame 335×393): left 20px, mark 20×11, text Body/2/med white, bottom aligned at y≈385. */
async function drawStamp(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const u = w / 335
  const [l1, l2] = stampLines(t)
  // Figma: mark at y 314, line 1 box y 329, line 2 box y 352 (21px lines) in a 335×393 frame
  const v = h / 393
  const left = 20 * u
  const textSize = 14 * u
  const markY = 314 * v
  const line1Y = (329 + 16) * v
  const line2Y = (352 + 16) * v

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.25)'
  ctx.shadowBlur = 4 * u
  try {
    const mark = await loadImage(stampMark)
    ctx.drawImage(mark, left, markY, 20 * u, 11 * u)
  } catch {
    /* mark is decorative */
  }
  ctx.fillStyle = '#ffffff'
  ctx.font = `500 ${textSize}px 'Noto Sans KR', sans-serif`
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(l1, left, line1Y)
  ctx.fillText(l2, left, line2Y)
  ctx.restore()
}

/**
 * 사진 속 메타데이터(EXIF)의 촬영 시각. 없으면 null.
 * DateTimeOriginal → CreateDate 순으로 확인 (JPEG, HEIC, PNG, WebP).
 */
export async function readTakenAt(file: File): Promise<number | null> {
  try {
    const tags = await exifr.parse(file, { pick: ['DateTimeOriginal', 'CreateDate'] })
    const d: unknown = tags?.DateTimeOriginal ?? tags?.CreateDate
    if (d instanceof Date && !isNaN(d.getTime())) return d.getTime()
    return null
  } catch {
    return null
  }
}
