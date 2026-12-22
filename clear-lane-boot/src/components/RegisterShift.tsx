import { useMemo, useState } from 'react'
import { CreditCard, HardDrive, Lock, Minus, Plus, Search, Wallet } from 'lucide-react'
import { CATALOG, CATEGORIES, TAX_RATE, money, type CatalogItem, type CategoryId } from '../catalog'
import type { LedgerEvent } from '../types'
import { ApertureMark } from './ApertureMark'

type BasketLine = {
  id: string
  sku: string
  name: string
  unitPrice: number
  qty: number
  returning: boolean
}

type Tender = 'idle' | 'card' | 'cash' | 'paid'

type Props = {
  laneId: string
  location: string
  events: LedgerEvent[]
  wanOutage: boolean
  locked?: boolean
  onLedger: (type: string, action: string) => void
  onUnlockRequest?: () => void
}

export function RegisterShift({
  laneId,
  location,
  events,
  wanOutage,
  locked = false,
  onLedger,
  onUnlockRequest,
}: Props) {
  const [category, setCategory] = useState<CategoryId>('apparel')
  const [query, setQuery] = useState('')
  const [basket, setBasket] = useState<BasketLine[]>([
    { id: 'seed-scarf', sku: 'SCF-2201', name: 'Wool scarf', unitPrice: 42, qty: 1, returning: false },
    { id: 'seed-mug', sku: 'MUG-0902', name: 'Ceramic mug', unitPrice: 16, qty: 1, returning: false },
  ])
  const [selectedSku, setSelectedSku] = useState<string | null>('SCF-2201')
  const [returnMode, setReturnMode] = useState(false)
  const [discount, setDiscount] = useState(0)
  const [lpOpen, setLpOpen] = useState(false)
  const [tender, setTender] = useState<Tender>('idle')
  const [status, setStatus] = useState('Lane ready')

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CATALOG.filter((item) => {
      const matchesQuery = !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q)
      return matchesQuery && (q ? true : item.category === category)
    })
  }, [category, query])

  const subtotal = basket.reduce((sum, line) => sum + line.unitPrice * line.qty * (line.returning ? -1 : 1), 0)
  const discounted = Math.max(0, subtotal * (1 - discount))
  const tax = discounted * TAX_RATE
  const total = discounted + tax
  const customerSubtotal = basket.reduce((sum, line) => {
    const unit = line.sku === 'JKT-4410' && line.unitPrice === 6.99 ? 128 : line.unitPrice
    return sum + unit * line.qty * (line.returning ? -1 : 1)
  }, 0)
  const customerDiscounted = Math.max(0, customerSubtotal * (1 - discount))
  const customerTax = customerDiscounted * TAX_RATE
  const customerTotal = customerDiscounted + customerTax

  function addItem(item: CatalogItem, unitPrice = item.price) {
    setTender('idle')
    setBasket((prev) => {
      const existing = prev.find((line) => line.sku === item.sku && line.returning === returnMode && line.unitPrice === unitPrice)
      if (existing) {
        return prev.map((line) => (line === existing ? { ...line, qty: line.qty + 1 } : line))
      }
      return [...prev, { id: `${item.sku}-${Date.now()}`, sku: item.sku, name: item.name, unitPrice, qty: 1, returning: returnMode }]
    })
    setSelectedSku(item.sku)
    setStatus(returnMode ? `Return · ${item.name}` : `Added ${item.name}`)
    if (unitPrice === item.price) setLpOpen(false)
    onLedger(returnMode ? 'return_scan' : 'item_scan', item.sku)
  }

  function changeQty(delta: number) {
    if (!selectedSku) return
    setBasket((prev) =>
      prev
        .map((line) => (line.sku === selectedSku ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    )
    setStatus(delta > 0 ? 'Quantity increased' : 'Quantity decreased')
  }

  function simulateTagSwitch() {
    const jacket = CATALOG.find((item) => item.sku === 'JKT-4410')!
    addItem(jacket, 6.99)
    setLpOpen(true)
    setStatus('Verify item tag')
    onLedger('tag_switch', 'cashier_verify_queued')
  }

  function settleJacketPrice(prev: BasketLine[]) {
    const corrected = prev.map((line) =>
      line.sku === 'JKT-4410' && line.unitPrice === 6.99 ? { ...line, unitPrice: 128 } : line,
    )
    return corrected.reduce<BasketLine[]>((merged, line) => {
      const existing = merged.find(
        (item) => item.sku === line.sku && item.returning === line.returning && item.unitPrice === line.unitPrice,
      )
      if (existing) {
        existing.qty += line.qty
        return merged
      }
      merged.push({ ...line })
      return merged
    }, [])
  }

  function confirmTag() {
    setBasket((prev) => settleJacketPrice(prev))
    setLpOpen(false)
    setStatus('Tag confirmed · jacket $128.00')
    onLedger('cashier_verified', 'tag_verified')
  }

  function managerOverride() {
    setBasket((prev) => settleJacketPrice(prev))
    setLpOpen(false)
    setStatus('Manager override recorded')
    onLedger('manager_override', 'override_recorded')
  }

  function takeTender(kind: 'card' | 'cash') {
    if (basket.length === 0) return
    setTender(kind)
    setStatus(kind === 'card' ? 'Card tender in progress' : 'Cash tender in progress')
    onLedger('tender_start', kind)
    window.setTimeout(() => {
      setTender('paid')
      setStatus('Sale complete')
      onLedger('tender_complete', kind)
    }, 700)
  }

  function newSale() {
    setBasket([])
    setSelectedSku(null)
    setDiscount(0)
    setReturnMode(false)
    setLpOpen(false)
    setTender('idle')
    setStatus('Lane ready')
  }

  return (
    <div className={locked ? 'flex min-h-screen flex-col' : ''}>
      {locked && (
        <div className="flex items-center justify-between border-b border-[#262C36] px-4 py-3">
          <div className="flex items-center gap-3">
            <ApertureMark className="h-6 w-6" />
            <div>
              <p className="text-sm font-medium text-white">Clear Lane</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">
                SurveillanceOS · Retail Edition · {laneId}
              </p>
            </div>
          </div>
          {onUnlockRequest && (
            <button
              type="button"
              onClick={onUnlockRequest}
              className="inline-flex items-center gap-1.5 border border-[#262C36] px-2 py-1.5 text-[11px] text-[#8B949E] hover:border-[#3B82A6]"
            >
              <Lock className="h-3.5 w-3.5" />
              Technician
            </button>
          )}
        </div>
      )}

      <div className={`grid gap-3 ${locked ? 'flex-1 p-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.7fr)]' : 'lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.7fr)]'}`}>
        <section className="grid overflow-hidden rounded-2xl border border-[#262C36] bg-[#161B22] lg:grid-cols-[minmax(0,1.2fr)_320px]">
          <div className="flex min-h-0 flex-col border-b border-[#262C36] lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262C36] px-4 py-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Cashier surface</p>
                <p className="text-sm font-medium">
                  {laneId} · {location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="mono inline-flex items-center gap-1.5 text-[11px] text-[#3d9b7a]">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#3d9b7a]" />
                  SQLITE LIVE
                </span>
                <button
                  type="button"
                  onClick={simulateTagSwitch}
                  className="rounded-lg border border-[#262C36] px-3 py-2 text-xs hover:border-[#C4A15A]"
                >
                  Simulate Tag Switch
                </button>
              </div>
            </div>

            <div className="border-b border-[#262C36] px-4 py-3">
              <label className="flex items-center gap-2 rounded-xl border border-[#262C36] bg-[#0E1116] px-3 py-2">
                <Search className="h-4 w-4 text-[#8B949E]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SKU lookup"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#8B949E]"
                />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCategory(item.id)
                      setQuery('')
                    }}
                    className={`rounded-xl px-4 py-2.5 text-sm ${
                      category === item.id && !query
                        ? 'bg-[#3B82A6] text-white'
                        : 'border border-[#262C36] bg-[#0E1116] text-[#E6EDF3]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
              {visibleItems.map((item) => (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => addItem(item)}
                  className="flex min-h-[88px] flex-col items-start gap-1 rounded-2xl border border-[#262C36] bg-[#0E1116] p-3 text-left transition-colors hover:border-[#3B82A6]"
                >
                  <span className="text-sm font-medium">{item.name}</span>
                  <span className="mono text-xs text-[#8B949E]">{item.sku}</span>
                  <span className="mono text-sm text-[#38BDF8]">{money(item.price)}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2 border-t border-[#262C36] p-3">
              <button
                type="button"
                onClick={() => changeQty(1)}
                className="inline-flex min-h-12 items-center justify-center gap-1 rounded-xl border border-[#262C36] bg-[#0E1116] text-sm"
              >
                <Plus className="h-4 w-4" />
                Qty
              </button>
              <button
                type="button"
                onClick={() => changeQty(-1)}
                className="inline-flex min-h-12 items-center justify-center gap-1 rounded-xl border border-[#262C36] bg-[#0E1116] text-sm"
              >
                <Minus className="h-4 w-4" />
                Qty
              </button>
              <button
                type="button"
                onClick={() => setReturnMode((v) => !v)}
                className={`min-h-12 rounded-xl border text-sm ${
                  returnMode ? 'border-[#C4A15A] bg-[#C4A15A]/10' : 'border-[#262C36] bg-[#0E1116]'
                }`}
              >
                Returns
              </button>
              <button
                type="button"
                onClick={() => setDiscount((d) => (d === 0 ? 0.1 : 0))}
                className={`min-h-12 rounded-xl border text-sm ${
                  discount ? 'border-[#3B82A6] bg-[#3B82A6]/15' : 'border-[#262C36] bg-[#0E1116]'
                }`}
              >
                {discount ? '10% on' : 'Discount'}
              </button>
            </div>
          </div>

          <aside className="flex min-h-0 flex-col bg-[#12171e]">
            <div className="border-b border-[#262C36] px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Active basket</p>
              <p className="mt-1 text-sm">{status}</p>
              {wanOutage && (
                <p className="mt-1 text-xs text-[#C4A15A]">WAN down · local POS and edge alerts continue</p>
              )}
            </div>

            {lpOpen && (
              <div className="border-b border-[#C4A15A]/30 bg-[#C4A15A]/8 px-4 py-3">
                <p className="text-sm">Verify item tag — $6.99 tag vs. Jacket detected</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={confirmTag}
                    className="rounded-lg border border-[#3B82A6] bg-[#3B82A6]/15 px-3 py-2 text-sm"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={managerOverride}
                    className="rounded-lg border border-[#262C36] px-3 py-2 text-sm"
                  >
                    Manager Override
                  </button>
                </div>
              </div>
            )}

            <div className="min-h-0 flex-1 overflow-auto px-4 py-2">
              {basket.length === 0 ? (
                <p className="py-6 text-sm text-[#8B949E]">Scan or tap an item to start the basket.</p>
              ) : (
                basket.map((line) => (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => setSelectedSku(line.sku)}
                    className={`flex w-full items-start justify-between gap-3 border-b border-[#262C36] py-2.5 text-left ${
                      selectedSku === line.sku ? 'text-[#E6EDF3]' : 'text-[#8B949E]'
                    }`}
                  >
                    <span>
                      <span className="block text-sm text-[#E6EDF3]">
                        {line.returning ? 'RET · ' : ''}
                        {line.name}
                      </span>
                      <span className="mono text-[11px]">
                        {line.qty} × {money(line.unitPrice)}
                      </span>
                    </span>
                    <span className="mono text-sm">{money(line.unitPrice * line.qty * (line.returning ? -1 : 1))}</span>
                  </button>
                ))
              )}
            </div>

            <div className="space-y-1 border-t border-[#262C36] px-4 py-3 text-sm">
              <div className="flex justify-between text-[#8B949E]">
                <span>Subtotal</span>
                <span className="mono">{money(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#8B949E]">
                  <span>Discount</span>
                  <span className="mono">10%</span>
                </div>
              )}
              <div className="flex justify-between text-[#8B949E]">
                <span>Tax</span>
                <span className="mono">{money(tax)}</span>
              </div>
              <div className="flex justify-between text-base font-medium">
                <span>Total</span>
                <span className="mono">{money(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 p-3">
              <button
                type="button"
                onClick={() => takeTender('card')}
                className="col-span-2 inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#3B82A6] text-base font-medium text-white"
              >
                <CreditCard className="h-4 w-4" />
                Pay
              </button>
              <button
                type="button"
                onClick={() => takeTender('card')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#1f6f8b] text-sm text-white"
              >
                Card
              </button>
              <button
                type="button"
                onClick={() => takeTender('cash')}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#2f6b4f] text-sm text-white"
              >
                <Wallet className="h-4 w-4" />
                Cash
              </button>
              <button
                type="button"
                onClick={managerOverride}
                className="col-span-2 min-h-12 rounded-xl border border-[#C4A15A]/50 bg-[#C4A15A]/10 text-sm"
              >
                Manager Override
              </button>
              {tender === 'paid' && (
                <button
                  type="button"
                  onClick={newSale}
                  className="col-span-2 min-h-12 rounded-xl border border-[#262C36] text-sm"
                >
                  New sale
                </button>
              )}
            </div>

            <div className="border-t border-[#262C36] px-4 py-2">
              <div className="flex items-center justify-between text-[11px] text-[#8B949E]">
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="h-3.5 w-3.5 text-[#3B82A6]" />
                  Local ledger
                </span>
                <span className="mono">{events[0]?.type ?? 'idle'}</span>
              </div>
            </div>
          </aside>
        </section>

        <section className="flex min-h-[520px] flex-col rounded-2xl border border-[#262C36] bg-[#12171e] p-5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B949E]">Customer surface</p>
          <h2 className="mt-2 text-2xl font-medium">
            {tender === 'paid' ? 'Thank you' : tender === 'idle' ? 'Welcome' : 'Please complete payment'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#8B949E]">
            {tender === 'paid'
              ? 'Your receipt is printing. Have a good day.'
              : 'Please place items on the counter. Your cashier will assist you.'}
          </p>
          <div className="mt-6 flex-1 space-y-2">
            {basket.map((line) => {
              const unit = line.sku === 'JKT-4410' && line.unitPrice === 6.99 ? 128 : line.unitPrice
              return (
                <div key={line.id} className="flex justify-between border-b border-[#262C36] py-2 text-sm">
                  <span>
                    {line.qty > 1 ? `${line.qty} × ` : ''}
                    {line.name}
                  </span>
                  <span className="mono text-[#8B949E]">{money(unit * line.qty * (line.returning ? -1 : 1))}</span>
                </div>
              )
            })}
          </div>
          {discount > 0 && (
            <div className="mt-3 flex justify-between text-sm text-[#8B949E]">
              <span>Discount</span>
              <span className="mono">10%</span>
            </div>
          )}
          <div className="mt-4 flex items-end justify-between">
            <span className="text-sm text-[#8B949E]">Total</span>
            <span className="mono text-3xl">{money(customerTotal)}</span>
          </div>
        </section>
      </div>
    </div>
  )
}
