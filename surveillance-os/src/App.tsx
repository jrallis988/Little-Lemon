import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Check,
  ChevronRight,
  CloudOff,
  Cpu,
  HardDrive,
  Lock,
  Radio,
  Shield,
  X,
} from 'lucide-react'
import { ApertureMark } from './components/ApertureMark'
import { ClearLaneFeed } from './components/ClearLaneFeed'
import { SwiftScanFeed } from './components/SwiftScanFeed'
import { TopologyPanel } from './components/TopologyPanel'
import {
  CLEAR_SPECS,
  SWIFT_SPECS,
  formatClock,
  formatLedgerTime,
  makeRow,
  seedLedger,
} from './data'
import type {
  ClearScenario,
  LedgerRow,
  PortId,
  ProfileId,
  SwiftScenario,
  ViewId,
} from './types'

const SWIFT_TRIGGERS: { id: Exclude<SwiftScenario, 'idle'>; label: string; hint: string }[] = [
  { id: 'missed-scan', label: 'Missed Scan (Pass-Around)', hint: 'Item skirts the scan cone' },
  { id: 'produce-switch', label: 'Produce Switch (4011 vs. Ribeye)', hint: 'PLU 4011 on a steak' },
  { id: 'bob', label: 'Bottom-of-Basket (BOB)', hint: 'Item hidden under the cart' },
]

const CLEAR_TRIGGERS: { id: Exclude<ClearScenario, 'idle'>; label: string; hint: string }[] = [
  { id: 'tag-switch', label: 'Tag Switch ($6.99 vs. Designer Bag)', hint: 'Price label does not match goods' },
  { id: 'sweethearting', label: 'Sweethearting / Under-Ring', hint: 'Item bagged without a scan' },
  { id: 'exit-pushout', label: 'Exit Pushout', hint: 'Cart crosses unpaid exit line' },
]

function StatusChip({
  icon: Icon,
  label,
  value,
  tone = 'steel',
}: {
  icon: typeof Lock
  label: string
  value: string
  tone?: 'steel' | 'ok' | 'warn'
}) {
  const color = tone === 'ok' ? 'text-[#3d9b7a]' : tone === 'warn' ? 'text-[#C4A15A]' : 'text-[#38BDF8]'
  return (
    <div className="flex min-w-0 items-center gap-2 border border-[#262C36] bg-[#0E1116] px-2.5 py-1.5">
      <Icon className={`h-3.5 w-3.5 shrink-0 ${color}`} />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.14em] text-[#8B949E]">{label}</p>
        <p className="mono truncate text-[11px] text-[#E6EDF3]">{value}</p>
      </div>
    </div>
  )
}

export default function App() {
  const [profile, setProfile] = useState<ProfileId>('swift-scan')
  const [view, setView] = useState<ViewId>('operations')
  const [swiftScenario, setSwiftScenario] = useState<SwiftScenario>('idle')
  const [clearScenario, setClearScenario] = useState<ClearScenario>('idle')
  const [rows, setRows] = useState<LedgerRow[]>(() => seedLedger())
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [wanUnplugged, setWanUnplugged] = useState(false)
  const [selectedPort, setSelectedPort] = useState<PortId>(2)
  const [now, setNow] = useState(() => new Date())
  const [latencyMs, setLatencyMs] = useState(11.4)
  const [inferenceMs, setInferenceMs] = useState(14.8)
  const [frames, setFrames] = useState(1284402)
  const [clips, setClips] = useState(14)
  const [replayLeft, setReplayLeft] = useState(0)
  const [staffNote, setStaffNote] = useState('Lane quiet. Waiting on register-zone inference.')
  const nextId = useRef(5)

  const selected = rows.find((row) => row.id === selectedId) ?? null
  const discardedPct = useMemo(() => {
    const kept = clips
    const total = Math.max(frames, 1)
    return Math.min(99.9, ((total - kept) / total) * 100)
  }, [clips, frames])

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 1000)
    const live = window.setInterval(() => {
      setLatencyMs(10.2 + Math.random() * 3.6)
      setInferenceMs(13.1 + Math.random() * 4.2)
      setFrames((n) => n + 28 + Math.floor(Math.random() * 6))
    }, 700)
    return () => {
      window.clearInterval(clock)
      window.clearInterval(live)
    }
  }, [])

  useEffect(() => {
    if (replayLeft <= 0) return
    const t = window.setTimeout(() => setReplayLeft((n) => n - 1), 1000)
    return () => window.clearTimeout(t)
  }, [replayLeft])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelectedId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function append(row: LedgerRow) {
    setRows((prev) => [row, ...prev].slice(0, 40))
  }

  function fireSwift(id: Exclude<SwiftScenario, 'idle'>) {
    setSwiftScenario(id)
    setReplayLeft(3)
    setClips((n) => n + 1)
    const spec = SWIFT_SPECS[id]
    append(makeRow(nextId.current++, 'swift-scan', spec))
  }

  function fireClear(id: Exclude<ClearScenario, 'idle'>) {
    setClearScenario(id)
    setClips((n) => n + 1)
    const spec = CLEAR_SPECS[id]
    setStaffNote(
      id === 'exit-pushout'
        ? 'Exit threshold crossed without tender. Hold discreetly — do not alert the shopper.'
        : 'Cashier verification queued. Prompt stays on the staff terminal.',
    )
    append(makeRow(nextId.current++, 'clear-lane', spec))
  }

  function staffAction(action: 'cashier_verified' | 'manager_override' | 'attendant_called' | 'shopper_rescan') {
    const labels = {
      cashier_verified: 'cashier_verified',
      manager_override: 'manager_override',
      attendant_called: 'attendant_called',
      shopper_rescan: 'shopper_rescanned',
    } as const
    append(
      makeRow(nextId.current++, profile, {
        event_type: action,
        confidence: null,
        action_taken: labels[action],
        extra: { source: 'terminal_ui', shopper_alerted: profile === 'swift-scan' },
      }),
    )
    if (action === 'cashier_verified' || action === 'manager_override') {
      setStaffNote(action === 'manager_override' ? 'Manager override recorded on local ledger.' : 'Cashier marked the lane verified.')
      setClearScenario('idle')
    }
    if (action === 'shopper_rescan' || action === 'attendant_called') {
      setSwiftScenario('idle')
      setReplayLeft(0)
    }
  }

  function toggleWan() {
    const next = !wanUnplugged
    setWanUnplugged(next)
    append(
      makeRow(nextId.current++, 'core', {
        event_type: next ? 'wan_unplugged' : 'wan_restored',
        confidence: null,
        action_taken: next ? 'pipeline_continues_offline' : 'wan_link_isolated',
        extra: { wan: next ? 'down' : 'up_unused', local_rtt_ms: Number(latencyMs.toFixed(1)) },
      }),
    )
  }

  const swiftPrompt =
    swiftScenario === 'idle'
      ? 'Scan items on the platter. Assistance is available if you need it.'
      : 'It looks like an item missed the scanner — please rescan or tap for help'

  return (
    <div className="min-h-screen bg-[#0E1116] text-[#E6EDF3]">
      <header className="border-b border-[#262C36] bg-[#0E1116]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 lg:px-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3">
              <ApertureMark />
              <div>
                <p className="text-[22px] font-medium leading-none tracking-tight">
                  <span className="text-white">Surveillance</span>
                  <span className="text-[#38BDF8]">OS</span>
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">
                  Immutable edge vision appliance
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex border border-[#262C36] bg-[#161B22] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfile('swift-scan')
                    setClearScenario('idle')
                  }}
                  className={`px-3 py-2 text-left transition-colors ${
                    profile === 'swift-scan' ? 'bg-[#0E1116] text-[#E6EDF3] shadow-[inset_0_0_0_1px_#3B82A6]' : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  <span className="block text-sm font-medium">Swift Scan</span>
                  <span className="block text-[11px] text-[#8B949E]">Grocery · Self-Checkout</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfile('clear-lane')
                    setSwiftScenario('idle')
                    setReplayLeft(0)
                  }}
                  className={`px-3 py-2 text-left transition-colors ${
                    profile === 'clear-lane' ? 'bg-[#0E1116] text-[#E6EDF3] shadow-[inset_0_0_0_1px_#3B82A6]' : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  <span className="block text-sm font-medium">Clear Lane</span>
                  <span className="block text-[11px] text-[#8B949E]">Retail · POS Register</span>
                </button>
              </div>
              <div className="mono text-right text-xs text-[#8B949E]">
                <div className="flex items-center justify-end gap-2 text-[#E6EDF3]">
                  <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-[#3d9b7a]" />
                  NODE 192.168.50.20
                </div>
                <div>{formatClock(now)} LOCAL</div>
              </div>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <StatusChip icon={Lock} label="SquashFS" value="Read-Only" />
            <StatusChip
              icon={Radio}
              label="Network"
              value={wanUnplugged ? 'Air-Gapped · WAN down' : 'Air-Gapped (192.168.50.0/24)'}
              tone={wanUnplugged ? 'warn' : 'steel'}
            />
            <StatusChip icon={CloudOff} label="Cloud Telemetry" value="Disabled" />
            <StatusChip icon={Cpu} label="Inference" value="67 TOPS / Local Edge" tone="ok" />
          </div>

          <nav className="flex gap-1 border-b border-[#262C36]">
            {(
              [
                ['operations', 'Operations'],
                ['topology', 'Hardware Topology'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`-mb-px border-b px-3 py-2 text-sm transition-colors ${
                  view === id ? 'border-[#38BDF8] text-[#E6EDF3]' : 'border-transparent text-[#8B949E] hover:text-[#E6EDF3]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-4 px-4 py-4 lg:px-6">
        {wanUnplugged && (
          <div className="flex items-start gap-3 border border-[#C4A15A]/40 bg-[#C4A15A]/8 px-3 py-2.5 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A15A]" />
            <p>
              WAN unplugged. RTSP ingest <span className="mono">{latencyMs.toFixed(1)} ms</span>, inference{' '}
              <span className="mono">{inferenceMs.toFixed(1)} ms</span>, and terminal alerts continue on the local switch.
            </p>
          </div>
        )}

        {view === 'operations' ? (
          <>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
              <section className="panel overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262C36] px-4 py-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">
                      {profile === 'swift-scan' ? 'Overhead platter / bagging' : 'Register zone / exit corridor'}
                    </p>
                    <h2 className="text-sm font-medium">
                      {profile === 'swift-scan' ? 'Swift Scan live inference' : 'Clear Lane live inference'}
                    </h2>
                  </div>
                  <div className="mono flex items-center gap-3 text-[11px] text-[#8B949E]">
                    <span className="inline-flex items-center gap-1.5 text-[#3d9b7a]">
                      <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#3d9b7a]" />
                      LIVE
                    </span>
                    <span>RTSP 192.168.50.40</span>
                    <span>{latencyMs.toFixed(1)} ms</span>
                  </div>
                </div>
                <div className="relative aspect-[16/10] bg-[#0b0e13]">
                  {profile === 'swift-scan' ? (
                    <SwiftScanFeed scenario={swiftScenario} />
                  ) : (
                    <ClearLaneFeed scenario={clearScenario} />
                  )}
                  <div className="feed-scanlines pointer-events-none absolute inset-0" />
                  <div className="feed-vignette pointer-events-none absolute inset-0" />
                  <div className="mono pointer-events-none absolute left-3 top-3 text-[10px] text-[#8B949E]">
                    CAM-0{profile === 'swift-scan' ? '1' : '2'} · 1080p30 · INT8
                  </div>
                </div>
              </section>

              <div className="space-y-4">
                {profile === 'swift-scan' ? (
                  <section className="panel p-4">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Shopper-facing preview</p>
                    <h3 className="mt-1 text-sm font-medium">Self-service prompt</h3>
                    <div className="mt-3 border border-[#262C36] bg-[#0E1116] p-4">
                      <p className="text-sm leading-6 text-[#E6EDF3]">{swiftPrompt}</p>
                      {swiftScenario !== 'idle' && (
                        <div className="mt-4 flex items-center gap-3">
                          <svg width="36" height="36" viewBox="0 0 36 36" className="-rotate-90">
                            <circle cx="18" cy="18" r="14" fill="none" stroke="#262C36" strokeWidth="3" />
                            <circle
                              cx="18"
                              cy="18"
                              r="14"
                              fill="none"
                              stroke="#38BDF8"
                              strokeWidth="3"
                              strokeDasharray="88"
                              strokeDashoffset={((3 - replayLeft) / 3) * 88}
                              className="transition-[stroke-dashoffset] duration-1000 ease-linear"
                            />
                          </svg>
                          <div>
                            <p className="text-xs text-[#8B949E]">3-second replay</p>
                            <p className="mono text-sm text-[#38BDF8]">
                              {replayLeft > 0 ? `${replayLeft}s remaining` : 'Replay complete'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    {swiftScenario !== 'idle' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => staffAction('shopper_rescan')}
                          className="flex-1 border border-[#3B82A6] bg-[#3B82A6]/15 px-3 py-2 text-sm hover:bg-[#3B82A6]/25"
                        >
                          Rescan item
                        </button>
                        <button
                          type="button"
                          onClick={() => staffAction('attendant_called')}
                          className="flex-1 border border-[#262C36] px-3 py-2 text-sm hover:border-[#3B82A6]"
                        >
                          Tap for help
                        </button>
                      </div>
                    )}
                  </section>
                ) : (
                  <section className="panel p-4">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Staff-facing preview</p>
                    <h3 className="mt-1 text-sm font-medium">Discreet cashier terminal</h3>
                    <div className="mt-3 border border-[#262C36] bg-[#0E1116] p-4">
                      <p className="text-sm leading-6">{staffNote}</p>
                      <p className="mt-2 text-xs text-[#8B949E]">Shopper display remains unchanged.</p>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => staffAction('cashier_verified')}
                        className="inline-flex items-center justify-center gap-1.5 border border-[#3B82A6] bg-[#3B82A6]/15 px-3 py-2 text-sm hover:bg-[#3B82A6]/25"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => staffAction('manager_override')}
                        className="inline-flex items-center justify-center gap-1.5 border border-[#262C36] px-3 py-2 text-sm hover:border-[#C4A15A]"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        Manager override
                      </button>
                    </div>
                  </section>
                )}

                <section className="panel p-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Simulate anomaly</p>
                  <div className="mt-3 space-y-2">
                    {(profile === 'swift-scan' ? SWIFT_TRIGGERS : CLEAR_TRIGGERS).map((trigger) => (
                      <button
                        key={trigger.id}
                        type="button"
                        onClick={() =>
                          profile === 'swift-scan'
                            ? fireSwift(trigger.id as Exclude<SwiftScenario, 'idle'>)
                            : fireClear(trigger.id as Exclude<ClearScenario, 'idle'>)
                        }
                        className="flex w-full items-center justify-between border border-[#262C36] bg-[#0E1116] px-3 py-2.5 text-left transition-colors hover:border-[#3B82A6]"
                      >
                        <span>
                          <span className="block text-sm">{trigger.label}</span>
                          <span className="block text-xs text-[#8B949E]">{trigger.hint}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#3B82A6]" />
                      </button>
                    ))}
                  </div>
                </section>

                <section className="panel p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">RAM-to-disk privacy</p>
                    <HardDrive className="h-4 w-4 text-[#3B82A6]" />
                  </div>
                  <p className="mt-2 text-sm">
                    <span className="mono text-[#38BDF8]">99%</span> Frames Discarded in RAM
                    <span className="mono ml-2 text-[11px] text-[#8B949E]">({discardedPct.toFixed(2)}% observed)</span>
                  </p>
                  <div className="mt-3 h-2 overflow-hidden bg-[#0E1116]">
                    <div className="h-full bg-[#3B82A6] transition-all duration-500" style={{ width: `${discardedPct}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#8B949E]">
                    <span>Encrypted Anomaly Clips Stored</span>
                    <span className="mono text-[#E6EDF3]">{clips}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden bg-[#0E1116]">
                    <div
                      className="h-full bg-[#C4A15A] transition-all duration-500"
                      style={{ width: `${Math.max(1.2, 100 - discardedPct)}%` }}
                    />
                  </div>
                  <p className="mono mt-3 text-[11px] text-[#8B949E]">frames_seen {frames.toLocaleString()} · aes-256-gcm at rest</p>
                </section>
              </div>
            </div>

            <section className="panel overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262C36] px-4 py-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Local event pipeline</p>
                  <h2 className="text-sm font-medium">SQLite ledger · /var/lib/surveillanceos/events.db</h2>
                </div>
                <div className="mono flex items-center gap-2 text-[11px] text-[#8B949E]">
                  <Activity className="h-3.5 w-3.5 text-[#3B82A6]" />
                  {rows.length} rows · click to inspect payload
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead className="mono bg-[#0E1116] text-[10px] uppercase tracking-[0.12em] text-[#8B949E]">
                    <tr>
                      {['id', 'timestamp', 'node_ip', 'profile', 'event_type', 'confidence', 'action_taken'].map((col) => (
                        <th key={col} className="px-3 py-2 font-medium">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="mono">
                    {rows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedId(row.id)}
                        className={`cursor-pointer border-t border-[#262C36] transition-colors hover:bg-[#1c232d] ${
                          selectedId === row.id ? 'bg-[#1c232d]' : ''
                        }`}
                      >
                        <td className="px-3 py-2 text-[#38BDF8]">{row.id}</td>
                        <td className="px-3 py-2">{formatLedgerTime(row.timestamp)}</td>
                        <td className="px-3 py-2">{row.node_ip}</td>
                        <td className="px-3 py-2">{row.profile}</td>
                        <td className="px-3 py-2">{row.event_type}</td>
                        <td className="px-3 py-2">{row.confidence === null ? '—' : row.confidence.toFixed(2)}</td>
                        <td className="px-3 py-2 text-[#8B949E]">{row.action_taken}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <TopologyPanel
            wanUnplugged={wanUnplugged}
            selectedPort={selectedPort}
            latencyMs={latencyMs}
            inferenceMs={inferenceMs}
            onSelectPort={setSelectedPort}
            onToggleWan={toggleWan}
          />
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/45" onClick={() => setSelectedId(null)}>
          <aside
            className="drawer-enter flex h-full w-full max-w-md flex-col border-l border-[#262C36] bg-[#161B22]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#262C36] px-4 py-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">WebSocket payload</p>
                <p className="mono text-sm">
                  192.168.50.20 → 192.168.50.30
                </p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="border border-[#262C36] p-1.5 hover:border-[#3B82A6]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <p className="mb-3 text-xs text-[#8B949E]">
                Raw JSON sent over the unmanaged switch. Cloud telemetry remains disabled.
              </p>
              <pre className="mono overflow-x-auto border border-[#262C36] bg-[#0E1116] p-3 text-[11px] leading-5 text-[#E6EDF3]">
                {JSON.stringify(selected.payload, null, 2)}
              </pre>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
