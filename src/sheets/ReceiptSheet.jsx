import { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { useUI } from '../lib/ui.jsx'
import { emojiFor } from '../lib/food.js'
import { addDays, iso, today, uid } from '../lib/dates.js'

const PLACE = { fridge: '🧊 Fridge', freezer: '❄️ Freezer', pantry: '🥫 Pantry' }

/** Lists the food the AI read from a receipt. The user unticks what is wrong, then adds the rest in one go. */
export default function ReceiptSheet({ items }) {
  const { upsert } = useStore()
  const { toast, go } = useUI()
  const [picked, setPicked] = useState(() => new Set(items.map((_, i) => i)))
  const toggle = (i) => setPicked((p) => { const n = new Set(p); n.has(i) ? n.delete(i) : n.add(i); return n })

  const add = () => {
    items.forEach((r, i) => {
      if (!picked.has(i)) return
      const name = String(r.name).slice(0, 40)
      upsert('items', { id: uid(), name, cat: r.category, exp: iso(addDays(r.shelf_life_days)), qty: `${r.quantity} ${r.unit}`, pct: 100, em: emojiFor(name), added: iso(today()), photo: null, note: null })
    })
    go('inventory', { reset: true })
    toast(`${picked.size} item${picked.size > 1 ? 's' : ''} added to inventory`)
  }

  return (
    <>
      <h2>From your receipt</h2>
      <p className="muted small" style={{ marginBottom: 6 }}>Untick anything that is wrong. Expiry dates are estimates, so check them later.</p>
      {items.map((r, i) => (
        <label className="shop pick" key={i}>
          <input type="checkbox" checked={picked.has(i)} onChange={() => toggle(i)} aria-label={`Add ${r.name}`} />
          <span>
            <b>{emojiFor(r.name)} {r.name}</b>
            <div className="small muted">{r.quantity} {r.unit} · {PLACE[r.category]} · about {r.shelf_life_days} days</div>
          </span>
        </label>
      ))}
      <button className="btn" style={{ marginTop: 16 }} disabled={!picked.size} onClick={add}>Add {picked.size} item{picked.size === 1 ? '' : 's'}</button>
      <p className="note">Read by AI from your photo.</p>
    </>
  )
}
