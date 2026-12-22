import { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CloudOff,
  CreditCard,
  Lock,
  Monitor,
  Printer,
  ScanBarcode,
  Shield,
  Unplug,
  Wallet,
} from 'lucide-react'
import { ApertureMark } from './components/ApertureMark'
import { RegisterShift } from './components/RegisterShift'
import { WelcomeScreen } from './components/WelcomeScreen'
import type { CheckState, LedgerEvent, PeripheralId, StageId } from './types'

const STAGES = [
  { id: 0 as StageId, label: 'Seal check', detail: 'Power-on integrity' },
  { id: 1 as StageId, label: 'Lane identity', detail: 'Profile lock' },
  { id: 2 as StageId, label: 'Local fabric', detail: 'Offline readiness' },
  { id: 3 as StageId, label: 'Peripherals', detail: 'Device handshake' },
  { id: 4 as StageId, label: 'Security seal', detail: 'Reset guard' },
  { id: 5 as StageId, label: 'Live shift', detail: 'Handoff' },
]

const SEAL_CHECKS = [
  { id: 'power', label: 'Power rail stable', hint: 'Appliance POST complete' },
  { id: 'tpm', label: 'TPM 2.0 present', hint: 'Attestation key sealed' },
  { id: 'secure', label: 'Secure Boot verified', hint: 'Signed boot chain intact' },
  { id: 'squash', label: 'SquashFS integrity', hint: 'Read-only base image matched' },
  { id: 'sqlite', label: 'SQLite ledger ready', hint: '/var/lib/clearlane/events.db' },
]

const NET_CHECKS = [
  { id: 'eth', label: 'Ethernet link', hint: '192.168.50.30 · 1000BASE-T' },
  { id: 'rtsp', label: 'RTSP camera reachable', hint: 'Edge node 192.168.50.20 → 192.168.50.40' },
  { id: 'cloud', label: 'Cloud Telemetry: Disabled', hint: 'No default route on this image' },
]

const PERIPHERALS: { id: PeripheralId; label: string; hint: string; icon: typeof ScanBarcode }[] = [
  { id: 'scanner', label: 'Barcode scanner', hint: 'USB HID · lane wand', icon: ScanBarcode },
  { id: 'emv', label: 'EMV / NFC reader', hint: 'Contact + tap ready', icon: CreditCard },
  { id: 'printer', label: 'Receipt printer', hint: '80 mm thermal', icon: Printer },
  { id: 'drawer', label: 'Cash drawer', hint: 'Kick pulse armed', icon: Wallet },
  { id: 'screens', label: 'Dual-screen routing', hint: 'Staff + customer surfaces', icon: Monitor },
]

function nowStamp() {
  return new Date().toLocaleTimeString('en-US', { hour12: false })
}

function CheckRow({
  label,
  hint,
  state,
}: {
  label: string
  hint: string
  state: CheckState
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#262C36] py-3 last:border-b-0">
      <div>
        <p className="text-sm text-[#E6EDF3]">{label}</p>
        <p className="mono mt-1 text-[11px] text-[#8B949E]">{hint}</p>
      </div>
      <span
        className={`mono mt-0.5 text-[11px] uppercase tracking-[0.12em] ${
          state === 'pass' ? 'text-[#3d9b7a]' : state === 'running' ? 'text-[#38BDF8]' : 'text-[#8B949E]'
        }`}
      >
        {state === 'pass' ? 'Pass' : state === 'running' ? 'Checking' : 'Waiting'}
      </span>
    </div>
  )
}

export default function App() {
  const [stage, setStage] = useState<StageId>(0)
  const [powered, setPowered] = useState(false)
  const [sealIndex, setSealIndex] = useState(-1)
  const [laneId, setLaneId] = useState('LANE-04')
  const [location, setLocation] = useState('Store 118 · Front register')
  const [profileSealed, setProfileSealed] = useState(false)
  const [netIndex, setNetIndex] = useState(-1)
  const [periIndex, setPeriIndex] = useState(-1)
  const [pin, setPin] = useState('')
  const [pinConfirm, setPinConfirm] = useState('')
  const [resetAck, setResetAck] = useState(false)
  const [settingsLocked, setSettingsLocked] = useState(false)
  const [wanOutage, setWanOutage] = useState(false)
  const [shiftLocked, setShiftLocked] = useState(false)
  const [registerMounted, setRegisterMounted] = useState(false)
  const [events, setEvents] = useState<LedgerEvent[]>([
    { id: 1, time: nowStamp(), type: 'shift_open', action: 'ledger_ready' },
  ])
  const [unlockPin, setUnlockPin] = useState('')
  const [unlockError, setUnlockError] = useState(false)
  const [showUnlock, setShowUnlock] = useState(false)
  const [welcomed, setWelcomed] = useState(false)

  const sealDone = sealIndex >= SEAL_CHECKS.length && powered
  const netDone = netIndex >= NET_CHECKS.length
  const periDone = periIndex >= PERIPHERALS.length
  const pinReady = pin.length >= 4 && pin === pinConfirm
  const securityDone = pinReady && resetAck && settingsLocked
  const maxStage: StageId = securityDone ? 5 : periDone ? 4 : netDone ? 3 : profileSealed ? 2 : sealDone ? 1 : 0

  const canAdvance = useMemo(() => {
    if (stage === 0) return sealDone
    if (stage === 1) return profileSealed && laneId.trim().length > 0 && location.trim().length > 0
    if (stage === 2) return netDone
    if (stage === 3) return periDone
    if (stage === 4) return securityDone
    return false
  }, [stage, sealDone, profileSealed, laneId, location, netDone, periDone, securityDone])

  useEffect(() => {
    if (!powered || sealIndex >= SEAL_CHECKS.length) return
    const t = window.setTimeout(() => setSealIndex((n) => n + 1), sealIndex < 0 ? 500 : 700)
    return () => window.clearTimeout(t)
  }, [powered, sealIndex])

  useEffect(() => {
    if (stage !== 2 || netIndex >= NET_CHECKS.length) return
    const t = window.setTimeout(() => setNetIndex((n) => n + 1), netIndex < 0 ? 400 : 650)
    return () => window.clearTimeout(t)
  }, [stage, netIndex])

  useEffect(() => {
    if (stage !== 3 || periIndex >= PERIPHERALS.length) return
    const t = window.setTimeout(() => setPeriIndex((n) => n + 1), periIndex < 0 ? 350 : 550)
    return () => window.clearTimeout(t)
  }, [stage, periIndex])

  function go(next: StageId) {
    if (next > maxStage) return
    if (next === 5) setRegisterMounted(true)
    setStage(next)
  }

  function sealSecurity() {
    if (!pinReady || !resetAck) return
    setSettingsLocked(true)
  }

  function pushLedger(type: string, action: string) {
    setEvents((prev) => [{ id: prev.length + 1, time: nowStamp(), type, action }, ...prev])
  }

  function tryUnlock() {
    if (unlockPin === pin && pin.length >= 4) {
      setShiftLocked(false)
      setShowUnlock(false)
      setUnlockPin('')
      setUnlockError(false)
      setStage(5)
      return
    }
    setUnlockError(true)
  }

  if (!welcomed) {
    return <WelcomeScreen onBegin={() => setWelcomed(true)} />
  }

  return (
    <div className="min-h-screen bg-[#0E1116] text-[#E6EDF3]">
      {!shiftLocked && (
      <>
      <header className="border-b border-[#262C36]">
        <div className={`mx-auto flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-6 ${stage === 5 ? 'max-w-[1600px]' : 'max-w-6xl'}`}>
          <div className="flex items-center gap-3">
            <ApertureMark />
            <div>
              <p className="text-[22px] font-medium leading-none tracking-tight text-white">Clear Lane</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">
                SurveillanceOS · Retail Edition
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWanOutage((v) => !v)}
              className={`inline-flex items-center gap-2 border px-3 py-2 text-sm ${
                wanOutage ? 'border-[#C4A15A] bg-[#C4A15A]/10' : 'border-[#262C36] hover:border-[#3B82A6]'
              }`}
            >
              <Unplug className="h-4 w-4" />
              {wanOutage ? 'Restore WAN' : 'Simulate WAN Outage'}
            </button>
            <button
              type="button"
              disabled={stage !== 5}
              onClick={() => setShiftLocked(true)}
              className="inline-flex items-center gap-2 border border-[#3B82A6] bg-[#3B82A6]/15 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:border-[#262C36] disabled:bg-transparent disabled:text-[#8B949E]"
            >
              <Lock className="h-4 w-4" />
              Lock for Shift
            </button>
          </div>
        </div>
      </header>

      {wanOutage && (
        <div className="border-b border-[#C4A15A]/30 bg-[#C4A15A]/8 px-4 py-2.5 text-sm lg:px-6">
          <div className={`mx-auto ${stage === 5 ? 'max-w-[1600px]' : 'max-w-6xl'}`}>
            WAN outage simulated. Local Ethernet, RTSP ingest, and cashier alerts continue on 192.168.50.0/24.
          </div>
        </div>
      )}

      <div
        className={`mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-6 ${
          stage === 5 ? 'hidden' : ''
        }`}
      >
        <aside className="panel h-fit p-3">
          <p className="px-2 pb-2 text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">First boot</p>
          <ol className="space-y-1">
            {STAGES.map((item) => {
              const active = item.id === stage
              const done = item.id < stage
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => go(item.id)}
                    disabled={item.id > maxStage}
                    className={`flex w-full items-start gap-3 px-2 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      active ? 'bg-[#0E1116] shadow-[inset_0_0_0_1px_#3B82A6]' : 'hover:bg-[#0E1116]'
                    }`}
                  >
                    <span
                      className={`mono mt-0.5 text-[11px] ${
                        active ? 'text-[#38BDF8]' : done ? 'text-[#3d9b7a]' : 'text-[#8B949E]'
                      }`}
                    >
                      {String(item.id + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <span className="block text-sm">{item.label}</span>
                      <span className="block text-[11px] text-[#8B949E]">{item.detail}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </aside>

        <main className={`rise-in ${stage === 5 ? '' : 'panel min-h-[560px] p-5 sm:p-7'}`}>
          {stage === 0 && (
            <section>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Stage 01</p>
              <h1 className="mt-2 text-2xl font-medium tracking-tight">Power-on and seal check</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B949E]">
                Clear Lane starts from a signed, read-only image. Confirm the appliance is intact before any lane
                identity is written.
              </p>

              {!powered ? (
                <div className="mt-10 flex flex-col items-center justify-center py-10">
                  <button
                    type="button"
                    onClick={() => {
                      setPowered(true)
                      setSealIndex(-1)
                    }}
                    className="power-ring flex h-24 w-24 items-center justify-center rounded-full border border-[#3B82A6] bg-[#0E1116] text-sm text-[#E6EDF3]"
                  >
                    Power
                  </button>
                  <p className="mt-5 text-sm text-[#8B949E]">Press to begin the seal check.</p>
                </div>
              ) : (
                <div className="mt-8">
                  {SEAL_CHECKS.map((check, index) => (
                    <CheckRow
                      key={check.id}
                      label={check.label}
                      hint={check.hint}
                      state={index < sealIndex ? 'pass' : index === sealIndex ? 'running' : 'idle'}
                    />
                  ))}
                  {sealDone && (
                    <p className="mt-4 text-sm text-[#3d9b7a]">Seal intact. The appliance is ready for lane identity.</p>
                  )}
                </div>
              )}
            </section>
          )}

          {stage === 1 && (
            <section>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Stage 02</p>
              <h1 className="mt-2 text-2xl font-medium tracking-tight">Lane identity and profile lock</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B949E]">
                Assign this register, then seal the Retail Edition profile before the lane opens.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs uppercase tracking-[0.14em] text-[#8B949E]">Lane ID</span>
                  <input
                    value={laneId}
                    onChange={(e) => {
                      setLaneId(e.target.value.toUpperCase())
                      setProfileSealed(false)
                    }}
                    className="mono mt-2 w-full border border-[#262C36] bg-[#0E1116] px-3 py-2 text-sm outline-none focus:border-[#3B82A6]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs uppercase tracking-[0.14em] text-[#8B949E]">Store location</span>
                  <input
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value)
                      setProfileSealed(false)
                    }}
                    className="mt-2 w-full border border-[#262C36] bg-[#0E1116] px-3 py-2 text-sm outline-none focus:border-[#3B82A6]"
                  />
                </label>
              </div>
              <div className="mt-6 border border-[#262C36] bg-[#0E1116] p-4">
                <p className="text-sm font-medium">Retail Edition profile</p>
                <ul className="mt-3 space-y-2 text-sm text-[#8B949E]">
                  <li>Tag-switch detection</li>
                  <li>Under-ring / sweethearting detection</li>
                  <li>Exit-pushout detection</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setProfileSealed(true)}
                className="mt-5 border border-[#3B82A6] bg-[#3B82A6]/15 px-4 py-2 text-sm"
              >
                {profileSealed ? 'Profile sealed' : 'Confirm and seal profile'}
              </button>
            </section>
          )}

          {stage === 2 && (
            <section>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Stage 03</p>
              <h1 className="mt-2 text-2xl font-medium tracking-tight">Local switch and offline readiness</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B949E]">
                The lane joins the store fabric only. Camera ingest stays on the unmanaged switch.
              </p>
              <div className="mt-6">
                {NET_CHECKS.map((check, index) => (
                  <CheckRow
                    key={check.id}
                    label={check.label}
                    hint={check.hint}
                    state={index < netIndex ? 'pass' : index === netIndex ? 'running' : 'idle'}
                  />
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 text-sm text-[#8B949E]">
                <CloudOff className="h-4 w-4 text-[#38BDF8]" />
                Cloud Telemetry: Disabled
                {wanOutage && <span className="text-[#C4A15A]">· WAN path down, local checks still passing</span>}
              </div>
            </section>
          )}

          {stage === 3 && (
            <section>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Stage 04</p>
              <h1 className="mt-2 text-2xl font-medium tracking-tight">Peripheral handshake</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B949E]">
                Each lane device answers once. Dual-screen routing keeps staff prompts off the customer glass.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PERIPHERALS.map((item, index) => {
                  const Icon = item.icon
                  const state: CheckState = index < periIndex ? 'pass' : index === periIndex ? 'running' : 'idle'
                  return (
                    <div key={item.id} className="border border-[#262C36] bg-[#0E1116] p-4">
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-[#3B82A6]" />
                        <span className="mono text-[11px] uppercase tracking-[0.12em] text-[#8B949E]">
                          {state === 'pass' ? 'Ready' : state === 'running' ? 'Handshake' : 'Queued'}
                        </span>
                      </div>
                      <p className="mt-3 text-sm">{item.label}</p>
                      <p className="mono mt-1 text-[11px] text-[#8B949E]">{item.hint}</p>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {stage === 4 && (
            <section>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Stage 05</p>
              <h1 className="mt-2 text-2xl font-medium tracking-tight">Security seal and reset guard</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B949E]">
                Set the admin PIN, lock developer settings, and acknowledge that factory reset requires physical
                presence.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs uppercase tracking-[0.14em] text-[#8B949E]">Admin PIN</span>
                  <input
                    type="password"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, '').slice(0, 6))
                      setSettingsLocked(false)
                    }}
                    className="mono mt-2 w-full border border-[#262C36] bg-[#0E1116] px-3 py-2 text-sm outline-none focus:border-[#3B82A6]"
                    inputMode="numeric"
                    placeholder="4–6 digits"
                    autoComplete="new-password"
                  />
                </label>
                <label className="block">
                  <span className="text-xs uppercase tracking-[0.14em] text-[#8B949E]">Confirm PIN</span>
                  <input
                    type="password"
                    value={pinConfirm}
                    onChange={(e) => {
                      setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))
                      setSettingsLocked(false)
                    }}
                    className="mono mt-2 w-full border border-[#262C36] bg-[#0E1116] px-3 py-2 text-sm outline-none focus:border-[#3B82A6]"
                    inputMode="numeric"
                    autoComplete="new-password"
                  />
                </label>
              </div>
              <label className="mt-5 flex items-start gap-3 text-sm text-[#8B949E]">
                <input
                  type="checkbox"
                  checked={resetAck}
                  onChange={(e) => {
                    setResetAck(e.target.checked)
                    setSettingsLocked(false)
                  }}
                  className="mt-1"
                />
                Factory reset and re-image stay behind the admin PIN and a physical service key. A cashier cannot
                wipe this lane from the shift surface.
              </label>
              <button
                type="button"
                onClick={sealSecurity}
                disabled={!pinReady || !resetAck}
                className="mt-5 inline-flex items-center gap-2 border border-[#3B82A6] bg-[#3B82A6]/15 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:border-[#262C36] disabled:bg-transparent disabled:text-[#8B949E]"
              >
                <Shield className="h-4 w-4" />
                {settingsLocked ? 'Settings locked' : 'Lock developer and OS settings'}
              </button>
            </section>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-[#262C36] pt-4">
            <button
              type="button"
              disabled={stage === 0}
              onClick={() => go((stage - 1) as StageId)}
              className="inline-flex items-center gap-1 border border-[#262C36] px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>
            <p className="mono text-[11px] text-[#8B949E]">
              {laneId} · {wanOutage ? 'WAN DOWN' : 'AIR-GAPPED'}
            </p>
            <button
              type="button"
              disabled={stage === 5 || !canAdvance}
              onClick={() => {
                const next = (stage + 1) as StageId
                if (next === 5) setRegisterMounted(true)
                setStage(next)
              }}
              className="inline-flex items-center gap-1 border border-[#3B82A6] bg-[#3B82A6]/15 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:border-[#262C36] disabled:bg-transparent disabled:text-[#8B949E]"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </main>
      </div>
      </>
      )}

      {registerMounted && (
        <div className={shiftLocked || stage === 5 ? '' : 'hidden'}>
          <div
            className={
              shiftLocked
                ? ''
                : 'mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-6'
            }
          >
            {!shiftLocked && (
              <aside className="panel h-fit p-3">
                <p className="px-2 pb-2 text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">First boot</p>
                <ol className="space-y-1">
                  {STAGES.map((item) => {
                    const active = item.id === stage
                    const done = item.id < stage
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => go(item.id)}
                          disabled={item.id > maxStage}
                          className={`flex w-full items-start gap-3 px-2 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            active ? 'bg-[#0E1116] shadow-[inset_0_0_0_1px_#3B82A6]' : 'hover:bg-[#0E1116]'
                          }`}
                        >
                          <span
                            className={`mono mt-0.5 text-[11px] ${
                              active ? 'text-[#38BDF8]' : done ? 'text-[#3d9b7a]' : 'text-[#8B949E]'
                            }`}
                          >
                            {String(item.id + 1).padStart(2, '0')}
                          </span>
                          <span>
                            <span className="block text-sm">{item.label}</span>
                            <span className="block text-[11px] text-[#8B949E]">{item.detail}</span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </aside>
            )}
            <div>
              {!shiftLocked && (
                <div className="mb-4">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Stage 06</p>
                  <h1 className="mt-2 text-2xl font-medium tracking-tight">Handoff to live shift mode</h1>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-[#8B949E]">
                    Provisioning is complete. Run a sale on the register, then lock the lane for the shift.
                  </p>
                </div>
              )}
              <RegisterShift
                key="live-register"
                laneId={laneId}
                location={location}
                events={events}
                wanOutage={wanOutage}
                locked={shiftLocked}
                onLedger={pushLedger}
                onUnlockRequest={() => setShowUnlock(true)}
              />
              {!shiftLocked && (
                <div className="mt-4 flex items-center justify-between border-t border-[#262C36] pt-4">
                  <button
                    type="button"
                    onClick={() => go(4)}
                    className="inline-flex items-center gap-1 border border-[#262C36] px-3 py-2 text-sm"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  <p className="mono text-[11px] text-[#8B949E]">
                    {laneId} · {wanOutage ? 'WAN DOWN' : 'AIR-GAPPED'}
                  </p>
                  <span className="w-[72px]" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showUnlock && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4">
          <div className="panel w-full max-w-sm p-5">
            <p className="text-sm font-medium">Technician unlock</p>
            <p className="mt-1 text-sm text-[#8B949E]">Enter the admin PIN to restore provisioning controls.</p>
            <input
              type="password"
              value={unlockPin}
              onChange={(e) => setUnlockPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="mono mt-4 w-full border border-[#262C36] bg-[#0E1116] px-3 py-2 text-sm outline-none focus:border-[#3B82A6]"
              placeholder="Admin PIN"
              inputMode="numeric"
              autoComplete="current-password"
            />
            {unlockError && <p className="mt-2 text-xs text-[#C46B6B]">PIN did not match.</p>}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowUnlock(false)
                  setUnlockPin('')
                  setUnlockError(false)
                }}
                className="flex-1 border border-[#262C36] px-3 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={tryUnlock}
                className="flex-1 border border-[#3B82A6] bg-[#3B82A6]/15 px-3 py-2 text-sm"
              >
                Unlock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
