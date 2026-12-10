import shape from '../assets/home/tmi-shape.svg'
import vector from '../assets/home/tmi-vector.svg'
import exclude from '../assets/home/tmi-exclude.svg'
import star from '../assets/home/star6.svg'

/*
 * "TMI 프로젝트" illustration (Figma 3471:54353), rebuilt from its SVG parts.
 * Each part is centred in its Figma bounding box and rotated by the Figma angle.
 */
type Part = { left: number; top: number; w: number; h: number; iw: number; ih: number; rot: number; src?: string; bg?: string; radius?: number }
const parts: Part[] = [
  { left: -0.05, top: 61.35, w: 26.95, h: 27.65, iw: 23.44, ih: 24.28, rot: 8.98, src: shape },
  { left: 37.86, top: 72.25, w: 7.92, h: 11.1, iw: 4.6, ih: 10.12, rot: -21.02, bg: '#5185ee', radius: 919 },
  { left: 54.45, top: 67.42, w: 7.92, h: 11.1, iw: 4.6, ih: 10.12, rot: -21.02, bg: '#5185ee', radius: 919 },
  { left: 9.1, top: 8.48, w: 82.56, h: 81.83, iw: 72.3, ih: 71.41, rot: 8.98, src: vector },
  { left: 65.83, top: 2.38, w: 29.44, h: 29.44, iw: 29.44, ih: 29.44, rot: 0, src: exclude },
]

export default function TmiIllust({ style }: { style?: React.CSSProperties }) {
  return (
    <div style={{ position: 'absolute', width: 101, height: 92, ...style }} aria-hidden>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 92, height: 92, overflow: 'hidden' }}>
        {parts.map((p, i) => (
          <div
            key={i}
            style={{ position: 'absolute', left: p.left, top: p.top, width: p.w, height: p.h, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {p.src ? (
              <img src={p.src} alt="" style={{ width: p.iw, height: p.ih, flex: 'none', transform: `rotate(${p.rot}deg)` }} />
            ) : (
              <div style={{ width: p.iw, height: p.ih, flex: 'none', background: p.bg, borderRadius: p.radius, transform: `rotate(${p.rot}deg)` }} />
            )}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 84.02, top: 31.02, width: 16.47, height: 16.47, display: 'grid', placeItems: 'center' }}>
        <img src={star} alt="" style={{ width: 14, height: 14, transform: 'rotate(11.28deg)' }} />
      </div>
    </div>
  )
}
