import type { ClearScenario, EventType, LedgerRow, ProfileId, SwiftScenario } from './types'

export const NODE_IP = '192.168.50.20'
export const TERMINAL_IP = '192.168.50.30'
export const CAMERA_IP = '192.168.50.40'
export const DEV_IP = '192.168.50.10'

export function isoNow(offsetMs = 0): string {
  return new Date(Date.now() + offsetMs).toISOString()
}

export function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function formatLedgerTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function envelope(
  eventType: EventType,
  profile: ProfileId | 'core',
  extra: Record<string, unknown>,
): Record<string, unknown> {
  return {
    transport: 'websocket',
    scheme: 'ws',
    path: '/v1/events',
    src: NODE_IP,
    dst: TERMINAL_IP,
    switch: 'NETGEAR ProSAFE JGS524',
    subnet: '192.168.50.0/24',
    air_gapped: true,
    cloud_telemetry: false,
    squashfs: 'read-only',
    event_type: eventType,
    profile,
    emitted_at: isoNow(),
    ...extra,
  }
}

export function seedLedger(): LedgerRow[] {
  const t0 = Date.now()
  const rows: Array<Omit<LedgerRow, 'id' | 'timestamp' | 'payload'> & { extra: Record<string, unknown>; ago: number }> = [
    {
      ago: 184000,
      node_ip: NODE_IP,
      profile: 'core',
      event_type: 'node_boot',
      confidence: null,
      action_taken: 'squashfs_mounted_ro',
      extra: { image: 'surveillanceos-orin-nano.squashfs', slot: 'A', immutable: true },
    },
    {
      ago: 176000,
      node_ip: NODE_IP,
      profile: 'core',
      event_type: 'camera_lock',
      confidence: 0.99,
      action_taken: 'rtsp_session_open',
      extra: { camera: CAMERA_IP, codec: 'H.264', fps: 30, resolution: '1920x1080' },
    },
    {
      ago: 171000,
      node_ip: NODE_IP,
      profile: 'core',
      event_type: 'model_ready',
      confidence: null,
      action_taken: 'tensorrt_engine_warm',
      extra: { engine: 'retail-vision-int8.engine', tops: 67, device: 'Jetson Orin Nano' },
    },
    {
      ago: 42000,
      node_ip: NODE_IP,
      profile: 'swift-scan',
      event_type: 'missed_scan',
      confidence: 0.91,
      action_taken: 'shopper_prompt_issued',
      extra: {
        sku_observed: null,
        zone: 'scan_cone',
        anomaly: 'pass_around',
        clip: 'aes256-gcm://clips/ss-0041.enc',
      },
    },
  ]

  return rows.map((row, index) => ({
    id: index + 1,
    timestamp: new Date(t0 - row.ago).toISOString(),
    node_ip: row.node_ip,
    profile: row.profile,
    event_type: row.event_type,
    confidence: row.confidence,
    action_taken: row.action_taken,
    payload: envelope(row.event_type, row.profile, row.extra),
  }))
}

type ScenarioSpec = {
  event_type: EventType
  confidence: number
  action_taken: string
  extra: Record<string, unknown>
}

export const SWIFT_SPECS: Record<Exclude<SwiftScenario, 'idle'>, ScenarioSpec> = {
  'missed-scan': {
    event_type: 'missed_scan',
    confidence: 0.94,
    action_taken: 'shopper_prompt_issued',
    extra: {
      zone: 'scan_cone',
      anomaly: 'pass_around',
      item: 'unscanned_sku',
      prompt: 'It looks like an item missed the scanner — please rescan or tap for help',
      clip: 'aes256-gcm://clips/ss-live.enc',
    },
  },
  'produce-switch': {
    event_type: 'produce_switch',
    confidence: 0.89,
    action_taken: 'shopper_prompt_issued',
    extra: {
      zone: 'platter',
      declared_plu: '4011',
      declared_item: 'banana',
      observed_item: 'ribeye',
      anomaly: 'produce_switch',
      clip: 'aes256-gcm://clips/ss-live.enc',
    },
  },
  bob: {
    event_type: 'bottom_of_basket',
    confidence: 0.92,
    action_taken: 'shopper_prompt_issued',
    extra: {
      zone: 'cart_underbelly',
      anomaly: 'bottom_of_basket',
      item: 'concealed_sku',
      clip: 'aes256-gcm://clips/ss-live.enc',
    },
  },
}

export const CLEAR_SPECS: Record<Exclude<ClearScenario, 'idle'>, ScenarioSpec> = {
  'tag-switch': {
    event_type: 'tag_switch',
    confidence: 0.93,
    action_taken: 'cashier_verify_queued',
    extra: {
      zone: 'register',
      declared_price: 6.99,
      observed_item: 'designer_bag',
      anomaly: 'tag_switch',
      shopper_alerted: false,
      clip: 'aes256-gcm://clips/cl-live.enc',
    },
  },
  sweethearting: {
    event_type: 'sweethearting',
    confidence: 0.9,
    action_taken: 'cashier_verify_queued',
    extra: {
      zone: 'register',
      anomaly: 'under_ring',
      scan_events: 1,
      bagged_items: 3,
      shopper_alerted: false,
      clip: 'aes256-gcm://clips/cl-live.enc',
    },
  },
  'exit-pushout': {
    event_type: 'exit_pushout',
    confidence: 0.96,
    action_taken: 'exit_hold_queued',
    extra: {
      zone: 'exit_corridor',
      anomaly: 'unpaid_pushout',
      threshold: 'virtual_exit_line',
      shopper_alerted: false,
      clip: 'aes256-gcm://clips/cl-live.enc',
    },
  },
}

export function makeRow(
  id: number,
  profile: ProfileId | 'core',
  spec: { event_type: EventType; confidence: number | null; action_taken: string; extra: Record<string, unknown> },
): LedgerRow {
  return {
    id,
    timestamp: isoNow(),
    node_ip: NODE_IP,
    profile,
    event_type: spec.event_type,
    confidence: spec.confidence,
    action_taken: spec.action_taken,
    payload: envelope(spec.event_type, profile, spec.extra),
  }
}

export const PORTS = [
  {
    id: 1 as const,
    name: 'MacBook Pro Dev',
    role: 'Engineering workstation',
    ip: DEV_IP,
    mac: 'a4:83:e7:11:50:10',
    speed: '1000BASE-T',
  },
  {
    id: 2 as const,
    name: 'Jetson Orin Nano',
    role: 'SurveillanceOS Core',
    ip: NODE_IP,
    mac: '48:b0:2d:50:20:02',
    speed: '1000BASE-T',
  },
  {
    id: 3 as const,
    name: 'Raspberry Pi 5',
    role: 'Terminal UI',
    ip: TERMINAL_IP,
    mac: 'd8:3a:dd:50:30:03',
    speed: '1000BASE-T',
  },
  {
    id: 4 as const,
    name: 'PoE RTSP Camera',
    role: 'Overhead / lane vision',
    ip: CAMERA_IP,
    mac: '00:1b:21:50:40:04',
    speed: '1000BASE-T PoE',
  },
]
