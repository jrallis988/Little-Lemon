import { useEffect, useState } from 'react'
import { ApertureEmblem } from './ApertureEmblem'

const STEPS = [
  'Integrity Check',
  'Lane Identity',
  'Local Network',
  'Peripherals',
  'Shift Lock & Seal',
]

const DIAGNOSTICS = [
  { label: 'Hardware seal', value: 'INTACT' },
  { label: 'TPM 2.0', value: 'Cryptographically verified' },
  { label: 'Terminal', value: 'Raspberry Pi 5' },
  { label: 'Edge node', value: 'NVIDIA Jetson Orin Nano' },
  { label: 'Network mode', value: 'Air-gapped local' },
  { label: 'Build', value: 'SurveillanceOS Core v2.4.1' },
]

export function WelcomeScreen({ onBegin }: { onBegin: () => void }) {
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false)

  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const previousHtml = html.style.background
    const previousBody = body.style.background
    html.style.background = '#FFFFFF'
    body.style.background = '#FFFFFF'
    return () => {
      html.style.background = previousHtml
      body.style.background = previousBody
    }
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && diagnosticsOpen) {
        setDiagnosticsOpen(false)
        return
      }
      if (event.key === 'Enter' && !diagnosticsOpen) {
        event.preventDefault()
        onBegin()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [diagnosticsOpen, onBegin])

  return (
    <div
      className="flex min-h-screen flex-col bg-white text-[#0F172A]"
      onClick={() => {
        if (!diagnosticsOpen) onBegin()
      }}
    >
      <header className="border-b border-[#E2E8F0]">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <ApertureEmblem className="h-7 w-7 text-[#0F172A]" />
            <p className="text-sm tracking-tight">
              Rubicon / SurveillanceOS Core · Build v2.4.1
            </p>
          </div>
          <p className="text-sm text-[#475569]">First Boot · Unconfigured · Air-Gapped Local Mode</p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-8">
        <ApertureEmblem className="h-20 w-20 text-[#0F172A]" />
        <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.22em] text-[#475569]">
          RUBICON · SURVEILLANCEOS CORE
        </p>
        <h1 className="mt-3 text-[2rem] font-medium leading-tight tracking-tight sm:text-5xl">Welcome to Clear Lane</h1>
        <p className="mt-3 text-base text-[#475569]">Retail Edition · Local-First POS Terminal</p>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onBegin()
          }}
          className="mt-8 bg-[#1D4ED8] px-6 py-3 text-sm font-medium text-white"
        >
          Set Up Terminal →
        </button>
        <p className="mt-5 text-sm text-[#475569]">Tap screen or press Enter to begin provisioning</p>
        <p className="mt-2 text-sm text-[#475569]">Ends in Shift Lock — ready for cashier sign-in</p>

        <ol className="mt-12 flex max-w-4xl flex-wrap items-center justify-center gap-x-2 gap-y-2 text-sm text-[#475569]">
          {STEPS.map((step, index) => (
            <li key={step} className="whitespace-nowrap">
              {index > 0 && <span className="hidden sm:inline" aria-hidden="true">— </span>}
              <span className="text-[#0F172A]">{['①', '②', '③', '④', '⑤'][index]}</span> {step}
            </li>
          ))}
        </ol>
      </main>

      <footer className="border-t border-[#E2E8F0]">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-5 py-4 text-[13px] text-[#475569] lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
          <p className="lg:whitespace-nowrap">Hardware Seal: INTACT · TPM 2.0 cryptographically verified</p>
          <p className="lg:whitespace-nowrap lg:text-center">Raspberry Pi 5 Terminal · NVIDIA Jetson Orin Nano Edge Node</p>
          <div className="lg:text-right">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setDiagnosticsOpen(true)
              }}
              className="py-1 text-[#0F172A] hover:bg-[#F8FAFC] lg:px-2"
            >
              Hardware Diagnostics
            </button>
          </div>
        </div>
      </footer>

      {diagnosticsOpen && (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center bg-[#0F172A]/20 p-4"
          onClick={(event) => {
            event.stopPropagation()
            setDiagnosticsOpen(false)
          }}
        >
          <div
            className="w-full max-w-md border border-[#E2E8F0] bg-white p-5 text-left"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-sm font-medium">Hardware Diagnostics</p>
            <p className="mt-1 text-sm text-[#475569]">Local checks for this unconfigured terminal.</p>
            <dl className="mt-4 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {DIAGNOSTICS.map((item) => (
                <div key={item.label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-[#475569]">{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={() => setDiagnosticsOpen(false)}
              className="mt-4 text-sm text-[#1D4ED8]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
