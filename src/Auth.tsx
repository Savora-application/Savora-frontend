import { useState, type FormEvent } from "react"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { api, ApiError } from "./api"
import { Button, Field, Logo, Notice } from "./components"
import { MoneyMoment } from "./MoneyMoment"
import type { AuthResult } from "./types"

export default function Auth({ onAuthenticated, sessionNotice }: { onAuthenticated: (result: AuthResult) => void; sessionNotice?: string }) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      onAuthenticated(mode === "login" ? await api.login(email.trim().toLowerCase(), password) : await api.register(email.trim().toLowerCase(), password))
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Unable to reach Savora. Check that the API is running.")
    } finally {
      setBusy(false)
    }
  }

  return <main className="auth-shell">
    <section className="auth-story">
      <Logo />
      <div className="auth-pitch">
        <span className="auth-kicker">SMARTER SPENDING · CANADA</span>
        <h1>Good cards.<br/><em>Better choices.</em></h1>
        <p>Find credit cards that fit your spending and banking needs, then choose the right card for each purchase.</p>
        <div className="auth-benefits">
          <div><ShieldCheck /><span><strong>No payment credentials required</strong><small>No bank logins, account numbers, or card numbers.</small></span></div>
        </div>
      </div>
      <MoneyMoment compact /><p className="auth-foot">Built for Canada. No unnecessary spending required.</p>
    </section>
    <section className="auth-panel">
      <div className="auth-form-wrap">
        <span className="mobile-logo"><Logo /></span>
        <div className="auth-heading"><span className="eyebrow">{mode === "login" ? "Welcome back" : "Get started"}</span><h2>{mode === "login" ? "Sign in to Savora" : "Create your account"}</h2><p>{mode === "login" ? "Welcome back." : "A few simple details are all you need."}</p></div>
        <div className="segmented"><button className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError("") }}>Sign in</button><button className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError("") }}>Create account</button></div>
        {sessionNotice && !error && <Notice type="info">{sessionNotice}</Notice>}
        <form onSubmit={submit}>
          {error && <Notice>{error}</Notice>}
          <Field label="Email address" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <Field label="Password" type="password" placeholder="At least 12 characters" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={12} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required hint={mode === "register" ? "Use 12 or more characters" : undefined} />
          <Button type="submit" busy={busy}>{mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={18} /></Button>
        </form>
        <p className="terms">Savora provides estimates, not guaranteed rewards or card approval.</p>
      </div>
    </section>
  </main>
}
