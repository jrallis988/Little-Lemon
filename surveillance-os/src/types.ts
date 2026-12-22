export type ProfileId = 'swift-scan' | 'clear-lane'

export type ViewId = 'operations' | 'topology'

export type SwiftScenario = 'idle' | 'missed-scan' | 'produce-switch' | 'bob'

export type ClearScenario = 'idle' | 'tag-switch' | 'sweethearting' | 'exit-pushout'

export type ScenarioId = SwiftScenario | ClearScenario

export type EventType =
  | 'node_boot'
  | 'camera_lock'
  | 'model_ready'
  | 'missed_scan'
  | 'produce_switch'
  | 'bottom_of_basket'
  | 'tag_switch'
  | 'sweethearting'
  | 'exit_pushout'
  | 'shopper_rescan'
  | 'attendant_called'
  | 'cashier_verified'
  | 'manager_override'
  | 'wan_unplugged'
  | 'wan_restored'

export type LedgerRow = {
  id: number
  timestamp: string
  node_ip: string
  profile: ProfileId | 'core'
  event_type: EventType
  confidence: number | null
  action_taken: string
  payload: Record<string, unknown>
}

export type PortId = 1 | 2 | 3 | 4 | 'wan'
