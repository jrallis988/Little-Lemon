import type { SwiftScenario } from '../types'

type Box = {
  x: number
  y: number
  w: number
  h: number
  label: string
  tone: 'ok' | 'warn' | 'alert'
}

function boxStroke(tone: Box['tone']) {
  if (tone === 'alert') return '#C46B6B'
  if (tone === 'warn') return '#C4A15A'
  return '#38BDF8'
}

function OverlayBox({ box }: { box: Box }) {
  const stroke = boxStroke(box.tone)
  const tick = 8
  return (
    <g className="box-breathe">
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke={stroke} strokeWidth="1.4" />
      <path
        d={`M${box.x} ${box.y + tick} V${box.y} H${box.x + tick} M${box.x + box.w - tick} ${box.y} H${box.x + box.w} V${box.y + tick} M${box.x} ${box.y + box.h - tick} V${box.y + box.h} H${box.x + tick} M${box.x + box.w - tick} ${box.y + box.h} H${box.x + box.w} V${box.y + box.h - tick}`}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
      />
      <rect x={box.x} y={box.y - 16} width={Math.max(72, box.label.length * 6.4)} height="14" fill="#0E1116" opacity="0.88" />
      <text x={box.x + 4} y={box.y - 5.5} fill={stroke} fontSize="9" fontFamily="IBM Plex Mono, monospace">
        {box.label}
      </text>
    </g>
  )
}

export function SwiftScanFeed({ scenario }: { scenario: SwiftScenario }) {
  const boxes: Box[] = [
    { x: 78, y: 318, w: 168, h: 118, label: 'CART  0.97', tone: 'ok' },
    { x: 292, y: 168, w: 196, h: 132, label: 'SCAN CONE  0.99', tone: 'ok' },
    { x: 548, y: 214, w: 148, h: 96, label: 'SCALE  0.98', tone: 'ok' },
  ]

  if (scenario === 'idle') {
    boxes.push({ x: 318, y: 196, w: 54, h: 42, label: 'SKU 0412', tone: 'ok' })
    boxes.push({ x: 392, y: 214, w: 48, h: 36, label: 'SKU 2201', tone: 'ok' })
  }
  if (scenario === 'missed-scan') {
    boxes.push({ x: 214, y: 188, w: 62, h: 48, label: 'PASS-AROUND  0.94', tone: 'alert' })
  }
  if (scenario === 'produce-switch') {
    boxes.push({ x: 336, y: 188, w: 78, h: 58, label: '4011→RIBEYE  0.89', tone: 'warn' })
  }
  if (scenario === 'bob') {
    boxes.push({ x: 108, y: 392, w: 86, h: 36, label: 'BOB ITEM  0.92', tone: 'alert' })
  }

  return (
    <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label="Overhead self-checkout camera simulation">
      <defs>
        <linearGradient id="platter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a222c" />
          <stop offset="100%" stopColor="#12171e" />
        </linearGradient>
        <pattern id="metal" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="#262C36" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="800" height="500" fill="#0b0e13" />
      <rect x="36" y="36" width="728" height="428" rx="8" fill="url(#platter)" stroke="#262C36" />
      <rect x="36" y="36" width="728" height="428" rx="8" fill="url(#metal)" opacity="0.45" />

      {/* bagging well */}
      <rect x="528" y="188" width="188" height="148" rx="6" fill="#10151c" stroke="#2d3642" />
      <rect x="548" y="214" width="148" height="96" rx="4" fill="#0c1016" stroke="#3B82A6" strokeOpacity="0.45" />
      <text x="528" y="178" fill="#8B949E" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        BAGGING SCALE  1.84 kg
      </text>
      <rect x="572" y="246" width="46" height="32" rx="3" fill="#243040" />
      <rect x="628" y="252" width="40" height="28" rx="3" fill="#2a3848" />

      {/* scan window */}
      <rect x="292" y="168" width="196" height="132" rx="4" fill="#0a1218" stroke="#3B82A6" />
      <rect x="304" y="180" width="172" height="108" fill="#071018" />
      <g className="scan-sweep">
        <rect x="304" y="180" width="172" height="2" fill="#38BDF8" opacity="0.7" />
      </g>
      <text x="292" y="132" fill="#8B949E" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        PLATTER CAM-01
      </text>

      {/* scan cone trapezoid */}
      <path d="M318 176 L462 176 L488 292 L292 292 Z" fill="rgba(56,189,248,0.05)" stroke="#3B82A6" strokeOpacity="0.35" />

      {/* items on platter */}
      {scenario !== 'produce-switch' && (
        <>
          <rect x="318" y="196" width="54" height="42" rx="3" fill="#2c3a32" stroke="#3d5346" />
          <text x="324" y="221" fill="#9fb3a6" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            MILK
          </text>
        </>
      )}
      {scenario === 'produce-switch' ? (
        <>
          <ellipse cx="374" cy="218" rx="34" ry="22" fill="#6b2a2a" stroke="#8a3d3d" />
          <text x="348" y="222" fill="#f0d0d0" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            RIBEYE
          </text>
          <rect x="348" y="248" width="54" height="14" rx="2" fill="#1c232d" stroke="#C4A15A" />
          <text x="354" y="258" fill="#C4A15A" fontSize="8" fontFamily="IBM Plex Mono, monospace">
            PLU 4011
          </text>
        </>
      ) : (
        <>
          <rect x="392" y="214" width="48" height="36" rx="3" fill="#3a3424" stroke="#5a4e32" />
          <text x="400" y="236" fill="#cbb98a" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            BREAD
          </text>
        </>
      )}

      {scenario === 'missed-scan' && (
        <g>
          <rect x="214" y="188" width="62" height="48" rx="3" fill="#3a2424" stroke="#C46B6B" />
          <text x="222" y="216" fill="#e8b4b4" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            SOAP
          </text>
          <path d="M276 212 C 292 212, 292 230, 304 230" fill="none" stroke="#C46B6B" strokeDasharray="3 3" />
        </g>
      )}

      {/* cart */}
      <rect x="78" y="318" width="168" height="118" rx="6" fill="#141a22" stroke="#3a4554" />
      <rect x="90" y="332" width="144" height="78" rx="3" fill="#0e1319" stroke="#2a3340" />
      <circle cx="98" cy="430" r="7" fill="#2a3340" />
      <circle cx="226" cy="430" r="7" fill="#2a3340" />
      <rect x="108" y="344" width="36" height="24" rx="2" fill="#243040" />
      <rect x="152" y="350" width="42" height="28" rx="2" fill="#2a3848" />
      <text x="90" y="456" fill="#8B949E" fontSize="10" fontFamily="IBM Plex Mono, monospace">
        LANE A
      </text>

      {scenario === 'bob' && (
        <g>
          <rect x="108" y="392" width="86" height="36" rx="3" fill="#3a2424" stroke="#C46B6B" strokeDasharray="4 3" />
          <text x="118" y="414" fill="#e8b4b4" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            UNDER CART
          </text>
        </g>
      )}

      {boxes.map((box) => (
        <OverlayBox key={box.label} box={box} />
      ))}
    </svg>
  )
}
