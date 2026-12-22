export type StageId = 0 | 1 | 2 | 3 | 4 | 5

export type CheckState = 'idle' | 'running' | 'pass'

export type PeripheralId = 'scanner' | 'emv' | 'printer' | 'drawer' | 'screens'

export type LedgerEvent = {
  id: number
  time: string
  type: string
  action: string
}
