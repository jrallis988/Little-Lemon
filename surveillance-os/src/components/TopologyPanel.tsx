import { Cable, Unplug, WifiOff } from 'lucide-react'
import { PORTS } from '../data'
import type { PortId } from '../types'

type Props = {
  wanUnplugged: boolean
  selectedPort: PortId
  latencyMs: number
  inferenceMs: number
  onSelectPort: (id: PortId) => void
  onToggleWan: () => void
}

export function TopologyPanel({
  wanUnplugged,
  selectedPort,
  latencyMs,
  inferenceMs,
  onSelectPort,
  onToggleWan,
}: Props) {
  const selected =
    selectedPort === 'wan'
      ? {
          name: 'WAN uplink',
          role: wanUnplugged ? 'Unplugged — internet outage simulated' : 'Unused in production air-gap',
          ip: wanUnplugged ? '—' : 'dhcp (blocked)',
          mac: '—',
          speed: wanUnplugged ? 'link down' : 'link up / routed nowhere',
        }
      : PORTS.find((p) => p.id === selectedPort)!

  return (
    <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
      <section className="panel p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Local fabric</p>
            <h2 className="mt-1 text-lg font-medium text-[#E6EDF3]">NETGEAR ProSAFE JGS524</h2>
            <p className="mt-1 text-sm text-[#8B949E]">Unmanaged 24-port Gigabit switch · 192.168.50.0/24</p>
          </div>
          <button
            type="button"
            onClick={onToggleWan}
            className={`inline-flex max-w-full items-center gap-2 border px-3 py-2 text-left text-sm transition-colors ${
              wanUnplugged
                ? 'border-[#C4A15A] bg-[#C4A15A]/10 text-[#E6EDF3]'
                : 'border-[#262C36] bg-[#0E1116] text-[#E6EDF3] hover:border-[#3B82A6]'
            }`}
          >
            {wanUnplugged ? <Cable className="h-4 w-4" /> : <Unplug className="h-4 w-4" />}
            {wanUnplugged ? 'Restore WAN cable' : 'Unplug WAN / Simulate Internet Outage'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <div className="border border-[#262C36] bg-[#0E1116] p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="mono text-[11px] text-[#8B949E]">JGS524 · FRONT PANEL</span>
              <span className="mono text-[11px] text-[#3B82A6]">FANLESS · 24× 10/100/1000</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 md:grid-cols-12 md:gap-2">
              {Array.from({ length: 24 }, (_, i) => {
                const port = i + 1
                const mapped = PORTS.find((p) => p.id === port)
                const active = mapped !== undefined
                const selectedNow = selectedPort === port
                return (
                  <button
                    key={port}
                    type="button"
                    onClick={() => mapped && onSelectPort(mapped.id)}
                    disabled={!mapped}
                    title={mapped ? `${mapped.name} · ${mapped.ip}` : `Port ${port} unused`}
                    className={`relative flex h-14 flex-col items-center justify-center border text-[10px] transition-colors sm:h-16 ${
                      selectedNow
                        ? 'border-[#38BDF8] bg-[#38BDF8]/10'
                        : active
                          ? 'border-[#3B82A6] bg-[#161B22] hover:border-[#38BDF8]'
                          : 'cursor-not-allowed border-[#262C36] bg-[#12171e] text-[#4b5563]'
                    }`}
                  >
                    <span
                      className={`mb-1 h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-[#3d9b7a] led-blink' : 'bg-[#2a3340]'
                      }`}
                    />
                    <span className="mono text-[#E6EDF3]">{String(port).padStart(2, '0')}</span>
                    {mapped && <span className="mt-0.5 max-w-[52px] truncate text-[#8B949E]">{mapped.ip.split('.').pop()}</span>}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onSelectPort('wan')}
                className={`flex h-12 items-center gap-3 border px-3 ${
                  selectedPort === 'wan' ? 'border-[#38BDF8] bg-[#38BDF8]/10' : 'border-[#262C36] bg-[#161B22]'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${wanUnplugged ? 'bg-[#C46B6B]' : 'bg-[#C4A15A]'}`} />
                <span className="mono text-xs text-[#E6EDF3]">WAN</span>
                <span className="text-xs text-[#8B949E]">{wanUnplugged ? 'UNPLUGGED' : 'ISOLATED'}</span>
              </button>
              <p className="text-xs text-[#8B949E]">
                Ports 5–24 unused. Production image never opens a default route.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PORTS.map((port) => (
            <button
              key={port.id}
              type="button"
              onClick={() => onSelectPort(port.id)}
              className={`border p-3 text-left transition-colors ${
                selectedPort === port.id ? 'border-[#38BDF8] bg-[#38BDF8]/8' : 'border-[#262C36] bg-[#0E1116] hover:border-[#3B82A6]'
              }`}
            >
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#8B949E]">Port {port.id}</p>
              <p className="mt-1 text-sm text-[#E6EDF3]">{port.name}</p>
              <p className="mono mt-1 text-xs text-[#38BDF8]">{port.ip}</p>
              <p className="mt-1 text-xs text-[#8B949E]">{port.role}</p>
            </button>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <section className="panel p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Selected endpoint</p>
          <h3 className="mt-2 text-base text-[#E6EDF3]">{selected.name}</h3>
          <p className="mt-1 text-sm text-[#8B949E]">{selected.role}</p>
          <dl className="mono mt-4 space-y-2 text-xs">
            <div className="flex justify-between gap-4 border-b border-[#262C36] pb-2">
              <dt className="text-[#8B949E]">ipv4</dt>
              <dd>{selected.ip}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#262C36] pb-2">
              <dt className="text-[#8B949E]">mac</dt>
              <dd>{selected.mac}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#8B949E]">link</dt>
              <dd>{selected.speed}</dd>
            </div>
          </dl>
        </section>

        <section className="panel p-4">
          <div className="flex items-center gap-2">
            {wanUnplugged ? <WifiOff className="h-4 w-4 text-[#C4A15A]" /> : <Cable className="h-4 w-4 text-[#3B82A6]" />}
            <p className="text-sm text-[#E6EDF3]">
              {wanUnplugged ? 'Internet outage in effect' : 'Air-gap holding'}
            </p>
          </div>
          <p className="mt-2 text-sm leading-6 text-[#8B949E]">
            Camera ingest, TensorRT inference, SQLite writes, and terminal alerts stay on the local switch.
            No cloud hop is required for the pipeline.
          </p>
          <dl className="mono mt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#8B949E]">rtsp ingest</dt>
              <dd className="text-[#3d9b7a]">LIVE · {latencyMs.toFixed(1)} ms</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#8B949E]">edge inference</dt>
              <dd className="text-[#3d9b7a]">LOCAL · {inferenceMs.toFixed(1)} ms</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#8B949E]">ws  .20 → .30</dt>
              <dd className="text-[#3d9b7a]">OPEN · sub-second</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#8B949E]">cloud telemetry</dt>
              <dd className="text-[#C46B6B]">DISABLED</dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  )
}
