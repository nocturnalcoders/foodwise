import { useState } from 'react'
import { api } from '../lib/api.js'
import { useStore } from '../lib/store.jsx'
import { useUI } from '../lib/ui.jsx'
import { fmtDay, parse } from '../lib/dates.js'

/** Shows a plan the rescue agent proposed. Nothing is saved until the user approves it here. */
export default function RescueSheet({ run, onDone }) {
  const { reload } = useStore()
  const { closeSheet, toast, go } = useUI()
  const waiting = run.actions.filter((a) => a.status === 'proposed')
  const [picked, setPicked] = useState(() => new Set(waiting.map((a) => a.id)))
  const [busy, setBusy] = useState(false)
  const meals = waiting.filter((a) => a.kind === 'meal')
  const shop = waiting.filter((a) => a.kind === 'shop')
  const toggle = (id) => setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n })

  const decide = async (ids) => {
    setBusy(true)
    try {
      await api.agentDecide(run.id, ids)
      if (ids.length) { await reload(); go('plan'); toast(`${ids.length} suggestion${ids.length > 1 ? 's' : ''} added`) }
      else { closeSheet(); toast('Plan dismissed') }
      onDone?.()
    } catch (e) { toast(e.message) } finally { setBusy(false) }
  }

  if (!waiting.length) {
    return (
      <>
        <h2>Nothing to rescue</h2>
        <p className="muted small" style={{ margin: '6px 0 16px' }}>{run.summary || 'No food is close to expiry, so there is nothing to plan.'}</p>
        <button className="btn" onClick={closeSheet}>OK</button>
      </>
    )
  }

  return (
    <>
      <h2>Your rescue plan</h2>
      {run.summary && <p className="muted small" style={{ marginBottom: 6 }}>{run.summary}</p>}
      <h2 className="sec">Meals</h2>
      {meals.map((a) => (
        <label className="shop pick" key={a.id}>
          <input type="checkbox" checked={picked.has(a.id)} onChange={() => toggle(a.id)} aria-label={`Add ${a.name}`} />
          <span>
            <b>{a.emoji} {a.name}</b>
            <div className="small muted">{fmtDay(parse(a.date))} · ⏱ {a.minutes} mins</div>
            <div>{a.uses_names.map((n) => <span key={n} className="pill exp">uses {n}</span>)}</div>
          </span>
        </label>
      ))}
      {shop.length > 0 && <h2 className="sec">To buy</h2>}
      {shop.map((a) => (
        <label className="shop pick" key={a.id}>
          <input type="checkbox" checked={picked.has(a.id)} onChange={() => toggle(a.id)} aria-label={`Add ${a.name}`} />
          <span>{a.name}</span>
        </label>
      ))}
      <div className="stack" style={{ marginTop: 16 }}>
        <button className="btn" disabled={busy || !picked.size} onClick={() => decide([...picked])}>Add {picked.size} to my plan</button>
        <button className="btn ghost" disabled={busy} onClick={() => decide([])}>Not now</button>
      </div>
      <p className="note">Planned by AI from your inventory in {run.steps} steps. Nothing is saved until you add it.</p>
      <p className="note">Suggestions are for guidance only. Check allergies and food safety before cooking.</p>
    </>
  )
}
