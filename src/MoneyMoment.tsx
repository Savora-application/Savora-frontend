import { useState } from "react"
import { ArrowRight, X } from "lucide-react"

const moments = [
  { title: "My bank when I read the fine print.", punchline: "The annual fee was supposed to be a surprise.", expression: "surprised" },
  { title: "Me after choosing the right card for groceries.", punchline: "Same groceries. More rewards. Suddenly a financial genius.", expression: "happy" },
  { title: "My credit card when I pay the full balance.", punchline: "Interest? Never heard of her.", expression: "happy" },
  { title: "Me comparing points with actual dollars.", punchline: "10,000 points sounded a lot more impressive five minutes ago.", expression: "surprised" },
] as const

export function MoneyMoment({ compact = false }: { compact?: boolean }) {
  const [index, setIndex] = useState(0)
  const [hidden, setHidden] = useState(false)
  if (hidden) return null
  const moment = moments[index % moments.length]!
  const happy = moment.expression === "happy"
  return <aside className={`money-moment ${compact ? "compact" : ""}`} aria-label="A little financial humor">
    <div className="moment-illustration" aria-hidden="true">
      <svg viewBox="0 0 150 118" fill="none">
        <ellipse cx="75" cy="105" rx="49" ry="7" fill="#B7D8C1"/>
        <path d="M45 69 28 85M106 69l17 10M55 89l-6 15m45-15 6 15" stroke="#163D30" strokeWidth="5" strokeLinecap="round"/>
        <rect x="36" y="22" width="79" height="70" rx="19" fill="#D7ED8D" stroke="#163D30" strokeWidth="2.5" transform="rotate(-6 75 57)"/>
        <rect x="47" y="33" width="20" height="13" rx="4" fill="#fff9d9" stroke="#163D30" strokeWidth="1.5"/>
        {happy ? <><path d="M53 61q5-8 10 0m25 0q5-8 10 0" stroke="#163D30" strokeWidth="3" strokeLinecap="round"/><path d="M65 70q11 15 22 0" fill="#163D30"/></> : <><circle cx="58" cy="60" r="4" fill="#163D30"/><circle cx="92" cy="60" r="4" fill="#163D30"/><ellipse cx="75" cy="73" rx="6" ry="8" fill="#163D30"/></>}
        <path d="M121 20v15m-7-8h14M23 36v10m-5-5h10" stroke="#31815C" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="122" cy="53" r="4" fill="#31815C"/>
      </svg>
    </div>
    <div className="moment-copy" aria-live="polite"><span className="eyebrow">Money moment · Just for fun</span><strong>{moment.title}</strong><p>{moment.punchline}</p><button type="button" className="moment-next" onClick={() => setIndex(value => value + 1)}>Another one <ArrowRight size={14}/></button></div>
    <button type="button" className="moment-dismiss" aria-label="Hide money moment" onClick={() => setHidden(true)}><X size={17}/></button>
  </aside>
}
