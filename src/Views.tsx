import { useMemo, useState, type FormEvent } from "react"
import { ArrowRight, Bot, Check, ChevronRight, MessageCircle, Pencil, Plus, Send, Sparkles, Trash2, WalletCards, Zap } from "lucide-react"
import { api, ApiError } from "./api"
import { Button, CardVisual, EmptyState, Field, LoadingBlock, Notice, SelectField, categories, money, nullablePercent, rewardRateLabel, titleCase } from "./components"
import { MoneyMoment } from "./MoneyMoment"
import type { CreditCard, FinancialProfile, PurchaseAnalysis, Recommendation, User, WalletCard } from "./types"

export type ViewProps = { token: string; user: User; profile: FinancialProfile | null; wallet: WalletCard[]; cards: CreditCard[]; loading: boolean; refresh: () => Promise<void>; navigate: (page: string) => void; onAccountDeleted: () => Promise<void> }

export function Dashboard({ profile, wallet, loading, navigate }: ViewProps) {
  if (loading) return <LoadingBlock />
  const firstName = profile?.name.trim().split(/\s+/)[0] || "there"
  return <div className="page-content home-page">
    <header className="home-hero">
      <div className="home-hero-copy">
        <span className="hero-kicker"><span/> YOUR PERSONAL CARD GUIDE</span>
        <p className="hero-greeting">Hey, {firstName}.</p>
        <h1>Make every dollar<br className="desktop-break"/> work <em>smarter.</em></h1>
        <p>Find the right credit cards, reduce unnecessary fees, and get more from purchases you already make.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
        <div className="hero-card back-card"><div className="art-chip"/><span>REWARDS</span><div className="art-lines"/></div>
        <div className="hero-card front-card"><div className="art-card-head"><div className="art-chip"/><Sparkles size={26}/></div><span>savora.</span><small>MAKE IT COUNT</small></div>
        <div className="hero-token"><Zap size={20}/></div>
      </div>
    </header>
    <div className="section-heading"><div><span className="eyebrow">TWO SIMPLE TOOLS</span><h2>What are we doing today?</h2></div></div>
    <section className="savora-feature-grid" aria-label="Choose what to do">
      <article className="panel savora-feature feature-profile"><div className="feature-top"><div className="big-icon"><Sparkles /></div><span className="feature-number">01 / FIND</span></div>
        <h2>Find my best credit card</h2><p>Compare cards using your spending, savings, banking preferences and lifestyle.</p>
        <div className="feature-meta"><Check size={16}/>{profile ? "Your profile is ready to review" : "Start with your financial profile"}</div>
        <Button onClick={() => navigate(profile ? "discover" : "profile")}>{profile ? "Analyze my profile" : "Set up my profile"}<ArrowRight size={17} /></Button>
        {profile && <button className="link-button" onClick={() => navigate("profile")}>Update my financial profile</button>}
      </article>
      <article className="panel savora-feature feature-purchase"><div className="feature-top"><div className="big-icon"><Zap /></div><span className="feature-number">02 / SPEND</span></div>
        <h2>Analyze a purchase</h2><p>Compare your existing cards and find out which one to use before you pay.</p>
        <div className="feature-meta"><WalletCards size={16}/>{wallet.length ? wallet.length + " card(s) in your wallet" : "Add your cards by name only"}</div>
        <Button onClick={() => navigate(wallet.length ? "analyze" : "wallet")}>{wallet.length ? "Analyze purchase" : "Add my cards"}<ArrowRight size={17} /></Button>
      </article>
    </section>
    <MoneyMoment />
    <p className="savora-footnote">Estimates depend on the information you provide and the available card terms. Always confirm eligibility with the issuer.</p>
  </div>
}

export function WalletView({ token, wallet, cards, loading, refresh }: ViewProps) {
  const [adding, setAdding] = useState(false)
  const [selected, setSelected] = useState("")
  const [nickname, setNickname] = useState("")
  const [busy, setBusy] = useState("")
  const [error, setError] = useState("")
  const available = cards.filter((card) => !wallet.some((item) => item.creditCard.id === card.id))
  async function add(event: FormEvent) { event.preventDefault(); setBusy("add"); setError(""); try { await api.addToWallet(token, selected, nickname.trim() || undefined); setAdding(false); setSelected(""); setNickname(""); await refresh() } catch (caught) { setError(caught instanceof ApiError ? caught.message : "Unable to add this card") } finally { setBusy("") } }
  async function remove(id: string) { setBusy(id); setError(""); try { await api.removeFromWallet(token, id); await refresh() } catch (caught) { setError(caught instanceof ApiError ? caught.message : "Unable to remove this card") } finally { setBusy("") } }
  if (loading) return <LoadingBlock />
  return <div className="page-content"><header className="page-header"><div><span className="eyebrow">Your cards</span><h1>My cards.</h1><p>Select card names from the catalog. Savora never asks for your card number, CVV, expiry date, or card login.</p></div><Button onClick={() => setAdding(!adding)} disabled={!available.length}><Plus size={18} />Add a card</Button></header>
    {error && <Notice onClose={() => setError("")}>{error}</Notice>}
    {adding && <form className="panel inline-form" onSubmit={add}><div className="panel-heading"><div><span className="eyebrow">Card catalog</span><h2>Add to your wallet</h2></div></div><div className="form-row"><SelectField label="Credit card" value={selected} onChange={(event) => setSelected(event.target.value)} required><option value="">Choose a card</option>{available.map((card) => <option value={card.id} key={card.id}>{card.name} · {card.issuer}</option>)}</SelectField><Field label="Nickname (optional)" value={nickname} maxLength={80} placeholder="My everyday card" onChange={(event) => setNickname(event.target.value)} /></div><div className="form-actions"><Button type="button" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button><Button type="submit" busy={busy === "add"}>Add card</Button></div></form>}
    {wallet.length ? <div className="card-grid">{wallet.map((item) => <article className="panel wallet-card" key={item.id}><CardVisual card={item.creditCard} /><div className="wallet-card-info"><div><span className="eyebrow">{item.nickname || item.creditCard.issuer}</span><h2>{item.creditCard.name}</h2></div><div className="card-stats"><span><small>Base earn</small><strong>{rewardRateLabel(item.creditCard.baseRewardRate, item.creditCard.baseRewardRateType)}</strong></span><span><small>Annual fee</small><strong>{item.creditCard.annualFee === null ? "Not published" : money(item.creditCard.annualFee)}</strong></span><span><small>FX fee</small><strong>{nullablePercent(item.creditCard.foreignTransactionFee)}</strong></span></div><div className="tags">{item.creditCard.rewardRules.slice(0, 3).map((rule) => <span key={rule.id}>{rewardRateLabel(rule.earnRate ?? rule.multiplier, rule.rateType)} {titleCase(rule.category)}</span>)}</div><Button variant="ghost" busy={busy === item.id} onClick={() => remove(item.id)}><Trash2 size={16} />Remove</Button></div></article>)}</div> : <div className="panel"><EmptyState icon={<WalletCards />} title="Your cards have entered the chat. Almost." copy="Add the cards you use today. Savora compares their rewards whenever you make a purchase." action={<Button onClick={() => setAdding(true)} disabled={!available.length}><Plus size={17} />Add your first card</Button>} /></div>}
  </div>
}

export function AnalyzerView(props: ViewProps) {
  const { token, wallet, navigate } = props
  const [merchant, setMerchant] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [result, setResult] = useState<PurchaseAnalysis | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  async function analyze(event: FormEvent) { event.preventDefault(); setBusy(true); setError(""); try { setResult(await api.analyzePurchase(token, { merchant: merchant.trim() || undefined, amount: Number(amount), currency: "CAD", category })) } catch (caught) { setError(caught instanceof ApiError ? caught.message : "Unable to analyze this purchase") } finally { setBusy(false) } }
  return <div className="page-content narrow"><header className="page-header"><div><span className="eyebrow">Smart spending</span><h1>Which card should I use?</h1><p>Compare estimated rewards for a Canadian-dollar purchase. Confirm merchant acceptance and reward caps before paying.</p></div></header>
    {!wallet.length && <Notice type="info">Add at least one card to your wallet before analyzing a purchase. <button className="link-button" onClick={() => navigate("wallet")}>Add cards</button></Notice>}
    <form className="panel analyzer-form" onSubmit={analyze}><div className="form-intro"><span className="eyebrow">TRANSACTION DETAILS</span><h2>Before you tap.</h2><p>Enter your planned purchase in Canadian dollars.</p></div><div className="form-row"><Field label="Purchase amount (CAD)" type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} required /><Field label="Merchant (optional)" placeholder="Where are you shopping?" maxLength={200} value={merchant} onChange={(event) => setMerchant(event.target.value)} /></div><SelectField label="Spending category" value={category} required onChange={(event) => setCategory(event.target.value)}><option value="">Choose the likely merchant category</option>{categories.map((item) => <option value={item} key={item}>{titleCase(item)}</option>)}</SelectField>{error && <Notice>{error}</Notice>}<div className="analyzer-actions"><small>Estimates only · No payment is made</small><Button type="submit" busy={busy} disabled={!wallet.length}><Sparkles size={18} />Compare my cards</Button></div></form>{!result && !error && <MoneyMoment compact />}
    {result && <section className="results"><span className="eyebrow">Your best match</span><article className="result-winner"><div className="winner-mark"><Check /></div><div><small>Use this card</small><h2>{result.recommendation.card.name}</h2><p>{result.recommendation.card.issuer} · {result.recommendation.card.network}</p></div><div className="winner-value"><small>Estimated reward value</small><strong>{result.recommendation.breakdown.valuationAvailable === false ? "Not valued" : money(result.recommendation.breakdown.estimatedValueCad ?? result.recommendation.breakdown.estimatedValue)}</strong><span>{result.recommendation.breakdown.valuationAvailable === false ? `${result.recommendation.breakdown.totalReward} ${result.recommendation.breakdown.rewardCurrency}` : "Based on selected category; acceptance and prior cap usage are not verified"}</span></div></article>{result.alternatives.length > 0 && <div className="alternatives"><h3>How your other cards compare</h3>{result.alternatives.map((item, index) => <div key={item.card.id}><span>{index + 2}</span><div><strong>{item.card.name}</strong><small>{item.card.issuer}</small></div><b>{item.breakdown.valuationAvailable === false ? "Not valued" : money(item.breakdown.estimatedValueCad ?? item.breakdown.estimatedValue)}</b></div>)}</div>}<div className="embedded-assistant"><AssistantView {...props} /></div></section>}
  </div>
}

export function DiscoverView(props: ViewProps) {
  const { token, profile, loading, navigate } = props
  const [items, setItems] = useState<Recommendation[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function load() { setBusy(true); setError(""); try { setItems(await api.recommendations(token)) } catch (caught) { setError(caught instanceof ApiError ? caught.message : "Unable to load recommendations") } finally { setBusy(false) } }
  if (loading) return <LoadingBlock />
  return <div className="page-content"><header className="page-header"><div><span className="eyebrow">Recommendations</span><h1>Find my best credit card.</h1><p>Personalized estimates based on your financial profile.</p><button className="link-button" onClick={() => navigate("profile")}>Edit financial profile</button></div>{profile && <Button onClick={load} busy={busy}><Sparkles size={18} />{items ? "Refresh picks" : "Get my picks"}</Button>}</header>
    {!profile ? <div className="panel"><EmptyState icon={<Sparkles />} title="Tell us about your goals first" copy="Your profile gives Savora the information it needs to compare cards for your spending." action={<Button onClick={() => navigate("profile")}>Complete profile</Button>} /></div> : <>{error && <Notice>{error}</Notice>}{items === null ? <div className="discover-hero panel"><div className="big-icon"><Sparkles /></div><h2>Your top matches, minus the guesswork.</h2><p>Savora compares annual rewards, card fees and potential banking savings using your profile.</p><Button onClick={load} busy={busy}>Show my picks <ArrowRight size={18} /></Button></div> : items.length ? <div className="recommendation-grid">{items.map((item) => <article className={`panel recommendation-card ${item.rank === 1 ? "top" : ""}`} key={item.card.id}><div className="recommendation-rank"><b>0{item.rank}</b>{item.rank === 1 && <span><Sparkles size={13}/> Best match</span>}</div><div className="recommendation-identity"><span className="eyebrow">{item.card.issuer}</span><h2>{item.card.name}</h2><span className="network-label">{item.card.network}</span></div><div className="annual-value"><small>Estimated annual net value</small><strong>{money(item.estimatedOngoingValue ?? item.estimatedAnnualValue)}</strong><div className="value-breakdown"><span>Annual rewards <b>{money(item.estimatedRewards)}</b></span><span>Current card fee <b>{money(item.effectiveAnnualFee ?? item.annualFee)}</b></span></div>{item.pointValuation?.valueCad != null && <span>Point valuation: {Number((item.pointValuation.valueCad * 100).toFixed(3))}¢ per point ({item.pointValuation.source === "USER" ? "your estimate" : "published redemption assumption"})</span>}{item.firstYearValue !== null && item.firstYearValue !== undefined && <span>Estimated first year (before potential banking changes): {money(item.firstYearValue)}</span>}</div><div className="reason-list"><h3>Why this card?</h3><span className="eligibility-line">{item.eligibility === "ELIGIBLE" || item.alreadyOwned ? <Check size={15}/> : <span className="unknown-dot"/>}{item.alreadyOwned ? "Already in your wallet" : `Eligibility: ${item.eligibility === "UNKNOWN" ? "Not confirmed" : titleCase(item.eligibility.toLowerCase())}`}</span>{item.reasons.map((reason) => <span key={reason}><Check size={15} />{reason}</span>)}{item.drawbacks.map((drawback) => <span className="drawback" key={drawback}>− {drawback}</span>)}</div><BankingScenario scenario={item.bankingSwitchScenario} />{item.card.applicationUrl && <a className="button secondary" href={item.card.applicationUrl} target="_blank" rel="noreferrer">View card <ArrowRight size={16} /></a>}</article>)}</div> : <div className="panel"><EmptyState icon={<Check />} title="No comparable recommendations" copy="Some card terms or reward valuations may be missing. Check your profile and ask Savora for details." /></div>}{items && items.length > 0 && <div className="embedded-assistant"><AssistantView {...props} /></div>}</>}
  </div>
}

function BankingScenario({ scenario }: { scenario: Recommendation["bankingSwitchScenario"] }) {
  if (!scenario || scenario.status !== "POTENTIALLY_ELIGIBLE") return null
  return <details className="optional-details banking-scenario">
    <summary>Potential banking fee rebate <ChevronRight size={16}/></summary>
    <p>{scenario.bankingPackage?.name ?? "Banking package"} · hypothetical only</p>
    <dl className="bank-breakdown"><div><dt>Qualifying balance for modeled waiver</dt><dd>{scenario.requiredMinimumBalanceCad == null ? "Unknown" : money(scenario.requiredMinimumBalanceCad)}</dd></div><div><dt>Potential card fee rebate</dt><dd>{scenario.cardFeeRebateCad == null ? "Unknown" : money(scenario.cardFeeRebateCad)}</dd></div><div><dt>Estimated lost annual interest</dt><dd>{scenario.estimatedLostInterestCad == null ? "Unknown" : money(scenario.estimatedLostInterestCad)}</dd></div><div className="bank-net"><dt>Estimated annual improvement</dt><dd>{scenario.estimatedAnnualImprovementCad == null ? "Unknown" : money(scenario.estimatedAnnualImprovementCad)}</dd></div></dl>
    <p className="section-copy">{scenario.opportunityCostAssumption ?? "This is a conditional rebate, not proof that switching banks saves money."}</p>
  </details>
}

const emptyProfile: Omit<FinancialProfile, "id" | "userId"> = {
  name: "",
  province: "ON",
  financialGoals: [],
  spendingPreferences: {},
  travelPreferences: {},
  rewardPreferences: {},
  annualFeePreference: "any",
  bankingRelationships: {},
  additionalPreferences: {}
}
const provinces = ["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"]
const goalOptions = ["Travel more", "Save money", "Build credit", "Save for a home", "Maximize rewards"]
const bankOptions = [
  ["rbc", "RBC"],
  ["td", "TD"],
  ["cibc", "CIBC"],
  ["scotiabank", "Scotiabank"],
  ["bmo", "BMO"],
  ["national-bank", "National Bank"],
  ["tangerine", "Tangerine"],
  ["simplii", "Simplii"],
] as const
const profileSpendCategories = [
  ["groceries", "Groceries"],
  ["dining", "Dining / restaurants"],
  ["gas", "Gas"],
  ["transit", "Transit"],
  ["recurring-bills", "Recurring bills"],
  ["travel", "Travel"],
  ["shopping", "Shopping"],
  ["other", "Other"],
] as const

export function ProfileView({ token, user, profile, cards, loading, refresh, onAccountDeleted }: ViewProps) {
  const initial = useMemo(() => profile
    ? {
        ...emptyProfile,
        ...profile,
        annualPersonalIncome: profile.annualPersonalIncome ?? undefined,
        annualHouseholdIncome: profile.annualHouseholdIncome ?? undefined,
        monthlyExpenses: profile.monthlyExpenses ?? undefined,
        monthlySavings: profile.monthlySavings ?? undefined,
        spendingPreferences: profile.spendingPreferences ?? {},
        travelPreferences: profile.travelPreferences ?? {},
        bankingRelationships: profile.bankingRelationships ?? {},
        additionalPreferences: profile.additionalPreferences ?? {},
      }
    : emptyProfile, [profile])
  const [form, setForm] = useState(initial)
  const [email, setEmail] = useState(user.email)
  const [busy, setBusy] = useState("")
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null)

  const update = (key: string, value: unknown) =>
    setForm((current) => ({ ...current, [key]: value }))

  const numberValue = (value: unknown) =>
    value === "" || value === undefined || value === null ? undefined : Number(value)

  function toggleGoal(goal: string) {
    update(
      "financialGoals",
      form.financialGoals.includes(goal)
        ? form.financialGoals.filter((item) => item !== goal)
        : [...form.financialGoals, goal],
    )
  }

  function toggleBank(slug: string) {
    setForm((current) => {
      const next = { ...current.bankingRelationships }
      if (next[slug]?.hasAccount) delete next[slug]
      else next[slug] = { hasAccount: true }
      return { ...current, bankingRelationships: next }
    })
  }

  function updateBank(slug: string, patch: Partial<NonNullable<FinancialProfile["bankingRelationships"][string]>>) {
    setForm(current => ({ ...current, bankingRelationships: { ...current.bankingRelationships, [slug]: { ...current.bankingRelationships[slug], hasAccount: true, ...patch } } }))
  }

  function updateSpend(category: string, value: string) {
    setForm((current) => {
      const next = { ...current.spendingPreferences }
      if (value === "") delete next[category]
      else next[category] = Math.max(0, Number(value))
      return { ...current, spendingPreferences: next }
    })
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault()
    setBusy("profile")
    setMessage(null)
    try {
      await api.saveProfile(token, {
        ...form,
        annualPersonalIncome: numberValue(form.annualPersonalIncome),
        annualHouseholdIncome: numberValue(form.annualHouseholdIncome),
        monthlyExpenses: numberValue(form.monthlyExpenses),
        monthlySavings: numberValue(form.monthlySavings),
        travelPreferences: {
          annualForeignCurrencySpendCad: numberValue(form.travelPreferences.annualForeignCurrencySpendCad),
          travelsPerYear: numberValue(form.travelPreferences.travelsPerYear),
        },
        additionalPreferences: {
          ...form.additionalPreferences,
          approximateSavingsCad: numberValue(form.additionalPreferences.approximateSavingsCad),
          maxAnnualFeeCad: numberValue(form.additionalPreferences.maxAnnualFeeCad),
          maxMaintainableBalanceCad: numberValue(form.additionalPreferences.maxMaintainableBalanceCad),
          currentSavingsInterestPct: numberValue(form.additionalPreferences.currentSavingsInterestPct),
          currentMonthlyBankFeeCad: numberValue(form.additionalPreferences.currentMonthlyBankFeeCad),
        },
      })
      await refresh()
      setMessage({ type: "success", text: "Your answers are saved. Savora can now personalize your recommendations." })
    } catch (caught) {
      setMessage({ type: "error", text: caught instanceof ApiError ? caught.message : "Unable to save your profile" })
    } finally {
      setBusy("")
    }
  }

  async function saveEmail(event: FormEvent) {
    event.preventDefault()
    setBusy("email")
    setMessage(null)
    try {
      await api.updateUser(token, email.trim().toLowerCase())
      await refresh()
      setMessage({ type: "success", text: "Your email has been updated." })
    } catch (caught) {
      setMessage({ type: "error", text: caught instanceof ApiError ? caught.message : "Unable to update your email" })
    } finally {
      setBusy("")
    }
  }

  async function deleteAccount() {
    const confirmed = window.confirm("Delete your Savora account and saved profile? This cannot be undone.")
    if (!confirmed) return
    setBusy("delete-account")
    setMessage(null)
    try {
      await api.deleteUser(token)
      await onAccountDeleted()
    } catch (caught) {
      setMessage({ type: "error", text: caught instanceof ApiError ? caught.message : "Unable to delete your account" })
      setBusy("")
    }
  }

  if (loading) return <LoadingBlock />

  return <div className="page-content narrow">
    <header className="page-header">
      <div>
        <span className="eyebrow">Simple profile</span>
        <h1>Tell us about your spending</h1>
        <p>No bank logins, account numbers, or card numbers. Just a few estimates to personalize Savora.</p>
      </div>
    </header>

    {message && <Notice type={message.type} onClose={() => setMessage(null)}>{message.text}</Notice>}

    <form className="panel profile-form" onSubmit={saveProfile}>
      <div className="panel-heading">
        <div><span className="eyebrow">About you</span><h2>Basic information</h2></div>
        <Pencil size={20} />
      </div>

      <div className="form-row">
        <Field label="Name" value={form.name} onChange={(event) => update("name", event.target.value)} required />
        <SelectField label="Province or territory" value={form.province} onChange={(event) => update("province", event.target.value)}>
          {provinces.map((item) => <option key={item}>{item}</option>)}
        </SelectField>
      </div>

      <h3>Income & savings</h3>
      <p className="section-copy">Approximate amounts are enough. Exclude money reserved for emergencies or upcoming expenses.</p>
      <div className="form-row three">
        <Field label="Annual personal income" type="number" min="0" step="100" value={form.annualPersonalIncome ?? ""} onChange={(event) => update("annualPersonalIncome", event.target.value)} placeholder="$0" />
        <Field label="Annual household income (optional)" type="number" min="0" step="100" value={form.annualHouseholdIncome ?? ""} onChange={(event) => update("annualHouseholdIncome", event.target.value)} placeholder="$0" />
        <Field label="Accessible savings (CAD)" type="number" min="0" step="100" value={form.additionalPreferences.approximateSavingsCad ?? ""} onChange={(event) => setForm((current) => ({ ...current, additionalPreferences: { ...current.additionalPreferences, approximateSavingsCad: numberValue(event.target.value) } }))} placeholder="$0" />
      </div>

      <h3>Which banks do you use?</h3>
      <p className="section-copy">Select bank names only. Savora does not connect to your accounts.</p>
      <div className="choice-grid">
        {bankOptions.map(([slug, label]) => {
          const selected = Boolean(form.bankingRelationships[slug]?.hasAccount)
          return <button type="button" className={selected ? "selected" : ""} onClick={() => toggleBank(slug)} key={slug}>
            {selected && <Check size={15} />}{label}
          </button>
        })}
      </div>

      {bankOptions.filter(([slug]) => form.bankingRelationships[slug]?.hasAccount).map(([slug,label]) => {
        const relationship = form.bankingRelationships[slug]
        const packages = Array.from(new Map(cards.filter(card => card.issuerSlug === slug).flatMap(card => (card.feeRebateRules ?? []).map(rule => [rule.bankingPackage.slug, rule.bankingPackage.name] as const))).entries())
        if (!relationship) return null
        return <div className="optional-details banking-scenario" key={slug}>
          <h3>{label} account details</h3>
          <SelectField label="Current bank package" value={relationship.packageSlug ?? ""} onChange={event => updateBank(slug,{packageSlug:event.target.value || undefined})}>
            <option value="">Not sure / not listed</option>
            {packages.map(([key,name]) => <option key={key} value={key}>{name}</option>)}
            <option value="other">Other / regular savings account</option>
          </SelectField>
          <div className="form-row">
            <Field label="Minimum daily chequing balance (CAD)" type="number" min="0" value={relationship.maintainedDailyBalance ?? ""} onChange={event => updateBank(slug,{maintainedDailyBalance:numberValue(event.target.value)})}/>
            <Field label="Qualifying combined balance (CAD)" type="number" min="0" value={relationship.combinedBalance ?? ""} onChange={event => updateBank(slug,{combinedBalance:numberValue(event.target.value),eligibleBalance:numberValue(event.target.value)})}/>
          </div>
          <SelectField label="Is the card fee rebate available (not used for another card)?" value={relationship.cardFeeRebateAvailable === undefined ? "" : relationship.cardFeeRebateAvailable ? "yes" : "no"} onChange={event => updateBank(slug,{cardFeeRebateAvailable:event.target.value === "" ? undefined : event.target.value === "yes"})}>
            <option value="">Not sure</option><option value="yes">Yes</option><option value="no">No, already used</option>
          </SelectField>
        </div>
      })}
      <h3>Reduce banking and card fees</h3>
      <SelectField label="Would you consider upgrading your current bank package?" value={form.additionalPreferences.willingToUpgradeBankPackage ? "yes" : "no"} onChange={event => setForm(current => ({...current,additionalPreferences:{...current.additionalPreferences,willingToUpgradeBankPackage:event.target.value === "yes"}}))}><option value="no">No</option><option value="yes">Yes</option></SelectField>
      <p className="section-copy">Some bank packages offer annual card fee rebates. Savora compares potential savings with the interest you may give up.</p>
      <div className="form-row">
            <SelectField label="Would you move accessible savings to another bank?" value={form.additionalPreferences.willingToSwitchBanks ? "yes" : "no"} onChange={(event) => setForm((current) => ({ ...current, additionalPreferences: { ...current.additionalPreferences, willingToSwitchBanks: event.target.value === "yes" } }))}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </SelectField>
          </div>
      {(form.additionalPreferences.willingToSwitchBanks || form.additionalPreferences.willingToUpgradeBankPackage) && <div className="form-row three">
        <Field label="Maximum savings you would maintain (CAD)" type="number" min="0" step="1" value={form.additionalPreferences.maxMaintainableBalanceCad ?? ""} onChange={(event) => setForm(current => ({ ...current, additionalPreferences: { ...current.additionalPreferences, maxMaintainableBalanceCad: numberValue(event.target.value) } }))} />
        <Field label="Current savings interest (%)" type="number" min="0" max="100" step="0.01" value={form.additionalPreferences.currentSavingsInterestPct ?? ""} onChange={(event) => setForm(current => ({ ...current, additionalPreferences: { ...current.additionalPreferences, currentSavingsInterestPct: numberValue(event.target.value) } }))} />
        <Field label="Monthly banking fee that would be eliminated (CAD)" type="number" min="0" step="0.01" value={form.additionalPreferences.currentMonthlyBankFeeCad ?? ""} onChange={(event) => setForm(current => ({ ...current, additionalPreferences: { ...current.additionalPreferences, currentMonthlyBankFeeCad: numberValue(event.target.value) } }))} />
      </div>}
      <h3>Typical monthly spending</h3>
      <p className="section-copy">Rough estimates are fine. Enter only the categories you regularly use.</p>
      <div className="form-row three spending-grid">
        {profileSpendCategories.map(([slug, label]) =>
          <Field key={slug} label={label} type="number" min="0" step="10" value={form.spendingPreferences[slug] ?? ""} onChange={(event) => updateSpend(slug, event.target.value)} placeholder="$0" />
        )}
      </div>

      <details className="optional-details">
        <summary>
          <span><strong>Optional details</strong><small>Travel, fee preferences and goals</small></span>
          <ChevronRight size={18} />
        </summary>
        <div className="optional-details-body">
          <h3>Travel</h3>
          <div className="form-row">
            <Field label="Trips per year" type="number" min="0" step="1" value={form.travelPreferences.travelsPerYear ?? ""} onChange={(event) => setForm((current) => ({ ...current, travelPreferences: { ...current.travelPreferences, travelsPerYear: Number(event.target.value) || undefined } }))} placeholder="0" />
            <Field label="Foreign-currency spending per year" type="number" min="0" step="100" value={form.travelPreferences.annualForeignCurrencySpendCad ?? ""} onChange={(event) => setForm((current) => ({ ...current, travelPreferences: { ...current.travelPreferences, annualForeignCurrencySpendCad: Number(event.target.value) || undefined } }))} placeholder="$0" />
          </div>

          <h3>Preferences</h3>
          <div className="form-row">
            <SelectField label="Annual fee preference" value={form.annualFeePreference} onChange={(event) => update("annualFeePreference", event.target.value)}>
              <option value="none">No annual fee</option>
              <option value="low">Keep the fee low</option>
              <option value="any">Any fee if the value is worth it</option>
            </SelectField>
            {form.annualFeePreference === "low"
              ? <Field label="Maximum annual fee" type="number" min="0" step="10" value={form.additionalPreferences.maxAnnualFeeCad ?? ""} onChange={(event) => setForm((current) => ({ ...current, additionalPreferences: { ...current.additionalPreferences, maxAnnualFeeCad: Number(event.target.value) || undefined } }))} placeholder="$120" />
              : <SelectField label="Costco membership" value={form.additionalPreferences.hasCostcoMembership === undefined ? "" : form.additionalPreferences.hasCostcoMembership ? "yes" : "no"} onChange={(event) => setForm((current) => ({ ...current, additionalPreferences: { ...current.additionalPreferences, hasCostcoMembership: event.target.value === "" ? undefined : event.target.value === "yes" } }))}>
                  <option value="">Prefer not to say</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </SelectField>}
          </div>

          {form.annualFeePreference === "low" && <div className="form-row">
            <SelectField label="Costco membership" value={form.additionalPreferences.hasCostcoMembership === undefined ? "" : form.additionalPreferences.hasCostcoMembership ? "yes" : "no"} onChange={(event) => setForm((current) => ({ ...current, additionalPreferences: { ...current.additionalPreferences, hasCostcoMembership: event.target.value === "" ? undefined : event.target.value === "yes" } }))}>
              <option value="">Prefer not to say</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </SelectField>
          </div>}

          <h3>Reward redemption values</h3>
          <p className="section-copy">Some travel points have no fixed cash value. Add your own estimated cents per point if you know how you will redeem them. Leave blank if unsure.</p>
          <div className="form-row three">
            {Array.from(new Map(cards.flatMap(card => card.rewardProgram && card.rewardProgram.rewardKind !== "CASHBACK" && card.rewardProgram.pointValueCad == null ? [[card.rewardProgram.slug, card.rewardProgram.name] as const] : [])).entries()).map(([slug,name]) => <Field key={slug} label={name + " (cents / point)"} type="number" min="0" step="0.001" value={form.rewardPreferences.pointValuesCad?.[slug] === undefined ? "" : Number((form.rewardPreferences.pointValuesCad[slug] * 100).toFixed(3))} onChange={event => {
              const input = event.target.value
              setForm(current => { const values = {...current.rewardPreferences.pointValuesCad}; if (input === "") delete values[slug]; else values[slug] = Number(input) / 100; return {...current,rewardPreferences:{...current.rewardPreferences,pointValuesCad:values}} })
            }}/>)}
          </div>
          <h3>Goals</h3>
          <div className="choice-grid">
            {goalOptions.map((goal) => <button type="button" className={form.financialGoals.includes(goal) ? "selected" : ""} onClick={() => toggleGoal(goal)} key={goal}>
              {form.financialGoals.includes(goal) && <Check size={15} />}{goal}
            </button>)}
          </div>
        </div>
      </details>

      <div className="privacy-note">
        <strong>Your privacy</strong>
        <span>Savora only uses the answers you enter here. We do not ask for bank usernames, passwords, account numbers, or credit-card numbers.</span>
      </div>

      <div className="form-actions"><Button type="submit" busy={busy === "profile"}>Save answers</Button></div>
    </form>

    <form className="panel account-form" onSubmit={saveEmail}>
      <div className="panel-heading"><div><span className="eyebrow">Account</span><h2>Sign-in details</h2></div></div>
      <div className="account-row">
        <Field label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <Button type="submit" variant="secondary" busy={busy === "email"}>Update email</Button>
      </div>
    </form>

    <section className="panel account-form">
      <div className="panel-heading"><div><span className="eyebrow">Account control</span><h2>Delete account</h2></div></div>
      <p className="section-copy">Permanently delete your Savora account, profile, wallet selections, and saved app data.</p>
      <div className="form-actions"><Button type="button" variant="danger" busy={busy === "delete-account"} onClick={deleteAccount}>Delete account</Button></div>
    </section>
  </div>
}

type ChatMessage = { role: "user" | "assistant"; content: string }

export function AssistantView({ token }: ViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState("")
  const [conversationId, setConversationId] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function send(event: FormEvent) { event.preventDefault(); const message = text.trim(); if (!message) return; setMessages((items) => [...items, { role: "user", content: message }]); setText(""); setBusy(true); setError(""); try { const result = await api.chat(token, message, conversationId); setConversationId(result.conversationId); setMessages((items) => [...items, { role: "assistant", content: result.message }]) } catch (caught) { const detail = caught instanceof ApiError && caught.status === 404 ? "The AI assistant is not enabled on this server." : caught instanceof ApiError ? caught.message : "Unable to reach the assistant"; setError(detail) } finally { setBusy(false) } }
  const prompts = ["Give me three short suggestions to improve my card benefits.", "Should I consider a card with an annual fee?", "Would moving savings actually save me money?"]
  return <div className="assistant-page"><header className="assistant-header"><div className="bot-avatar"><Bot /></div><div><span className="eyebrow">Savora assistant</span><h1>Ask Savora <MessageCircle size={17} /></h1></div><span className="status"><i />AI-powered</span></header><div className="chat-body">{messages.length === 0 ? <div className="chat-welcome"><div className="big-icon"><Sparkles /></div><h2>Let’s make sense of the fine print.</h2><p>I can use your Savora profile, wallet, and recommendations to help you make sense of your options.</p><div>{prompts.map((prompt) => <button key={prompt} onClick={() => setText(prompt)}>{prompt}<ArrowRight size={15} /></button>)}</div></div> : <div className="messages" aria-live="polite">{messages.map((message, index) => <div className={`message ${message.role}`} key={index}>{message.role === "assistant" && <span><Bot size={17} /></span>}<p>{message.role === "assistant" ? message.content.split(/(\*\*[^*]+\*\*)/g).map((part, i) => part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2,-2)}</strong> : part) : message.content}</p></div>)}{busy && <div className="message assistant"><span><Bot size={17}/></span><p className="thinking-message">Checking the numbers…</p></div>}</div>}{error && <Notice onClose={() => setError("")}>{error}</Notice>}</div><form className="chat-compose" onSubmit={send}><input aria-label="Message Savora" placeholder="Ask Savora anything about your cards..." maxLength={4000} value={text} onChange={(event) => setText(event.target.value)} /><Button type="submit" busy={busy} disabled={!text.trim()} aria-label="Send message"><Send size={18} /></Button></form><p className="ai-disclaimer">Savora can make mistakes. Verify important financial decisions.</p></div>
}
