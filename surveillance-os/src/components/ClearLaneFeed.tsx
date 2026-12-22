import type { ClearScenario } from '../types'

type Box = {
  x: number
  y: number
  w: number
  h: number
  label: string
  tone: 'ok' | 'warn' | 'alert'
}

function strokeFor(tone: Box['tone']) {
  if (tone === 'alert') return '#C46B6B'
  if (tone === 'warn') return '#C4A15A'
  return '#38BDF8'
}

function OverlayBox({ box }: { box: Box }) {
  const stroke = strokeFor(box.tone)
  return (
    <g className="box-breathe">
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke={stroke} strokeWidth="1.4" />
      <rect x={box.x} y={box.y - 16} width={Math.max(78, box.label.length * 6.3)} height="14" fill="#0E1116" opacity="0.88" />
      <text x={box.x + 4} y={box.y - 5.5} fill={stroke} fontSize="9" fontFamily="IBM Plex Mono, monospace">
        {box.label}
      </text>
    </g>
  )
}

export function ClearLaneFeed({ scenario }: { scenario: ClearScenario }) {
  const cartX = scenario === 'exit-pushout' ? 612 : scenario === 'idle' ? 248 : 286
  const cartY = scenario === 'exit-pushout' ? 168 : 292

  const boxes: Box[] = [
    { x: 86, y: 168, w: 210, h: 92, label: 'REGISTER  0.98', tone: 'ok' },
    { x: cartX, y: cartY, w: 92, h: 70, label: scenario === 'exit-pushout' ? 'CART EXIT  0.96' : 'CART  0.95', tone: scenario === 'exit-pushout' ? 'alert' : 'ok' },
  ]

  if (scenario === 'tag-switch') {
    boxes.push({ x: 168, y: 188, w: 78, h: 52, label: 'TAG $6.99  0.93', tone: 'warn' })
  }
  if (scenario === 'sweethearting') {
    boxes.push({ x: 118, y: 176, w: 64, h: 70, label: 'CASHIER  0.90', tone: 'warn' })
    boxes.push({ x: 214, y: 198, w: 58, h: 40, label: 'UNRUNG  0.90', tone: 'alert' })
  }

  return (
    <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label="Register and exit corridor camera simulation">
      <rect width="800" height="500" fill="#0b0e13" />
      <rect x="28" y="28" width="744" height="444" rx="8" fill="#12171e" stroke="#262C36" />

      {/* floor lanes */}
      <rect x="48" y="120" width="430" height="300" fill="#10151c" stroke="#262C36" />
      <rect x="500" y="72" width="248" height="356" fill="#0f141b" stroke="#262C36" />
      <text x="56" y="112" fill="#8B949E" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        REGISTER ZONE  CAM-02
      </text>
      <text x="512" y="64" fill="#8B949E" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        EXIT CORRIDOR  CAM-03
      </text>

      {/* register counter */}
      <rect x="86" y="168" width="210" height="92" rx="4" fill="#1a222c" stroke="#3a4554" />
      <rect x="104" y="186" width="70" height="54" rx="3" fill="#0c1218" stroke="#3B82A6" strokeOpacity="0.5" />
      <rect x="188" y="196" width="84" height="18" rx="2" fill="#243040" />
      <text x="188" y="232" fill="#8B949E" fontSize="9" fontFamily="IBM Plex Mono, monospace">
        POS 04
      </text>

      {scenario === 'tag-switch' && (
        <g>
          <rect x="168" y="188" width="78" height="52" rx="3" fill="#2a2430" stroke="#C4A15A" />
          <text x="176" y="210" fill="#e6d3a8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            DESIGNER
          </text>
          <rect x="176" y="218" width="50" height="14" rx="2" fill="#1c232d" stroke="#C4A15A" />
          <text x="182" y="228" fill="#C4A15A" fontSize="8" fontFamily="IBM Plex Mono, monospace">
            $6.99
          </text>
        </g>
      )}

      {scenario === 'sweethearting' && (
        <g>
          <circle cx="150" cy="196" r="12" fill="#2a3340" />
          <rect x="136" y="210" width="28" height="32" rx="4" fill="#243040" />
          <rect x="214" y="198" width="58" height="40" rx="3" fill="#3a2424" stroke="#C46B6B" />
          <text x="222" y="222" fill="#e8b4b4" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            ITEM
          </text>
          <path d="M164 214 H214" stroke="#C4A15A" strokeDasharray="3 3" />
        </g>
      )}

      {/* virtual thresholds */}
      <line x1="72" y1="276" x2="456" y2="276" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="7 5" opacity="0.85" />
      <text x="72" y="270" fill="#38BDF8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
        THRESHOLD  REGISTER
      </text>
      <line x1="528" y1="148" x2="720" y2="148" stroke={scenario === 'exit-pushout' ? '#C46B6B' : '#38BDF8'} strokeWidth="1.2" strokeDasharray="7 5" />
      <text x="528" y="142" fill={scenario === 'exit-pushout' ? '#C46B6B' : '#38BDF8'} fontSize="9" fontFamily="IBM Plex Mono, monospace">
        THRESHOLD  EXIT
      </text>

      {/* trajectory */}
      <path
        className="traj-dash"
        d={
          scenario === 'exit-pushout'
            ? 'M292 328 C 380 328, 470 280, 560 220 S 640 190, 656 198'
            : 'M180 360 C 230 350, 260 340, 292 328'
        }
        fill="none"
        stroke={scenario === 'exit-pushout' ? '#C46B6B' : '#3B82A6'}
        strokeWidth="1.6"
      />
      <circle cx="180" cy="360" r="3" fill="#3B82A6" />
      <circle cx={scenario === 'exit-pushout' ? 656 : 292} cy={scenario === 'exit-pushout' ? 198 : 328} r="3.5" fill={scenario === 'exit-pushout' ? '#C46B6B' : '#38BDF8'} />

      {/* cart */}
      <g transform={`translate(${cartX} ${cartY})`}>
        <rect width="92" height="70" rx="5" fill="#141a22" stroke="#3a4554" />
        <rect x="10" y="12" width="72" height="40" rx="3" fill="#0e1319" />
        <circle cx="18" cy="62" r="5" fill="#2a3340" />
        <circle cx="74" cy="62" r="5" fill="#2a3340" />
      </g>

      {boxes.map((box) => (
        <OverlayBox key={box.label} box={box} />
      ))}
    </svg>
  )
}
