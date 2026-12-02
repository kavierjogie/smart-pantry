'use client'
/* eslint-disable @next/next/no-img-element */
// Dev-only Design Preview Studio. Every style here is scoped under .dss / .pv and never touches production tokens.

import { useMemo, useState } from 'react'
import {
  LayoutDashboard, Package, BookOpen, ShoppingCart, MessageSquare, BarChart3, Library, UserCircle,
  Plus, Search, Clock, Check, X, ChefHat, Send, Pencil, Trash2, MoreHorizontal, Monitor, Smartphone,
} from 'lucide-react'
import { CONCEPTS, RESEARCH, NOT_ACCESSIBLE, TERRITORIES, DESIGN_LANGUAGE, type Concept } from './concepts'
import { ratio, PAIRS } from './contrast'
import { SAMPLE_RECIPES } from '@/lib/data'

// ---------- representative data (mirrors lib/demo.ts seed) ----------
type Item = { name: string; qty: string; cat: string; days: number | null; low?: boolean }
const PANTRY: Item[] = [
  { name: 'Cream', qty: '250 ml', cat: 'Dairy', days: -2 },
  { name: 'Basil', qty: '1 bunch', cat: 'Produce', days: -1 },
  { name: 'Spinach', qty: '150 g', cat: 'Produce', days: 2 },
  { name: 'Chicken breast', qty: '500 g', cat: 'Meat', days: 2 },
  { name: 'Milk', qty: '1 l', cat: 'Dairy', days: 3, low: true },
  { name: 'Bell pepper', qty: '2 pcs', cat: 'Produce', days: 4 },
  { name: 'Feta cheese', qty: '200 g', cat: 'Dairy', days: 6 },
  { name: 'Eggs', qty: '6 pcs', cat: 'Dairy', days: 10, low: true },
  { name: 'Red lentils', qty: '250 g', cat: 'Grains', days: 180, low: true },
  { name: 'Spaghetti', qty: '500 g', cat: 'Grains', days: 240 },
  { name: 'Olive oil', qty: '500 ml', cat: 'Condiments', days: 365 },
  { name: 'Cumin', qty: '1 tsp', cat: 'Spices', days: null, low: true },
]
const SHOPPING = [
  { name: 'Parmesan', qty: '1 pack', from: 'Spaghetti Aglio e Olio' },
  { name: 'Ginger', qty: '1 pcs', from: 'Chicken Stir-Fry' },
  { name: 'Red lentils', qty: '500 g', from: null },
  { name: 'Cumin', qty: '1 jar', from: null },
]
const HAVE = new Set(['spaghetti', 'garlic', 'olive oil', 'red chili flakes', 'salt', 'black pepper', 'chicken breast', 'soy sauce', 'bell pepper', 'canned tomatoes', 'onion', 'vegetable stock'])
const RECIPES = SAMPLE_RECIPES.slice(0, 3).map((r) => {
  const req = r.ingredients.filter((i) => !i.optional)
  const have = req.filter((i) => HAVE.has(i.name)).length
  return { r, have, total: req.length, pct: Math.round((have / req.length) * 100) }
})

function status(days: number | null) {
  if (days === null) return { s: 'none', label: 'No date' }
  if (days < 0) return { s: 'expired', label: `Expired ${-days} day${days === -1 ? '' : 's'} ago` }
  if (days === 0) return { s: 'soon', label: 'Use today' }
  if (days <= 7) return { s: 'soon', label: `${days} day${days === 1 ? '' : 's'} left` }
  return { s: 'ok', label: `${days > 60 ? Math.round(days / 30) + ' months' : days + ' days'} left` }
}

// ---------- reading experience ----------
type Reading = { font: string; scale: number; lh: string; ls: string; ws: string; width: string; ps: string; headings: boolean; bg: string; motion: boolean; separation: boolean }
const READ_DEFAULT: Reading = { font: 'default', scale: 1, lh: 'default', ls: 'default', ws: 'default', width: 'standard', ps: 'standard', headings: false, bg: 'theme', motion: true, separation: false }
const FONTS: Record<string, string> = { arial: 'Arial, Helvetica, sans-serif', verdana: 'Verdana, Geneva, sans-serif', atkinson: '"Atkinson Hyperlegible", Verdana, sans-serif' }

function conceptVars(c: Concept, rd: Reading): React.CSSProperties {
  const p = c.palette
  const bgOverride = rd.bg === 'cream' ? { bg: '#F8F3E6', surface: '#FFFCF4' } : rd.bg === 'grey' ? { bg: '#EFEFEC', surface: '#FAFAF8' } : null
  const baseLh = c.density === 'compact' ? 1.45 : c.density === 'airy' ? 1.7 : 1.6
  return {
    '--bg': bgOverride?.bg ?? p.bg, '--surface': bgOverride?.surface ?? p.surface, '--surface-alt': p.surfaceAlt,
    '--text': p.text, '--muted': p.muted, '--border': p.border, '--strong-border': p.strongBorder,
    '--primary': p.primary, '--on-primary': p.onPrimary, '--accent': p.accent, '--ok': p.ok, '--warn': p.warn,
    '--danger': p.danger, '--focus': p.focus,
    '--head': c.fonts.head, '--body': rd.font === 'default' ? c.fonts.body : FONTS[rd.font],
    '--radius': `${c.radius}px`, '--bw': `${rd.separation ? Math.max(2, c.borderW) : c.borderW}px`,
    '--hcase': c.headCase, '--hw': c.headWeight,
    '--scale': rd.scale,
    '--lh': rd.lh === 'comfortable' ? 1.75 : rd.lh === 'spacious' ? 2 : baseLh,
    '--ls': rd.ls === 'more' ? '0.035em' : c.id === 'labels' ? '0.01em' : 'normal',
    '--ws': rd.ws === 'more' ? '0.16em' : 'normal',
    '--maxw': rd.width === 'narrow' ? '760px' : '1100px',
    '--measure': rd.width === 'narrow' ? '58ch' : '72ch',
    '--ps': rd.ps === 'more' ? '1.1em' : '0.6em',
    '--gap': `${(c.density === 'compact' ? 12 : c.density === 'airy' ? 24 : 16) * (rd.separation ? 1.4 : 1)}px`,
    '--pad': `${c.density === 'compact' ? 12 : c.density === 'airy' ? 22 : 16}px`,
    '--h1': rd.headings ? 2.1 : 1.75, '--h2': rd.headings ? 1.4 : 1.2,
  } as React.CSSProperties
}

// ---------- app preview ----------
type Screen = 'dashboard' | 'pantry' | 'recipe' | 'form' | 'assistant' | 'components'
const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pantry', label: 'Pantry', icon: Package },
  { id: 'recipe', label: 'Recipes', icon: BookOpen },
  { id: 'shopping', label: 'Shopping', icon: ShoppingCart },
  { id: 'assistant', label: 'Assistant', icon: MessageSquare },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
  { id: 'cookbooks', label: 'Cookbooks', icon: Library },
  { id: 'profile', label: 'Profile', icon: UserCircle },
] as const

function Brand() {
  return (
    <div className="pv-brand">
      <span className="pv-logo" aria-hidden><ChefHat size={18} /></span>
      <span><strong>Smart Pantry</strong></span>
    </div>
  )
}

function Nav({ c, screen, go }: { c: Concept; screen: Screen; go: (s: Screen) => void }) {
  const active = screen === 'form' ? 'pantry' : screen
  const link = (n: (typeof NAV)[number]) => {
    const target = (['dashboard', 'pantry', 'recipe', 'assistant'].includes(n.id) ? n.id : null) as Screen | null
    const Icon = n.icon
    return (
      <button key={n.id} type="button" className="pv-navlink" aria-current={active === n.id ? 'page' : undefined}
        onClick={() => target && go(target)} title={target ? undefined : 'Not mocked in the studio'}>
        <Icon size={18} aria-hidden /> <span>{n.label}</span>
      </button>
    )
  }
  return (
    <>
      {c.nav !== 'topbar' && (
        <aside className={`pv-side pv-side-${c.nav}`} aria-label="Main">
          <Brand />
          <nav className="pv-sidenav">{NAV.map(link)}</nav>
        </aside>
      )}
      <header className={`pv-top ${c.nav === 'topbar' ? 'pv-top-full' : ''}`}>
        <Brand />
        {c.nav === 'topbar' && (
          <nav className="pv-toplinks" aria-label="Main">
            {NAV.slice(0, 5).map(link)}
            <button type="button" className="pv-navlink"><MoreHorizontal size={18} aria-hidden /> <span>More</span></button>
          </nav>
        )}
      </header>
      <nav className="pv-tabs" aria-label="Main (mobile)">
        {NAV.slice(0, 5).map(link)}
      </nav>
    </>
  )
}

function StatusTag({ days }: { days: number | null }) {
  const st = status(days)
  return <span className={`pv-tag pv-tag-${st.s}`}>{st.s === 'expired' ? <X size={14} aria-hidden /> : st.s === 'soon' ? <Clock size={14} aria-hidden /> : <Check size={14} aria-hidden />}{st.label}</span>
}

function RecipeTile({ x, onOpen, hero }: { x: (typeof RECIPES)[number]; onOpen: () => void; hero?: boolean }) {
  return (
    <button type="button" className={`pv-card pv-recipe ${hero ? 'pv-hero' : ''}`} onClick={onOpen}>
      <img src={x.r.image_url ?? ''} alt="" className="pv-img" />
      <span className="pv-recipe-body">
        <span className="pv-kicker">{x.r.cuisine} · {(x.r.cooking_time ?? 0) + (x.r.prep_time ?? 0)} min</span>
        <span className="pv-h3">{x.r.name}</span>
        <span className="pv-meter" aria-label={`${x.have} of ${x.total} ingredients on hand`}><span style={{ width: `${x.pct}%` }} /></span>
        <span className="pv-muted">You have {x.have} of {x.total} ingredients</span>
      </span>
    </button>
  )
}

function Dashboard({ go }: { go: (s: Screen) => void }) {
  const urgent = PANTRY.filter((i) => i.days !== null && i.days <= 4)
  return (
    <div className="pv-stack">
      <div className="pv-pagehead">
        <div>
          <h1 className="pv-h1">Good evening</h1>
          <p className="pv-muted">Wednesday 2 December · 4 items need using soon</p>
        </div>
        <div className="pv-row-actions">
          <button type="button" className="pv-btn" onClick={() => go('form')}><Plus size={18} aria-hidden /> Add item</button>
          <button type="button" className="pv-btn pv-sec" onClick={() => go('recipe')}>Find recipes</button>
        </div>
      </div>

      <div className="pv-stats">
        {[['24', 'Pantry items'], ['4', 'Running low'], ['6', 'Use within 7 days'], ['4', 'To buy']].map(([v, l]) => (
          <div key={l} className="pv-card pv-stat"><span className="pv-statv">{v}</span><span className="pv-muted">{l}</span></div>
        ))}
      </div>

      <div className="pv-grid2">
        <section className="pv-stack" aria-labelledby="cook">
          <h2 id="cook" className="pv-h2"><span>Cook tonight</span></h2>
          <RecipeTile x={RECIPES[0]} hero onOpen={() => go('recipe')} />
          <div className="pv-grid-2">
            {RECIPES.slice(1).map((x) => <RecipeTile key={x.r.id} x={x} onOpen={() => go('recipe')} />)}
          </div>
        </section>
        <div className="pv-stack">
          <section className="pv-card pv-pad" aria-labelledby="first">
            <h2 id="first" className="pv-h2"><span>Use these first</span></h2>
            <ul className="pv-list">
              {urgent.map((i) => (
                <li key={i.name} className="pv-li"><span>{i.name}</span><StatusTag days={i.days} /></li>
              ))}
            </ul>
            <button type="button" className="pv-link" onClick={() => go('pantry')}>View all pantry items</button>
          </section>
          <section className="pv-card pv-pad" aria-labelledby="shop">
            <h2 id="shop" className="pv-h2"><span>Shopping list</span></h2>
            <ShoppingList />
          </section>
        </div>
      </div>
    </div>
  )
}

function ShoppingList() {
  const [done, setDone] = useState<string[]>(['Ginger'])
  return (
    <ul className="pv-list">
      {SHOPPING.map((s) => {
        const on = done.includes(s.name)
        return (
          <li key={s.name} className="pv-li">
            <label className="pv-check">
              <input type="checkbox" checked={on} onChange={() => setDone(on ? done.filter((d) => d !== s.name) : [...done, s.name])} />
              <span className={on ? 'pv-done' : ''}>{s.name} <span className="pv-muted">· {s.qty}</span></span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}

function Pantry({ go }: { go: (s: Screen) => void }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const cats = ['All', 'Produce', 'Dairy', 'Meat', 'Grains', 'Condiments', 'Spices']
  const list = PANTRY.filter((i) => (cat === 'All' || i.cat === cat) && i.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="pv-stack">
      <div className="pv-pagehead">
        <div><h1 className="pv-h1">Pantry</h1><p className="pv-muted">24 items · sorted by use-by date</p></div>
        <button type="button" className="pv-btn" onClick={() => go('form')}><Plus size={18} aria-hidden /> Add item</button>
      </div>
      <label className="pv-field pv-search">
        <span className="pv-sr">Search pantry</span>
        <Search size={18} aria-hidden />
        <input className="pv-input" placeholder="Search your pantry" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="pv-chips" role="group" aria-label="Filter by category">
        {cats.map((x) => <button key={x} type="button" className="pv-chip" aria-pressed={cat === x} onClick={() => setCat(x)}>{x}</button>)}
      </div>
      <ul className="pv-items">
        {list.map((i) => {
          const st = status(i.days)
          return (
            <li key={i.name} className="pv-card pv-item" data-s={st.s}>
              <div className="pv-item-main">
                <span className="pv-h3">{i.name}</span>
                <span className="pv-item-meta"><span>{i.qty}</span><span className="pv-muted">{i.cat}</span>{i.low && <span className="pv-tag pv-tag-low">Running low</span>}</span>
              </div>
              <StatusTag days={i.days} />
              <span className="pv-icons">
                <button type="button" className="pv-iconbtn" aria-label={`Edit ${i.name}`}><Pencil size={16} aria-hidden /></button>
                <button type="button" className="pv-iconbtn" aria-label={`Delete ${i.name}`}><Trash2 size={16} aria-hidden /></button>
              </span>
            </li>
          )
        })}
        {list.length === 0 && <li className="pv-muted">No items match “{q}”. Try a different word or clear the filter.</li>}
      </ul>
    </div>
  )
}

function Recipe() {
  const x = RECIPES[0]
  const [step, setStep] = useState(0)
  const missing = x.r.ingredients.filter((i) => !i.optional && !HAVE.has(i.name))
  return (
    <article className="pv-stack pv-reading">
      <img src={x.r.image_url ?? ''} alt={x.r.name} className="pv-img pv-img-wide" />
      <p className="pv-kicker">{x.r.cuisine} · Serves {x.r.servings} · {(x.r.prep_time ?? 0) + (x.r.cooking_time ?? 0)} minutes · {x.r.difficulty}</p>
      <h1 className="pv-h1">{x.r.name}</h1>
      <p>{x.r.description}</p>
      <p>You have {x.have} of {x.total} ingredients. {missing.length === 0 ? 'Nothing to buy.' : `Missing: ${missing.map((m) => m.name).join(', ')}.`}</p>
      <div className="pv-row-actions">
        <button type="button" className="pv-btn"><ShoppingCart size={18} aria-hidden /> Add {missing.length || 1} missing to shopping list</button>
        <button type="button" className="pv-btn pv-sec">Save recipe</button>
      </div>
      <section className="pv-card pv-pad">
        <h2 className="pv-h2"><span>Ingredients</span></h2>
        <ul className="pv-list">
          {x.r.ingredients.map((i) => {
            const have = HAVE.has(i.name)
            return (
              <li key={i.name} className="pv-li">
                <span>{i.quantity} {i.unit} {i.name}{i.optional ? ' (optional)' : ''}</span>
                <span className={`pv-tag ${have ? 'pv-tag-ok' : 'pv-tag-soon'}`}>{have ? <Check size={14} aria-hidden /> : <X size={14} aria-hidden />}{have ? 'In pantry' : 'Need to buy'}</span>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="pv-stack">
        <h2 className="pv-h2"><span>Method</span></h2>
        <p className="pv-muted">Select a step to focus on it. Other steps fade back.</p>
        <ol className="pv-steps">
          {x.r.instructions.map((s, i) => (
            <li key={i}>
              <button type="button" className="pv-step" aria-current={step === i ? 'step' : undefined} onClick={() => setStep(i)}>
                <span className="pv-stepn">Step {i + 1}</span><span>{s}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}

function Form({ go }: { go: (s: Screen) => void }) {
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)
  const err = tried && !name.trim()
  return (
    <div className="pv-modal-wrap">
      <div className="pv-modal pv-card" role="dialog" aria-modal="true" aria-labelledby="dlg">
        <h2 id="dlg" className="pv-h2"><span>Add pantry item</span></h2>
        <p className="pv-muted">Only the name is required. You can add the rest later.</p>
        <form className="pv-stack" onSubmit={(e) => { e.preventDefault(); setTried(true); if (name.trim()) go('pantry') }} noValidate>
          <label className="pv-field">
            <span className="pv-label">Item name <span className="pv-req">(required)</span></span>
            <input className="pv-input" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={err} aria-describedby={err ? 'nm-err' : 'nm-hint'} placeholder="For example: tinned chickpeas" />
            {err ? <span id="nm-err" className="pv-error"><X size={14} aria-hidden /> Enter a name so you can find this item later.</span> : <span id="nm-hint" className="pv-muted pv-small">Use the name you would look for on the shelf.</span>}
          </label>
          <div className="pv-grid-2">
            <label className="pv-field"><span className="pv-label">Quantity</span><input className="pv-input" inputMode="decimal" defaultValue="1" /></label>
            <label className="pv-field"><span className="pv-label">Unit</span>
              <select className="pv-input" defaultValue="pcs">{['g', 'kg', 'ml', 'l', 'pcs', 'can', 'bunch'].map((u) => <option key={u}>{u}</option>)}</select>
            </label>
          </div>
          <label className="pv-field"><span className="pv-label">Use-by date</span><input type="date" className="pv-input" defaultValue="2026-12-09" /></label>
          <label className="pv-switch"><input type="checkbox" defaultChecked /> <span>Remind me 2 days before it expires</span></label>
          <div className="pv-row-actions pv-end">
            <button type="button" className="pv-btn pv-ghost" onClick={() => go('pantry')}>Cancel</button>
            <button type="submit" className="pv-btn">Save item</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Assistant() {
  return (
    <div className="pv-stack pv-reading">
      <div><h1 className="pv-h1">Kitchen assistant</h1><p className="pv-muted">Ask about meals, swaps or what to cook with what you have.</p></div>
      <div className="pv-chat">
        <div className="pv-msg pv-me">What can I make with the spinach and chicken before they go off?</div>
        <div className="pv-msg pv-bot">
          <p><strong>Two ideas using both, tonight:</strong></p>
          <ol className="pv-ol">
            <li>Creamy chicken and spinach pasta — uses your spaghetti and the cream (check it first, it expired 2 days ago).</li>
            <li>Chicken, spinach and feta traybake with bell pepper — about 35 minutes.</li>
          </ol>
          <p>Want the full method for one of these?</p>
        </div>
        <div className="pv-msg pv-bot pv-typing" aria-label="Assistant is typing"><span /><span /><span /></div>
      </div>
      <div className="pv-chips">
        {['Use up my spinach', 'Swap for cream?', 'Quick lunch idea'].map((s) => <button key={s} type="button" className="pv-chip">{s}</button>)}
      </div>
      <label className="pv-field pv-composer">
        <span className="pv-sr">Message</span>
        <input className="pv-input" placeholder="Ask a cooking question" />
        <button type="button" className="pv-btn" aria-label="Send message"><Send size={18} aria-hidden /> Send</button>
      </label>
    </div>
  )
}

function Components() {
  return (
    <div className="pv-stack">
      <h1 className="pv-h1">Components</h1>
      <section className="pv-card pv-pad pv-stack">
        <h2 className="pv-h2"><span>Buttons and states</span></h2>
        <p className="pv-muted pv-small">Real hover and keyboard focus work on every button. The forced states below are shown for comparison.</p>
        {[['', 'Primary'], [' pv-sec', 'Secondary'], [' pv-ghost', 'Ghost'], [' pv-danger', 'Delete']].map(([v, l]) => (
          <div key={l} className="pv-row-actions">
            <button type="button" className={`pv-btn${v}`}>{l}</button>
            <button type="button" className={`pv-btn${v} is-hover`}>Hover</button>
            <button type="button" className={`pv-btn${v} is-focus`}>Focus</button>
            <button type="button" className={`pv-btn${v} is-active`}>Pressed</button>
            <button type="button" className={`pv-btn${v}`} disabled>Disabled</button>
          </div>
        ))}
      </section>
      <section className="pv-card pv-pad pv-stack">
        <h2 className="pv-h2"><span>Status labels</span></h2>
        <p className="pv-muted pv-small">Colour is always paired with an icon and words.</p>
        <div className="pv-row-actions"><StatusTag days={-2} /><StatusTag days={3} /><StatusTag days={40} /><span className="pv-tag pv-tag-low">Running low</span></div>
      </section>
      <section className="pv-card pv-pad pv-stack">
        <h2 className="pv-h2"><span>Fields</span></h2>
        <label className="pv-field"><span className="pv-label">Default</span><input className="pv-input" placeholder="Type here" /></label>
        <label className="pv-field"><span className="pv-label">With error</span><input className="pv-input" aria-invalid defaultValue="-3" /><span className="pv-error"><X size={14} aria-hidden /> Quantity must be more than 0.</span></label>
        <div className="pv-toast" role="status"><Check size={18} aria-hidden /> Spinach added to your pantry.</div>
      </section>
      <section className="pv-card pv-pad pv-stack pv-reading">
        <h2 className="pv-h2"><span>Reading sample</span></h2>
        <p>{SAMPLE_RECIPES[2].description} Tomatoes, onions and garlic you already have make the base; the stock does the rest. Simmer gently for twenty minutes, then blend until smooth.</p>
        <p>Leftovers keep for three days in the fridge or three months frozen. Label the container with today&apos;s date so you know when to use it.</p>
      </section>
    </div>
  )
}

function AppPreview({ c, rd, screen, setScreen, mobile }: { c: Concept; rd: Reading; screen: Screen; setScreen: (s: Screen) => void; mobile?: boolean }) {
  const sideFill = c.id === 'enamel' || c.id === 'labels'
  return (
    <div className={`pv ${rd.motion ? '' : 'rm'} ${rd.headings ? 'clear-h' : ''} ${rd.separation ? 'sep' : ''}`} data-c={c.id} data-fill={sideFill || undefined} data-mobile={mobile || undefined} style={conceptVars(c, rd)}>
      <div className="pv-shell">
        <Nav c={c} screen={screen} go={setScreen} />
        <main className="pv-main">
          {screen === 'dashboard' && <Dashboard go={setScreen} />}
          {screen === 'pantry' && <Pantry go={setScreen} />}
          {screen === 'recipe' && <Recipe />}
          {screen === 'form' && <><Pantry go={setScreen} /><Form go={setScreen} /></>}
          {screen === 'assistant' && <Assistant />}
          {screen === 'components' && <Components />}
        </main>
      </div>
    </div>
  )
}

// ---------- studio chrome ----------
function Swatches({ c, big }: { c: Concept; big?: boolean }) {
  const keys = ['bg', 'surface', 'text', 'primary', 'accent', 'ok', 'warn', 'danger'] as const
  return (
    <div className={`dss-sw ${big ? 'big' : ''}`}>
      {keys.map((k) => (
        <div key={k} className="dss-swi">
          <span style={{ background: c.palette[k] }} />
          {big && <small>{k}<br /><code>{c.palette[k]}</code></small>}
        </div>
      ))}
    </div>
  )
}

function ContrastTable({ c }: { c: Concept }) {
  return (
    <table className="dss-table">
      <caption>WCAG 2.2 contrast — computed live</caption>
      <thead><tr><th>Pair</th><th>Ratio</th><th>Need</th><th>Result</th></tr></thead>
      <tbody>
        {PAIRS.map(([l, f, b, min]) => {
          const r = ratio(c.palette[f], c.palette[b])
          return <tr key={l}><td><span className="dss-pair" style={{ background: c.palette[b], color: c.palette[f] }}>Aa</span>{l}</td><td>{r.toFixed(2)}:1</td><td>{min}:1</td><td className={r >= min ? 'pass' : 'fail'}>{r >= min ? 'Pass' : 'Fail'}</td></tr>
        })}
      </tbody>
    </table>
  )
}

function Seg<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset className="dss-seg">
      <legend>{label}</legend>
      <div>{options.map(([v, l]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{l}</button>)}</div>
    </fieldset>
  )
}

function ReadingPanel({ rd, set }: { rd: Reading; set: (r: Reading) => void }) {
  const u = <K extends keyof Reading>(k: K) => (v: Reading[K]) => set({ ...rd, [k]: v })
  return (
    <section className="dss-panel" aria-labelledby="rx">
      <div className="dss-panel-h"><h2 id="rx">Reading experience</h2><button type="button" className="dss-btn" onClick={() => set(READ_DEFAULT)}>Reset to default</button></div>
      <p className="dss-note">Optional preferences to compare with each concept. They change only this preview, not the app.</p>
      <Seg label="Body font" value={rd.font} onChange={u('font')} options={[['default', 'Concept'], ['arial', 'Arial'], ['verdana', 'Verdana'], ['atkinson', 'Atkinson']]} />
      <label className="dss-range">Text size: {Math.round(rd.scale * 100)}%
        <input type="range" min={0.9} max={1.5} step={0.05} value={rd.scale} onChange={(e) => u('scale')(Number(e.target.value))} />
      </label>
      <Seg label="Line spacing" value={rd.lh} onChange={u('lh')} options={[['default', 'Default'], ['comfortable', 'Comfortable'], ['spacious', 'Spacious']]} />
      <Seg label="Letter spacing" value={rd.ls} onChange={u('ls')} options={[['default', 'Default'], ['more', 'Slightly more']]} />
      <Seg label="Word spacing" value={rd.ws} onChange={u('ws')} options={[['default', 'Default'], ['more', 'More']]} />
      <Seg label="Reading width" value={rd.width} onChange={u('width')} options={[['standard', 'Standard'], ['narrow', 'Narrow']]} />
      <Seg label="Paragraph spacing" value={rd.ps} onChange={u('ps')} options={[['standard', 'Standard'], ['more', 'More']]} />
      <Seg label="Background" value={rd.bg} onChange={u('bg')} options={[['theme', 'Concept'], ['cream', 'Soft cream'], ['grey', 'Soft grey']]} />
      <label className="dss-check"><input type="checkbox" checked={rd.headings} onChange={(e) => u('headings')(e.target.checked)} /> Clearer heading hierarchy</label>
      <label className="dss-check"><input type="checkbox" checked={rd.separation} onChange={(e) => u('separation')(e.target.checked)} /> Clearer separation between sections</label>
      <label className="dss-check"><input type="checkbox" checked={!rd.motion} onChange={(e) => u('motion')(!e.target.checked)} /> Reduce motion</label>
    </section>
  )
}

const SCREENS: [Screen, string][] = [['dashboard', 'Dashboard'], ['pantry', 'Pantry'], ['recipe', 'Recipe'], ['form', 'Add item form'], ['assistant', 'Assistant'], ['components', 'Components']]

function Frame({ c, rd, screen, setScreen, device }: { c: Concept; rd: Reading; screen: Screen; setScreen: (s: Screen) => void; device: 'desktop' | 'mobile' }) {
  return (
    <div className={`dss-frame dss-${device}`}>
      <div className="dss-chrome" aria-hidden>{device === 'desktop' ? <><i /><i /><i /><span>smartpantry.app/{screen}</span></> : <span>9:41</span>}</div>
      <div className="dss-viewport">
        <AppPreview c={c} rd={rd} screen={screen} setScreen={setScreen} mobile={device === 'mobile'} />
      </div>
    </div>
  )
}

export default function Studio() {
  const [tab, setTab] = useState<'preview' | 'compare' | 'concepts' | 'research' | 'board'>('preview')
  const [cid, setCid] = useState('labels')
  const [cmp, setCmp] = useState<[string, string]>(['current', 'labels'])
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [rd, setRd] = useState<Reading>(READ_DEFAULT)
  const c = CONCEPTS.find((x) => x.id === cid)!


  const fontLinks = useMemo(() => [...new Set(CONCEPTS.flatMap((x) => x.fonts.gf).concat('Atkinson+Hyperlegible:wght@400;700'))], [])
  const open = (id: string) => { setCid(id); setTab('preview') }

  return (
    <div className="dss">
      {fontLinks.map((f) => <link key={f} rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${f}&display=swap`} precedence="default" />)}
      <style>{STUDIO_CSS + PREVIEW_CSS}</style>

      <header className="dss-head">
        <div>
          <p className="dss-eyebrow">Development only · not part of the app</p>
          <h1>Smart Pantry — Design Preview Studio</h1>
        </div>
        <nav className="dss-tabs" aria-label="Studio sections">
          {([['preview', 'Live preview'], ['compare', 'Compare'], ['concepts', '10 concepts'], ['research', 'Research'], ['board', 'Inspiration board']] as const).map(([id, l]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{l}</button>
          ))}
        </nav>
      </header>

      {tab === 'preview' && (
        <div className="dss-layout">
          <aside className="dss-picker" aria-label="Concepts">
            {CONCEPTS.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={cid === x.id} onClick={() => setCid(x.id)}>
                <span className="dss-num">{i === 0 ? '—' : i}</span>
                <span><strong>{x.name}</strong>{x.id === 'labels' && <em> Recommended</em>}<small>{x.tagline}</small><Swatches c={x} /></span>
              </button>
            ))}
          </aside>
          <section className="dss-stage">
            <div className="dss-toolbar">
              <div className="dss-segrow" role="group" aria-label="Screen">
                {SCREENS.map(([s, l]) => <button key={s} type="button" aria-pressed={screen === s} onClick={() => setScreen(s)}>{l}</button>)}
              </div>
              <div className="dss-segrow" role="group" aria-label="Device">
                <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Monitor size={16} aria-hidden /> Desktop</button>
                <button type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}><Smartphone size={16} aria-hidden /> Mobile</button>
              </div>
            </div>
            <Frame c={c} rd={rd} screen={screen} setScreen={setScreen} device={device} />
          </section>
          <aside className="dss-side">
            <section className="dss-panel">
              <h2>{c.name}</h2>
              <p className="dss-note">{c.philosophy}</p>
              <Swatches c={c} big />
              <p className="dss-note"><strong>Headings:</strong> {c.fonts.head.split(',')[0]} · <strong>Body:</strong> {c.fonts.body.split(',')[0]}</p>
            </section>
            <ReadingPanel rd={rd} set={setRd} />
            <section className="dss-panel"><ContrastTable c={c} /></section>
          </aside>
        </div>
      )}

      {tab === 'compare' && (
        <div className="dss-compare">
          <div className="dss-toolbar">
            {[0, 1].map((k) => (
              <label key={k} className="dss-select">{k === 0 ? 'Left' : 'Right'}
                <select value={cmp[k]} onChange={(e) => setCmp(k === 0 ? [e.target.value, cmp[1]] : [cmp[0], e.target.value])}>
                  {CONCEPTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </label>
            ))}
            <div className="dss-segrow" role="group" aria-label="Screen">
              {SCREENS.map(([s, l]) => <button key={s} type="button" aria-pressed={screen === s} onClick={() => setScreen(s)}>{l}</button>)}
            </div>
          </div>
          <div className="dss-pair-grid">
            {cmp.map((id, k) => {
              const x = CONCEPTS.find((y) => y.id === id)!
              return <div key={k}><h2>{x.name}</h2><Frame c={x} rd={rd} screen={screen} setScreen={setScreen} device="mobile" /></div>
            })}
          </div>
        </div>
      )}

      {tab === 'concepts' && (
        <div className="dss-doc">
          <section className="dss-reco">
            <h2>Recommendation: Jar Labels</h2>
            <p>It is the only concept whose visual idea <em>is</em> the product: a shelf of labelled jars you can read at a glance. Each item card has the same anatomy everywhere — name, amount, use-by — so people read less to find what they need.</p>
            <ul>
              <li><strong>Research influence:</strong> NoWaste (expiry-first, low-glare tinted ground), AnyList (grouped, predictable lists), Mela (own one colour), Plan to Eat (navy ink on light ground).</li>
              <li><strong>Better UX:</strong> one primary action per screen, status always colour + icon + words, 2px borders that clearly separate groups, bottom tabs on mobile.</li>
              <li><strong>More distinctive:</strong> navy + marker orange on kraft is unclaimed in the category, and replaces today&apos;s five-hue emerald/violet template look.</li>
              <li><strong>Readability:</strong> Lexend body at 17px with 1.6 line-height and slightly open tracking; Bricolage only for headings. Every text pair passes WCAG AA (body text 14:1).</li>
              <li><strong>Reading preferences:</strong> fixed label layout keeps working with any font, size or spacing in the panel — the layout was tested up to 150% text.</li>
              <li><strong>Trade-offs:</strong> kraft must never sit behind long text; marker orange is decorative only (2.5:1); Lexend is wider, so long ingredient names wrap sooner.</li>
              <li><strong>Runners-up:</strong> Greenhouse for lowest cognitive load (but stays in the green family), Larder Ledger for the strongest recipe-reading experience.</li>
            </ul>
          </section>
          <div className="dss-cards">
            {CONCEPTS.slice(1).map((x, i) => (
              <article key={x.id} className="dss-concept">
                <header>
                  <span className="dss-num">{i + 1}</span>
                  <div><h3>{x.name}</h3><p>{x.tagline}</p></div>
                  <button type="button" className="dss-btn" onClick={() => open(x.id)}>Preview</button>
                </header>
                <Swatches c={x} big />
                <dl>
                  {([
                    ['Philosophy', x.philosophy], ['Inspired by', x.inspiration.join(' · ')], ['Typography', `${x.fonts.head.split(',')[0]} headings, ${x.fonts.body.split(',')[0]} body`],
                    ['Surfaces', x.surfaces], ['Cards & components', x.components], ['Navigation', x.navigation], ['Icons & illustration', x.iconography],
                    ['Motion', x.motion], ['Distinctive', x.distinctive], ['Concerns', x.concerns], ['Dyslexia readability', x.dyslexia],
                    ['Cognitive load', x.cognitive], ['Accessibility', x.a11y],
                  ] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
              </article>
            ))}
          </div>
          <section className="dss-panel">
            <h3>The current design, for reference</h3>
            <dl className="dss-dl-plain">
              {(['distinctive', 'concerns', 'dyslexia', 'cognitive', 'a11y'] as const).map((k) => <div key={k}><dt>{k}</dt><dd>{CONCEPTS[0][k]}</dd></div>)}
            </dl>
          </section>
        </div>
      )}

      {tab === 'research' && (
        <div className="dss-doc">
          <p className="dss-note">Inspected 2 Dec 2026 in a live browser (computed fonts, sizes and colours) plus page text. Observed details are separate from recommendations.</p>
          <div className="dss-scroll">
            <table className="dss-table dss-wide">
              <thead><tr><th>Product</th><th>Design style</th><th>Observed</th><th>What works well</th><th>Accessibility observations</th><th>What we can learn</th><th>Don&apos;t copy</th></tr></thead>
              <tbody>
                {RESEARCH.map((r) => (
                  <tr key={r.product}><td><a href={r.url} target="_blank" rel="noreferrer">{r.product}</a></td><td>{r.style}</td><td>{r.observed}</td><td>{r.works}</td><td>{r.a11y}</td><td>{r.learn}</td><td>{r.avoid}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <section className="dss-panel">
            <h3>Could not be inspected</h3>
            <ul>{NOT_ACCESSIBLE.map((n) => <li key={n.product}><a href={n.url} target="_blank" rel="noreferrer">{n.product}</a> — {n.why}</li>)}</ul>
          </section>
          <section className="dss-panel">
            <h3>Synthesis</h3>
            <ul>
              <li><strong>Common patterns:</strong> category-grouped lists, recipe cards led by photos, a single warm accent, app-store style feature rows.</li>
              <li><strong>Expected features:</strong> expiry tracking, shopping list from missing ingredients, cook mode with larger text.</li>
              <li><strong>Worth keeping:</strong> serif-for-titles / sans-for-UI split (NYT, Plan to Eat); 16–18px body with ~1.5–1.6 line-height (Paprika, NoWaste, Samsung Food).</li>
              <li><strong>Avoid:</strong> translucent body text (Mealie), 14px body (SuperCook), arrival pop-ups (OLIO), white text on light brand colours (AnyList, Samsung Food).</li>
              <li><strong>Differentiate:</strong> no researched product leads with an expiry-first, label-like item anatomy; most look like generic app marketing.</li>
              <li><strong>Accessibility patterns that work:</strong> skip link (Mealie), dimmed inactive steps in cook mode (Mela), tinted low-glare page (NoWaste).</li>
              <li><strong>Reduce cognitive load:</strong> one “use this first” list instead of four equal stat tiles; progressive disclosure on the dashboard.</li>
            </ul>
          </section>
          <section className="dss-panel">
            <h3>Readability sources</h3>
            <ul>
              <li><a href="https://www.w3.org/WAI/WCAG2/supplemental/objectives/o3-clear-content/" target="_blank" rel="noreferrer">W3C — Use clear and understandable content</a>: short sentences, literal language, separate each instruction, use whitespace, keep content clear of busy backgrounds.</li>
              <li><a href="https://www.brailleinstitute.org/freefont/" target="_blank" rel="noreferrer">Braille Institute — Atkinson Hyperlegible</a>: distinct letterforms (1/I/l, B/8, O/0). Designed for low vision; it makes no dyslexia claims.</li>
              <li>British Dyslexia Association style guide: the page returned 404 when checked, so no claims here are attributed to it.</li>
              <li><a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noreferrer">WCAG 2.2</a>: 4.5:1 normal text, 3:1 large text and UI components (used for every contrast check in this studio).</li>
              <li>No specialised dyslexia font is used or recommended; the panel lets readers choose instead.</li>
            </ul>
          </section>
        </div>
      )}

      {tab === 'board' && (
        <div className="dss-doc">
          <section className="dss-panel">
            <h3>Design language</h3>
            <p className="dss-chips">{DESIGN_LANGUAGE.personality.map((p) => <span key={p}>{p}</span>)}</p>
            <dl className="dss-dl-plain">{Object.entries(DESIGN_LANGUAGE).filter(([k]) => k !== 'personality').map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v as string}</dd></div>)}</dl>
          </section>
          <h2>Three aesthetic territories</h2>
          <div className="dss-cards three">
            {TERRITORIES.map((t) => <article key={t.name} className="dss-concept"><h3>{t.name}</h3><p>{t.desc}</p><p className="dss-note"><strong>From:</strong> {t.refs}<br /><strong>Became:</strong> {t.concepts}</p></article>)}
          </div>
          <h2>Product references</h2>
          <p className="dss-note">Images are the products&apos; own published screenshots or share images, loaded from their sites. Some may not load if the site blocks embedding.</p>
          <div className="dss-cards">
            {RESEARCH.map((r) => (
              <article key={r.product} className="dss-ref">
                {r.image ? <img src={r.image} alt={`${r.product} — published product image`} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} /> : <div className="dss-noimg">No published image captured</div>}
                <h3><a href={r.url} target="_blank" rel="noreferrer">{r.product}</a></h3>
                <p><strong>Interesting:</strong> {r.works}</p>
                <p><strong>Adapt:</strong> {r.learn}</p>
                <p><strong>Don&apos;t copy:</strong> {r.avoid}</p>
                <p className="dss-note">{r.a11y}</p>
              </article>
            ))}
          </div>
          <h2>Colour observed in the category</h2>
          <div className="dss-obs">
            {[['NYT butter', '#F8E19A'], ['Paprika coral', '#EE6040'], ['Paprika brown', '#3B1F18'], ['Mela yellow', '#FFD609'], ['SuperCook pink', '#D8456B'], ['SuperCook leaf', '#93C759'], ['AnyList sky', '#16A2E0'], ['NoWaste teal', '#0B7F76'], ['NoWaste page', '#F4F8F7'], ['Samsung orange', '#FF9838'], ['Mealie orange', '#E58325'], ['Plan to Eat navy', '#112436'], ['OLIO plum', '#2A1150']].map(([n, h]) => (
              <div key={n}><span style={{ background: h }} /><small>{n}<br /><code>{h}</code></small></div>
            ))}
          </div>
          <h2>Typography in the concepts</h2>
          <div className="dss-type">
            {CONCEPTS.slice(1).map((x) => (
              <div key={x.id}>
                <p style={{ fontFamily: x.fonts.head, fontWeight: x.headWeight, fontSize: 26, textTransform: x.headCase }}>Use the spinach first</p>
                <p style={{ fontFamily: x.fonts.body, fontSize: 17, lineHeight: 1.6 }}>Il1 O0 rn m — 2 days left · 150 g</p>
                <small>{x.name}: {x.fonts.head.split(',')[0]} / {x.fonts.body.split(',')[0]}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- styles (scoped) ----------
const STUDIO_CSS = `
.dss{--ink:#1d1d1f;--sub:#55575c;--line:#d9d9de;--bg:#f4f4f6;--card:#fff;--hi:#1d1d1f;background:var(--bg);color:var(--ink);min-height:100vh;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
.dss a{color:#1a4fb8}
.dss :focus-visible{outline:3px solid #1a4fb8;outline-offset:2px}
.dss-head{display:flex;flex-wrap:wrap;gap:12px;align-items:end;justify-content:space-between;padding:16px 20px;background:var(--card);border-bottom:1px solid var(--line)}
.dss-head h1{font-size:20px;margin:0}
.dss-eyebrow{margin:0;font-size:13px;color:var(--sub)}
.dss-tabs,.dss-segrow{display:flex;flex-wrap:wrap;gap:6px}
.dss-tabs button,.dss-segrow button,.dss-seg button,.dss-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;padding:7px 12px;font:inherit;font-size:14px;cursor:pointer;min-height:36px}
.dss-tabs button[aria-pressed=true],.dss-segrow button[aria-pressed=true],.dss-seg button[aria-pressed=true]{background:var(--hi);color:#fff;border-color:var(--hi)}
.dss-layout{display:grid;grid-template-columns:250px minmax(0,1fr) 330px;gap:16px;padding:16px}
@media (max-width:1500px){.dss-layout{grid-template-columns:220px minmax(0,1fr)}.dss-side{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px}}
@media (max-width:800px){.dss-layout{grid-template-columns:1fr}.dss-picker{max-height:260px}}
.dss-picker{display:flex;flex-direction:column;gap:6px;max-height:calc(100vh - 110px);overflow:auto;position:sticky;top:16px}
.dss-picker button{display:flex;gap:10px;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:10px;font:inherit;cursor:pointer;color:var(--ink)}
.dss-picker button[aria-pressed=true]{border:2px solid var(--hi);padding:9px}
.dss-picker small{display:block;color:var(--sub);font-size:13px;line-height:1.35;margin:2px 0 6px}
.dss-picker em{font-style:normal;font-size:12px;background:#1d1d1f;color:#fff;border-radius:4px;padding:1px 6px;margin-left:6px}
.dss-num{flex:none;width:24px;height:24px;border-radius:50%;background:#e6e6ea;display:grid;place-items:center;font-size:12px;font-weight:600}
.dss-sw{display:flex;gap:3px}.dss-sw .dss-swi span{display:block;width:18px;height:18px;border-radius:4px;border:1px solid rgba(0,0,0,.15)}
.dss-sw.big{flex-wrap:wrap;gap:8px;margin:8px 0}.dss-sw.big .dss-swi{width:68px}.dss-sw.big span{width:68px;height:34px}
.dss-sw small{font-size:11px;color:var(--sub);line-height:1.3}
.dss-stage{min-width:0;display:flex;flex-direction:column;gap:10px}
.dss-toolbar{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center}
.dss-frame{background:#2a2a2e;border-radius:14px;padding:8px;box-shadow:0 6px 24px rgba(0,0,0,.12)}
.dss-frame.dss-mobile{width:390px;max-width:100%;margin:0 auto;border-radius:36px;padding:12px}
.dss-chrome{display:flex;align-items:center;gap:6px;color:#bbb;font-size:12px;padding:2px 6px 8px}
.dss-chrome i{width:10px;height:10px;border-radius:50%;background:#555}.dss-chrome span{margin:0 auto}
.dss-viewport{height:760px;overflow:auto;border-radius:8px;background:#fff}
.dss-mobile .dss-viewport{height:740px;border-radius:24px}
.dss-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.dss-panel{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px}
.dss-panel h2,.dss-panel h3{font-size:16px;margin:0 0 6px}
.dss-panel-h{display:flex;justify-content:space-between;align-items:center;gap:8px}
.dss-note{color:var(--sub);font-size:14px;margin:4px 0 8px}
.dss-seg{border:0;padding:0;margin:0 0 10px}.dss-seg legend{font-size:13px;font-weight:600;margin-bottom:4px}.dss-seg div{display:flex;flex-wrap:wrap;gap:4px}
.dss-seg button{padding:5px 10px;font-size:13px;min-height:32px}
.dss-range{display:block;font-size:13px;font-weight:600;margin-bottom:10px}.dss-range input{width:100%}
.dss-check{display:flex;gap:8px;align-items:center;font-size:14px;margin:6px 0;min-height:28px}
.dss-table{border-collapse:collapse;width:100%;font-size:13px}
.dss-table caption{text-align:left;font-weight:600;margin-bottom:6px;font-size:14px}
.dss-table th,.dss-table td{border-bottom:1px solid var(--line);padding:6px;text-align:left;vertical-align:top}
.dss-table .pass{color:#1d6b33;font-weight:600}.dss-table .fail{color:#b3261e;font-weight:700}
.dss-pair{display:inline-block;padding:0 5px;margin-right:6px;border:1px solid rgba(0,0,0,.12);border-radius:4px;font-weight:700}
.dss-compare,.dss-doc{padding:16px;display:flex;flex-direction:column;gap:16px;max-width:1400px;margin:0 auto}
.dss-select{display:flex;gap:6px;align-items:center;font-weight:600}.dss-select select{font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)}
.dss-pair-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(390px,1fr));gap:16px}.dss-pair-grid h2{text-align:center;font-size:16px}
.dss-reco{background:#1d1d1f;color:#f4f4f6;border-radius:14px;padding:20px}.dss-reco h2{margin:0 0 8px}.dss-reco li{margin:6px 0}.dss-reco em{font-style:normal;text-decoration:underline}
.dss-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:14px}.dss-cards.three{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.dss-concept,.dss-ref{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
.dss-concept header{display:flex;gap:10px;align-items:start}.dss-concept header div{flex:1}.dss-concept h3{margin:0;font-size:18px}.dss-concept header p{margin:2px 0;color:var(--sub);font-size:14px}
.dss-concept dl div,.dss-dl-plain div{margin:8px 0}.dss-concept dt,.dss-dl-plain dt{font-weight:600;font-size:13px;text-transform:capitalize}.dss-concept dd,.dss-dl-plain dd{margin:0;font-size:14px}
.dss-ref img{width:100%;height:200px;object-fit:cover;object-position:top;border-radius:8px;background:#eee}
.dss-ref h3{margin:10px 0 4px;font-size:17px}.dss-ref p{font-size:14px;margin:4px 0}
.dss-noimg{height:200px;display:grid;place-items:center;background:#ececef;border-radius:8px;color:var(--sub);font-size:14px}
.dss-scroll{overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:12px}.dss-wide{min-width:1100px}.dss-wide td{font-size:13px}
.dss-chips{display:flex;gap:6px;flex-wrap:wrap}.dss-chips span{background:#1d1d1f;color:#fff;border-radius:999px;padding:3px 12px}
.dss-obs{display:flex;flex-wrap:wrap;gap:10px}.dss-obs div{width:110px}.dss-obs span{display:block;height:44px;border-radius:8px;border:1px solid rgba(0,0,0,.12)}.dss-obs small{font-size:12px;color:var(--sub)}
.dss-type{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.dss-type div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px}.dss-type p{margin:0 0 6px}.dss-type small{color:var(--sub)}
.dss h2{font-size:20px}
`

const PREVIEW_CSS = `
.pv{container-type:inline-size;background:var(--bg);color:var(--text);font-family:var(--body);font-size:calc(16px * var(--scale));line-height:var(--lh);letter-spacing:var(--ls);word-spacing:var(--ws);min-height:100%;text-align:left}
.pv[data-c=labels],.pv[data-c=market],.pv[data-c=greenhouse]{font-size:calc(17px * var(--scale))}
.pv *{box-sizing:border-box}
.pv :where(button,input,select){font:inherit;color:inherit;letter-spacing:inherit;word-spacing:inherit}
.pv :focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.pv:not(.rm) .pv-btn,.pv:not(.rm) .pv-card,.pv:not(.rm) .pv-chip,.pv:not(.rm) .pv-step,.pv:not(.rm) .pv-navlink{transition:background-color .15s,border-color .15s,transform .12s,opacity .2s,box-shadow .15s}
.pv.rm *,.pv.rm *::before{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.pv *{animation:none!important;transition:none!important}}
.pv-shell{display:flex;min-height:100%;position:relative}
.pv-main{flex:1;min-width:0;padding:calc(var(--pad) * 1.5);max-width:var(--maxw);margin:0 auto;width:100%;position:relative}
.pv-stack{display:flex;flex-direction:column;gap:var(--gap)}
.pv p{margin:0;max-width:var(--measure)}.pv p+p{margin-top:var(--ps)}
.pv-h1,.pv-h2,.pv-h3{font-family:var(--head);font-weight:var(--hw);text-transform:var(--hcase);margin:0;line-height:1.2;letter-spacing:normal}
.pv-h1{font-size:calc(1em * var(--h1))}.pv-h2{font-size:calc(1em * var(--h2))}.pv-h3{font-size:1.05em;display:block}
.pv[data-c=pass] .pv-h3{text-transform:none}
.pv.clear-h .pv-h2{border-bottom:2px solid var(--border);padding-bottom:.3em}
.pv-muted{color:var(--muted)}.pv-small{font-size:.9em}
.pv-kicker{display:block;color:var(--muted);font-size:.9em}
.pv[data-c=pass] .pv-kicker{font-family:var(--head);text-transform:uppercase;letter-spacing:.06em;color:var(--text)}
.pv-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.pv-brand{display:flex;align-items:center;gap:10px;font-family:var(--head)}
.pv-logo{width:34px;height:34px;display:grid;place-items:center;border-radius:calc(var(--radius) / 1.5 + 2px);background:var(--primary);color:var(--on-primary)}
.pv[data-fill] .pv-side .pv-logo{background:var(--accent);color:var(--primary)}
.pv-side{width:232px;flex:none;padding:20px 14px;border-right:var(--bw) solid var(--border);background:var(--surface);display:flex;flex-direction:column;gap:22px;position:sticky;top:0;align-self:flex-start;min-height:100%;height:auto}
.pv[data-fill] .pv-side{background:var(--primary);color:var(--on-primary);border-color:var(--primary)}
.pv-side-rail{width:96px;align-items:center}.pv-side-rail .pv-brand strong{display:none}
.pv-side-rail .pv-navlink{flex-direction:column;gap:2px;font-size:.78em;padding:8px 4px;text-align:center;width:84px}
.pv-sidenav{display:flex;flex-direction:column;gap:4px}
.pv-navlink{display:flex;align-items:center;gap:10px;border:0;background:none;padding:9px 12px;border-radius:var(--radius);cursor:pointer;text-align:left;min-height:44px;width:100%;color:inherit}
.pv-navlink:hover{background:var(--surface-alt)}
.pv[data-fill] .pv-side .pv-navlink:hover{background:rgba(255,255,255,.12)}
.pv-navlink[aria-current=page]{background:var(--surface-alt);font-weight:700;box-shadow:inset 3px 0 0 var(--primary)}
.pv[data-fill] .pv-side .pv-navlink[aria-current=page]{background:var(--surface);color:var(--primary);box-shadow:inset 4px 0 0 var(--accent)}
.pv[data-c=larder] .pv-sidenav{counter-reset:toc}.pv[data-c=larder] .pv-sidenav .pv-navlink::before{counter-increment:toc;content:counter(toc,decimal-leading-zero);font-family:var(--head);color:var(--muted);font-size:.85em}
.pv[data-c=stone] .pv-navlink svg{display:none}.pv[data-c=stone] .pv-navlink[aria-current=page]{box-shadow:inset 2px 0 0 var(--accent)}
.pv-top{display:none;align-items:center;justify-content:space-between;gap:16px;padding:10px 16px;background:var(--surface);border-bottom:var(--bw) solid var(--border);position:sticky;top:0;z-index:3}
.pv-top-full{display:flex;position:absolute;left:0;right:0}
.pv:has(.pv-top-full) .pv-main{padding-top:calc(var(--pad) * 1.5 + 64px)}
.pv[data-c=pass] .pv-top{background:var(--text);color:var(--surface)}.pv[data-c=pass] .pv-top .pv-navlink{font-family:var(--head);text-transform:uppercase;font-size:.85em}
.pv[data-c=pass] .pv-top .pv-navlink:hover{background:#333}.pv[data-c=pass] .pv-top .pv-navlink[aria-current=page]{background:var(--primary);color:#fff;box-shadow:none}
.pv-toplinks{display:flex;gap:4px;flex-wrap:wrap}.pv-toplinks .pv-navlink{width:auto;padding:8px 12px}
.pv-toplinks .pv-navlink[aria-current=page]{box-shadow:inset 0 -3px 0 var(--primary)}
.pv[data-c=mise] .pv-toplinks svg{display:none}.pv[data-c=mise] .pv-toplinks .pv-navlink[aria-current=page]{background:none;box-shadow:inset 0 -4px 0 var(--text)}
.pv-tabs{display:none}
@container (max-width:640px){
  .pv-side{display:none}
  .pv-top{display:flex;position:sticky}.pv-toplinks{display:none}
  .pv:has(.pv-top-full) .pv-main{padding-top:calc(var(--pad))}
  .pv-main{padding:var(--pad) var(--pad) 96px}
  .pv-tabs{display:flex;position:sticky;bottom:0;left:0;right:0;z-index:4;background:var(--surface);border-top:var(--bw) solid var(--border);justify-content:space-around;padding:4px}
  .pv-tabs .pv-navlink{flex-direction:column;gap:2px;font-size:.72em;padding:6px 2px;justify-content:center;text-align:center;letter-spacing:normal;word-spacing:normal}
  .pv-tabs .pv-navlink[aria-current=page]{box-shadow:inset 0 3px 0 var(--primary)}
  .pv-shell{flex-direction:column}
  .pv-main{order:1}
  .pv-tabs{order:2}
}
.pv-pagehead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:12px}
.pv-row-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pv-end{justify-content:flex-end}
.pv-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:var(--radius);border:var(--bw) solid var(--primary);background:var(--primary);color:var(--on-primary);font-weight:600;cursor:pointer}
.pv[data-c=market] .pv-btn{border-radius:999px}
.pv-btn:hover,.pv-btn.is-hover{filter:brightness(1.12)}
.pv-btn:active,.pv-btn.is-active{transform:translateY(1px) scale(.98);filter:brightness(.92)}
.pv-btn.is-focus{outline:3px solid var(--focus);outline-offset:2px}
.pv-btn:disabled{background:var(--surface-alt);border-color:var(--border);color:var(--muted);cursor:not-allowed;filter:none;transform:none}
.pv-sec{background:var(--surface);color:var(--text);border-color:var(--strong-border)}.pv-sec:hover,.pv-sec.is-hover{background:var(--surface-alt);filter:none}
.pv-ghost{background:transparent;color:var(--text);border-color:transparent;text-decoration:underline;text-underline-offset:3px}.pv-ghost:hover,.pv-ghost.is-hover{background:var(--surface-alt);filter:none}
.pv-danger{background:var(--danger);border-color:var(--danger);color:#fff}
.pv-link{border:0;background:none;padding:6px 0;color:var(--primary);font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer;align-self:flex-start;min-height:44px}
.pv-card{background:var(--surface);border:var(--bw) solid var(--border);border-radius:var(--radius)}
.pv-pad{padding:var(--pad);display:flex;flex-direction:column;gap:calc(var(--gap) * .75)}
.pv[data-c=larder] .pv-card,.pv[data-c=mise] .pv-card{box-shadow:none}
.pv[data-c=enamel] .pv-card{border-top:5px solid var(--primary)}
.pv[data-c=stone] .pv-card{border-width:0;border-top:1px solid var(--accent);border-radius:var(--radius)}
.pv[data-c=pass] .pv-card{border-color:var(--text);border-style:solid}
.pv[data-c=pass] .pv-pad{border-bottom-style:dashed}
.pv[data-c=market] .pv-card{box-shadow:4px 4px 0 var(--border)}
.pv[data-c=greenhouse] .pv-card{border-color:transparent;box-shadow:0 1px 2px rgba(23,41,29,.06)}
.pv[data-c=market] .pv-h2 span{box-shadow:inset 0 -.42em 0 var(--accent)}
.pv[data-c=labels] .pv-h2 span{box-shadow:inset 0 -.3em 0 color-mix(in srgb,var(--accent) 45%,transparent)}
.pv-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--gap)}
.pv-stat{padding:var(--pad);display:flex;flex-direction:column}
.pv-statv{font-family:var(--head);font-size:1.9em;font-weight:var(--hw);line-height:1.1}
.pv[data-c=cellar] .pv-statv,.pv[data-c=stone] .pv-statv{color:var(--accent)}
.pv[data-c=greenhouse] .pv-stats,.pv[data-c=mise] .pv-stats{grid-template-columns:repeat(4,1fr)}
.pv-grid2{display:grid;grid-template-columns:1.6fr 1fr;gap:calc(var(--gap) * 1.25);align-items:start}
.pv-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:var(--gap)}
@container (max-width:900px){.pv-grid2{grid-template-columns:1fr}}
@container (max-width:520px){.pv-stats{grid-template-columns:1fr 1fr}.pv-grid-2{grid-template-columns:1fr}}
.pv-recipe{display:flex;flex-direction:column;text-align:left;padding:0;overflow:hidden;cursor:pointer;color:inherit;width:100%}
.pv-recipe:hover{border-color:var(--strong-border)}
.pv-img{width:100%;height:130px;object-fit:cover;display:block;background:var(--surface-alt)}
.pv-hero .pv-img{height:200px}
.pv-img-wide{height:240px;border-radius:var(--radius)}
.pv-recipe-body{display:flex;flex-direction:column;gap:6px;padding:var(--pad)}
.pv-hero .pv-h3{font-size:1.35em}
.pv-meter{display:block;height:8px;border-radius:99px;background:var(--surface-alt);overflow:hidden;border:1px solid var(--strong-border)}.pv-meter span{display:block;height:100%;background:var(--primary)}
.pv-list{list-style:none;margin:0;padding:0}
.pv-li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--border);flex-wrap:wrap}
.pv-li:last-child{border-bottom:0}
.pv-tag{display:inline-flex;align-items:center;gap:5px;font-size:.88em;font-weight:600;padding:2px 9px;border-radius:calc(var(--radius) / 2 + 2px);border:1px solid currentColor;white-space:nowrap;background:var(--surface)}
.pv-tag-expired{color:var(--danger)}.pv-tag-soon{color:var(--warn)}.pv-tag-ok{color:var(--ok)}.pv-tag-none{color:var(--muted)}.pv-tag-low{color:var(--warn);border-style:dashed}
.pv[data-c=pass] .pv-tag-expired{background:var(--danger);color:#fff;border-color:var(--danger);text-transform:uppercase;font-family:var(--head)}
.pv-check{display:flex;align-items:center;gap:10px;cursor:pointer;min-height:36px}
.pv-check input,.pv-switch input{width:22px;height:22px;accent-color:var(--primary)}
.pv-done{text-decoration:line-through;color:var(--muted)}
.pv-field{display:flex;flex-direction:column;gap:6px;position:relative}
.pv-label{font-weight:600}.pv-req{font-weight:400;color:var(--muted)}
.pv-input{min-height:46px;padding:8px 12px;border:var(--bw) solid var(--strong-border);border-radius:var(--radius);background:var(--surface);width:100%}
.pv-input[aria-invalid=true]{border-color:var(--danger);border-width:2px}
.pv-error{color:var(--danger);font-weight:600;display:flex;gap:6px;align-items:center;font-size:.95em}
.pv-search{flex-direction:row;align-items:center}.pv-search svg{position:absolute;left:12px;color:var(--muted)}.pv-search .pv-input{padding-left:40px}
.pv-chips{display:flex;flex-wrap:wrap;gap:8px}
.pv-chip{min-height:40px;padding:4px 14px;border-radius:999px;border:var(--bw) solid var(--strong-border);background:var(--surface);cursor:pointer}
.pv[data-c=mise] .pv-chip,.pv[data-c=pass] .pv-chip{border-radius:0}
.pv-chip[aria-pressed=true]{background:var(--primary);color:var(--on-primary);border-color:var(--primary);font-weight:600}
.pv-items{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:calc(var(--gap) * .6)}
.pv-item{display:flex;align-items:center;gap:12px;padding:12px var(--pad);flex-wrap:wrap;border-left-width:6px}
.pv-item[data-s=expired]{border-left-color:var(--danger)}.pv-item[data-s=soon]{border-left-color:var(--warn)}.pv-item[data-s=ok]{border-left-color:var(--ok)}
.pv[data-c=labels] .pv-item{border-left-width:var(--bw);border-top-width:8px;padding-top:14px}
.pv[data-c=labels] .pv-item[data-s=expired]{border-top-color:var(--danger)}.pv[data-c=labels] .pv-item[data-s=soon]{border-top-color:var(--accent)}.pv[data-c=labels] .pv-item[data-s=ok],.pv[data-c=labels] .pv-item[data-s=none]{border-top-color:var(--primary)}
.pv[data-c=pass] .pv-item{border-left-width:2px;border-bottom-style:dashed}
.pv-item-main{flex:1;min-width:160px}.pv-item-meta{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:2px}
.pv-icons{display:flex;gap:2px}
.pv-iconbtn{width:44px;height:44px;display:grid;place-items:center;border:0;background:none;border-radius:var(--radius);cursor:pointer;color:var(--muted)}
.pv-iconbtn:hover{background:var(--surface-alt);color:var(--text)}
.pv-reading{max-width:calc(var(--measure) + 120px)}
.pv-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.pv-step{display:flex;flex-direction:column;gap:2px;text-align:left;width:100%;padding:12px var(--pad);border:var(--bw) solid var(--border);border-radius:var(--radius);background:var(--surface);cursor:pointer;opacity:.6}
.pv-step[aria-current=step]{opacity:1;border-color:var(--primary);border-width:2px;font-size:1.08em}
.pv-stepn{font-weight:700;font-family:var(--head);font-size:.9em}
.pv-modal-wrap{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;padding:48px 16px;z-index:5}
.pv-modal{width:min(520px,100%);padding:calc(var(--pad) * 1.4);display:flex;flex-direction:column;gap:var(--gap);box-shadow:0 20px 50px rgba(0,0,0,.25)}
.pv:not(.rm) .pv-modal{animation:pvIn .18s ease-out}
@keyframes pvIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pv-switch{display:flex;gap:10px;align-items:center;min-height:40px}
.pv-chat{display:flex;flex-direction:column;gap:12px}
.pv-msg{max-width:85%;padding:12px 16px;border-radius:var(--radius);border:var(--bw) solid var(--border);background:var(--surface)}
.pv-me{align-self:flex-end;background:var(--primary);color:var(--on-primary);border-color:var(--primary)}
.pv-ol{margin:8px 0;padding-left:1.3em}.pv-ol li{margin:4px 0}
.pv-typing{display:flex;gap:6px;width:max-content}.pv-typing span{width:8px;height:8px;border-radius:50%;background:var(--muted);animation:pvDot 1s infinite alternate}
.pv-typing span:nth-child(2){animation-delay:.2s}.pv-typing span:nth-child(3){animation-delay:.4s}
@keyframes pvDot{to{opacity:.25}}
.pv-composer{flex-direction:row;gap:8px}
.pv-toast{display:flex;gap:10px;align-items:center;padding:12px 16px;border-radius:var(--radius);background:var(--text);color:var(--surface);font-weight:600}
.pv.sep .pv-card{border-color:var(--strong-border)}
`
