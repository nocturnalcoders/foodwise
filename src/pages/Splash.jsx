import { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { useUI } from '../lib/ui.jsx'

export default function Splash() {
  const { user, demoSignIn } = useStore()
  const { go, toast } = useUI()
  const [busy, setBusy] = useState(false)

  // Visitors who scan the QR code go straight in with the shared Group 33 account.
  // Sign up / log in stay available from the Login screen after logging out.
  const start = async () => {
    if (busy) return
    if (user) { go('home', { reset: true }); return }
    setBusy(true)
    try { await demoSignIn(); go('home', { reset: true }) }
    catch (e) { toast(e.message); go('login', { reset: true }) }
    finally { setBusy(false) }
  }

  return (
    <div className="splash photo" onClick={start} onKeyDown={(e) => e.key === 'Enter' && start()} role="button" tabIndex={0}>
      <div className="splash-brand">
        <div className="basket">🧺</div>
        <div className="logo">FOODWISE</div>
        <div className="tagline">Manage food, reduce waste, save money</div>
      </div>
      <span className="splash-cta">{busy ? 'Signing in…' : 'Tap to start'}</span>
      <p className="splash-credit">BU3102 Group 33 · James Cook University Singapore</p>
    </div>
  )
}
