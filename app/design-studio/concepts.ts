// Dev-only data for the Design Preview Studio. Delete the app/design-studio folder to remove it.

export type Palette = {
  bg: string; surface: string; surfaceAlt: string; text: string; muted: string
  border: string; strongBorder: string; primary: string; onPrimary: string
  accent: string; ok: string; warn: string; danger: string; focus: string
}

export type Concept = {
  id: string
  name: string
  tagline: string
  philosophy: string
  inspiration: string[]
  palette: Palette
  fonts: { head: string; body: string; gf: string[] }
  radius: number
  borderW: number
  headCase: 'none' | 'uppercase'
  headWeight: number
  nav: 'sidebar' | 'topbar' | 'rail'
  density: 'compact' | 'regular' | 'airy'
  surfaces: string
  components: string
  navigation: string
  iconography: string
  motion: string
  distinctive: string
  concerns: string
  dyslexia: string
  cognitive: string
  a11y: string
}

const LEXEND = 'Lexend:wght@400;500;600;700'

export const CONCEPTS: Concept[] = [
  {
    id: 'current',
    name: 'Current design',
    tagline: 'Baseline — shadcn defaults with emerald',
    philosophy: 'What ships today: white surfaces, slate text, emerald primary, system font stack. Included so every concept is judged against the real starting point.',
    inspiration: [],
    palette: { bg: '#FFFFFF', surface: '#FFFFFF', surfaceAlt: '#F1F5F9', text: '#0F172A', muted: '#64748B', border: '#E2E8F0', strongBorder: '#94A3B8', primary: '#059669', onPrimary: '#FFFFFF', accent: '#7C3AED', ok: '#047857', warn: '#B45309', danger: '#EF4444', focus: '#059669' },
    fonts: { head: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', gf: [] },
    radius: 12, borderW: 1, headCase: 'none', headWeight: 700, nav: 'sidebar', density: 'regular',
    surfaces: 'Pure white page and cards, 1px slate borders, soft shadow on hover.',
    components: 'Stock shadcn cards, pastel icon tiles on stat cards, gradient placeholders for missing recipe images.',
    navigation: 'Left sidebar with 8 icon + label links; hamburger drawer on mobile.',
    iconography: 'Lucide line icons in tinted squares (emerald, amber, orange, blue, violet).',
    motion: 'Hover shadow, button press scale, bouncing typing dots.',
    distinctive: 'Not much — it reads as a generic dashboard template. Five accent hues (emerald, amber, orange, blue, violet) compete.',
    concerns: 'Pure white is high-glare for long sessions; muted slate-500 on white is borderline at small sizes; violet AI page feels like a different product; 22 places use text-xs for real information.',
    dyslexia: 'System sans is legible, but 12px captions, tight 1.5 line-height in cards and many competing badges make scanning harder.',
    cognitive: 'Dashboard shows 4 stat tiles + 3 recipes + 3 side panels at once — high density with no clear "do this first".',
    a11y: 'Measured: white on emerald-600 primary buttons is 3.77:1 and white on red-500 is 3.76:1 — both fail AA for button labels. Input borders are 2.56:1 (below 3:1). Focus rings exist on buttons but not on the quick-action tiles.',
  },
  {
    id: 'larder',
    name: 'Larder Ledger',
    tagline: 'Editorial cookbook — a recipe magazine for what you own',
    philosophy: 'Treat the pantry like a well-kept household ledger and recipes like a printed cookbook. Serif headlines give warmth and authority; a humanist sans keeps lists and numbers easy.',
    inspiration: ['NYT Cooking — serif headlines (Cheltenham) over a plain sans body (Franklin)', 'Plan to Eat — Ovo serif headings, calm navy', 'Paprika — warm coral accent on neutral ground'],
    palette: { bg: '#F7F2E8', surface: '#FFFDF8', surfaceAlt: '#EFE7D6', text: '#1F1A14', muted: '#5E5446', border: '#DDD2BE', strongBorder: '#8C7F6A', primary: '#9E2F1B', onPrimary: '#FFFFFF', accent: '#C98A1B', ok: '#3B6B2A', warn: '#835500', danger: '#A12A1A', focus: '#1F1A14' },
    fonts: { head: '"Fraunces", Georgia, serif', body: '"Source Sans 3", Arial, sans-serif', gf: ['Fraunces:opsz,wght@9..144,500;9..144,700', 'Source+Sans+3:wght@400;600;700'] },
    radius: 4, borderW: 1, headCase: 'none', headWeight: 600, nav: 'sidebar', density: 'regular',
    surfaces: 'Warm paper page, near-white cards, ruled hairlines between list rows like a ledger.',
    components: 'Flat cards, no shadows; recipe cards lead with a large photo and serif title; small-caps-free labels.',
    navigation: 'Sidebar styled as a table of contents with section numbers.',
    iconography: 'Lucide icons at 1.5 stroke, ink colour only; no tinted icon tiles.',
    motion: 'Minimal — fades on dialog open, underline slide on links. Nothing loops.',
    distinctive: 'Feels like a cookbook you own rather than software. Brick red primary is rare in the category.',
    concerns: 'Serif headlines can feel formal for a utility; Fraunces must stay at ≥20px. Ledger rules add lines that some users find busy.',
    dyslexia: 'Body is Source Sans 3 (open apertures, distinct l/I). Serif limited to headings. 17px body, 1.6 line-height, left-aligned.',
    cognitive: 'Strong single-column hierarchy; dashboard leads with one "Cook tonight" hero, other panels below.',
    a11y: 'All text pairs pass AA (checked live). Brick primary is 7:1 with white. Focus ring uses ink colour for maximum visibility.',
  },
  {
    id: 'shelf',
    name: 'Shelf Life',
    tagline: 'Information-first — expiry is the headline',
    philosophy: 'The product exists to stop food going to waste, so time-to-expiry becomes the primary visual axis: a shelf timeline, not a stat grid.',
    inspiration: ['NoWaste — teal accent (#0B7F76) and expiry-led inventory screens', 'AnyList — category-grouped lists, plain Open Sans', 'Samsung Food — neutral greys with one warm accent'],
    palette: { bg: '#F4F7F6', surface: '#FFFFFF', surfaceAlt: '#E8EFED', text: '#14201F', muted: '#4B5B59', border: '#D3DEDB', strongBorder: '#7B8E8B', primary: '#0B6E66', onPrimary: '#FFFFFF', accent: '#F2B33D', ok: '#1D6B3A', warn: '#8A4B00', danger: '#B3261E', focus: '#0B6E66' },
    fonts: { head: '"Public Sans", Arial, sans-serif', body: '"Public Sans", Arial, sans-serif', gf: ['Public+Sans:wght@400;500;600;700'] },
    radius: 10, borderW: 1, headCase: 'none', headWeight: 700, nav: 'topbar', density: 'regular',
    surfaces: 'Cool mint-grey page, white cards, status shown as a left edge bar plus a text label.',
    components: 'Expiry chips always include words ("2 days left"), never colour alone. Compact data tables for pantry.',
    navigation: 'Top bar with 5 primary sections; secondary pages in a "More" menu. Bottom tab bar on mobile.',
    iconography: 'Lucide icons with labels everywhere; no icon-only actions.',
    motion: 'Timeline bars grow on load (disabled under reduced motion).',
    distinctive: 'A "use-by shelf" timeline as the dashboard centrepiece — a pattern none of the researched sites lead with.',
    concerns: 'Teal/green family is close to the current emerald, so the change may feel incremental. Data-heavy for casual cooks.',
    dyslexia: 'Public Sans (US gov design system) is plain and unambiguous; 16px base, generous row height in tables.',
    cognitive: 'One question answered per screen: "what should I use first?" Fewer nav items at top level.',
    a11y: 'Status never relies on colour; edge bars plus text. All pairs pass AA.',
  },
  {
    id: 'mise',
    name: 'Mise',
    tagline: 'Swiss minimal — everything in its place',
    philosophy: 'Mise en place: everything prepared and in order. Black type on off-white, a strict grid, one saffron accent used only to mark what needs attention.',
    inspiration: ['Mela — restraint, one strong colour, large type', 'NYT Cooking — grid discipline and generous whitespace', 'Paprika — near-black, high-contrast product shots'],
    palette: { bg: '#F6F6F3', surface: '#FFFFFF', surfaceAlt: '#EDEDEA', text: '#111111', muted: '#555555', border: '#DADAD6', strongBorder: '#767676', primary: '#111111', onPrimary: '#FFFFFF', accent: '#E2A400', ok: '#2E6B2E', warn: '#7A5200', danger: '#B42318', focus: '#111111' },
    fonts: { head: '"Schibsted Grotesk", Arial, sans-serif', body: '"Work Sans", Arial, sans-serif', gf: ['Schibsted+Grotesk:wght@500;700;800', 'Work+Sans:wght@400;500;600'] },
    radius: 0, borderW: 1, headCase: 'none', headWeight: 800, nav: 'topbar', density: 'airy',
    surfaces: 'No shadows, no tints. Hairline borders and whitespace do all the grouping.',
    components: 'Square corners, black primary buttons, saffron dot for "needs attention".',
    navigation: 'Text-only top navigation, current page underlined thickly.',
    iconography: 'Very few icons; numbers and words carry meaning.',
    motion: 'None beyond instant state changes and a 120ms fade on dialogs.',
    distinctive: 'Confident, quiet, timeless. Reads as a premium tool rather than an app template.',
    concerns: 'Can feel stark or cold for a food product. Very high black-on-white contrast can cause glare for some readers — off-white page mitigates.',
    dyslexia: 'Work Sans is wide and open. Low visual noise helps. Heavy 800 headings give clear hierarchy.',
    cognitive: 'Lowest visual load of all concepts; but fewer icons means more reading.',
    a11y: 'Saffron accent is decorative only (fails as text), always paired with a label. Black focus outline.',
  },
  {
    id: 'market',
    name: 'Market Day',
    tagline: 'Playful grocery stall — butter yellow and leaf green',
    philosophy: 'Cooking from what you have should feel fun, like a Saturday market. Rounded type, sunny surfaces and chunky friendly components.',
    inspiration: ['Mela — butter-yellow (#FFD609) brand ground with dark brown text', 'SuperCook — rounded Nunito, ingredient chips you tap', 'Samsung Food — warm orange highlights'],
    palette: { bg: '#FFF8E1', surface: '#FFFFFF', surfaceAlt: '#FFEDB3', text: '#2B2211', muted: '#5F5236', border: '#F0DDA0', strongBorder: '#8F7A3F', primary: '#2E6A1E', onPrimary: '#FFFFFF', accent: '#FFD23F', ok: '#2E6A1E', warn: '#874D00', danger: '#B42318', focus: '#2B2211' },
    fonts: { head: '"Fredoka", Arial, sans-serif', body: '"Nunito", Arial, sans-serif', gf: ['Fredoka:wght@500;600', 'Nunito:wght@400;600;700'] },
    radius: 18, borderW: 2, headCase: 'none', headWeight: 600, nav: 'rail', density: 'regular',
    surfaces: 'Cream page, white cards with 2px warm borders, yellow highlight strips behind section titles.',
    components: 'Pill buttons, ingredient chips, sticker-style badges with a slight offset shadow.',
    navigation: 'Icon + label rail on the left; bottom tabs on mobile.',
    iconography: 'Rounded Lucide icons at 2px stroke; optional friendly food illustrations for empty states.',
    motion: 'Springy press on chips, gentle pop when an item is ticked off. All off under reduced motion.',
    distinctive: 'Joyful and approachable — stands out from the beige/green "sustainability" cliché.',
    concerns: 'Playful tone may undercut credibility of insights/money screens. Yellow can be bright for light-sensitive readers.',
    dyslexia: 'Nunito has rounded, open forms; 17px body. Fredoka only for headings (its rounded terminals reduce distinction at small sizes).',
    cognitive: 'Chips make choices tappable rather than typed. Risk: stickers and highlights can add clutter if overused.',
    a11y: 'Yellow is surface only — never text. Green primary 6.6:1 with white.',
  },
  {
    id: 'enamel',
    name: 'Enamelware',
    tagline: 'Retro kitchenware — cobalt, cream and cherry',
    philosophy: 'Borrow from 1960s enamel tins and canisters: cream body, cobalt rims, cherry-red labels. Nostalgic without being kitsch.',
    inspiration: ['Plan to Eat — navy-on-cream calm', 'Paprika — warm coral hero', 'Vintage kitchen canister labelling (general reference, not a product)'],
    palette: { bg: '#F3EBDA', surface: '#FBF6EC', surfaceAlt: '#E6DAC0', text: '#1C2430', muted: '#4E5663', border: '#D6C8AA', strongBorder: '#857559', primary: '#1E4E79', onPrimary: '#FFFFFF', accent: '#C8102E', ok: '#2F6A3A', warn: '#7E4C00', danger: '#B0102A', focus: '#1E4E79' },
    fonts: { head: '"DM Serif Display", Georgia, serif', body: '"Karla", Arial, sans-serif', gf: ['DM+Serif+Display', 'Karla:wght@400;500;700'] },
    radius: 14, borderW: 2, headCase: 'none', headWeight: 400, nav: 'sidebar', density: 'regular',
    surfaces: 'Cream cards with a cobalt 2px "rim" on top; subtle speckle texture on the page background (optional).',
    components: 'Canister-shaped stat tiles, label-style badges with cherry fill.',
    navigation: 'Cobalt sidebar with cream text.',
    iconography: 'Lucide icons in cobalt; badge-like category labels.',
    motion: 'Lid-lift on card hover (2px translate). Reduced-motion: none.',
    distinctive: 'Strong nostalgic character, instantly recognisable and very un-SaaS.',
    concerns: 'Retro can date quickly; red/blue pairing has a patriotic read in some regions. Display serif unusable below 22px.',
    dyslexia: 'Karla body is grotesque with clear forms. Display serif only for big titles.',
    cognitive: 'Clear chunked tiles. Textures must stay off behind text.',
    a11y: 'Cobalt nav with cream text 8:1. Cherry is a badge fill with white text (5.9:1).',
  },
  {
    id: 'cellar',
    name: 'Root Cellar',
    tagline: 'Earthy & seasonal — moss, clay and oat',
    philosophy: 'Ground the product in where food comes from. Natural pigments, seasonal language, a sense of stewardship — waste reduction as care, not guilt.',
    inspiration: ['OLIO — mission-led, community photography', 'Paprika — coral/clay warmth (#EE6040)', 'Plan to Eat — serif headings for warmth'],
    palette: { bg: '#F2ECE1', surface: '#FAF6EF', surfaceAlt: '#E5DCCB', text: '#2A2119', muted: '#5C4F42', border: '#D8CBB6', strongBorder: '#8A7A64', primary: '#4F6B3A', onPrimary: '#FFFFFF', accent: '#A4502E', ok: '#3E5C2B', warn: '#7F4A0A', danger: '#A33A1E', focus: '#2A2119' },
    fonts: { head: '"Literata", Georgia, serif', body: '"Nunito Sans", Arial, sans-serif', gf: ['Literata:opsz,wght@7..72,500;7..72,700', 'Nunito+Sans:wght@400;600;700'] },
    radius: 8, borderW: 1, headCase: 'none', headWeight: 600, nav: 'sidebar', density: 'regular',
    surfaces: 'Oat page, linen cards, clay accents on key numbers.',
    components: 'Soft cards, seasonal tags ("in season"), earthy progress bars.',
    navigation: 'Sidebar grouped into Kitchen / Plan / Learn.',
    iconography: 'Lucide plus a small set of hand-drawn produce marks for empty states.',
    motion: 'Slow 200ms eases; no bounces.',
    distinctive: 'Warm and humane; aligns brand with sustainability without the cliché bright green.',
    concerns: 'Earth tones are a crowded "eco" aesthetic; risk of looking muddy on low-quality screens.',
    dyslexia: 'Literata was designed for long-form reading; Nunito Sans body is friendly and open.',
    cognitive: 'Grouped navigation reduces choice from 8 to 3 groups.',
    a11y: 'Moss primary 6.0:1 with white. Clay accent is used for large numbers only.',
  },
  {
    id: 'pass',
    name: 'The Pass',
    tagline: 'Kitchen-ticket brutalism — orders up',
    philosophy: 'Borrow from restaurant kitchens: tickets on a rail, monospaced quantities, red for "86". Bold, experimental, unmistakable.',
    inspiration: ['Restaurant order tickets and kitchen displays (general reference)', 'NYT Cooking — uppercase kicker labels (Karnak)', 'Mealie — utilitarian self-hosted tool aesthetic'],
    palette: { bg: '#EDEDE8', surface: '#FFFFFF', surfaceAlt: '#F4F4EF', text: '#0D0D0D', muted: '#4A4A4A', border: '#CFCFC8', strongBorder: '#6F6F6F', primary: '#C4261B', onPrimary: '#FFFFFF', accent: '#0D0D0D', ok: '#26632F', warn: '#7A4E00', danger: '#B3261E', focus: '#0D0D0D' },
    fonts: { head: '"IBM Plex Mono", monospace', body: '"IBM Plex Sans", Arial, sans-serif', gf: ['IBM+Plex+Mono:wght@500;600', 'IBM+Plex+Sans:wght@400;500;600'] },
    radius: 0, borderW: 2, headCase: 'uppercase', headWeight: 600, nav: 'topbar', density: 'compact',
    surfaces: 'Concrete-grey page, white "tickets" with dashed tear lines and 2px black borders.',
    components: 'Quantities in mono, uppercase kicker labels, red stamp for expired.',
    navigation: 'Black top rail with mono labels.',
    iconography: 'Minimal; stamps and labels instead.',
    motion: 'Tickets slide in from the rail; off under reduced motion.',
    distinctive: 'The most memorable and portfolio-worthy direction.',
    concerns: 'Uppercase mono headings are harder to read, especially for dyslexic readers; compact density increases load. Least suited to the AI chat screen.',
    dyslexia: 'Weakest here: ALL-CAPS headings and monospace reduce word-shape cues. Body stays Plex Sans, caps limited to ≤3-word labels.',
    cognitive: 'Ticket metaphor is clear for lists, but compact density shows more at once.',
    a11y: 'Passes contrast, but recommend dropping uppercase for headings longer than 3 words.',
  },
  {
    id: 'labels',
    name: 'Jar Labels',
    tagline: 'Hand-labelled jars on a kraft shelf',
    philosophy: 'A pantry is a shelf of labelled jars. Each item is a clear white label on a warm kraft background: what it is, how much, when to use it. Plain-spoken, tactile, built for scanning.',
    inspiration: ['AnyList — grouped list clarity', 'NoWaste — expiry-first inventory', 'Mela — single bold brand colour, large readable type', 'Plan to Eat — navy ink on light ground'],
    palette: { bg: '#EADFC9', surface: '#FFFCF5', surfaceAlt: '#F4EBDA', text: '#1B2A41', muted: '#475467', border: '#D4C4A4', strongBorder: '#7D6C4E', primary: '#1B2A41', onPrimary: '#FFFCF5', accent: '#E36A2E', ok: '#2E6B3A', warn: '#844708', danger: '#A8321C', focus: '#1B2A41' },
    fonts: { head: '"Bricolage Grotesque", Arial, sans-serif', body: '"Lexend", Arial, sans-serif', gf: ['Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800', LEXEND] },
    radius: 6, borderW: 2, headCase: 'none', headWeight: 800, nav: 'sidebar', density: 'regular',
    surfaces: 'Kraft-paper page (low glare), off-white label cards with a 2px ink-tinted border and a coloured "lid" tab for status.',
    components: 'Label cards with name / amount / use-by in fixed positions; marker-orange highlight for "use first"; navy ink buttons.',
    navigation: 'Navy shelf sidebar with labels; bottom tab bar on mobile with 5 items.',
    iconography: 'Lucide icons at 2px stroke in ink; category shown as a word on the label, icon secondary.',
    motion: 'Label "settles" (100ms) when added; tick-off strike-through. Nothing continuous.',
    distinctive: 'A real metaphor tied to the product — not a dashboard template. Orange + navy on kraft is unclaimed in the category.',
    concerns: 'Kraft background must stay behind cards, never behind body text. Marker orange fails as text — decorative only.',
    dyslexia: 'Lexend body (designed to reduce visual crowding) at 17px, 1.65 line-height, slightly wider tracking. Fixed field positions on labels mean less reading to find info.',
    cognitive: 'Predictable card anatomy on every screen; strong borders separate groups; one primary action per view.',
    a11y: 'Navy on off-white 14:1. Status = lid colour + word. 2px borders meet 3:1 non-text contrast.',
  },
  {
    id: 'greenhouse',
    name: 'Greenhouse',
    tagline: 'Calm & airy — natural light, low load',
    philosophy: 'Design for the tired evening cook. Lots of breathing room, soft sage surfaces, one decision at a time. Calm over clever.',
    inspiration: ['Samsung Food — airy layout, neutral surfaces', 'NoWaste — soft tinted page (#F4F8F7)', 'Mela — larger cook-mode text, dimmed non-current steps'],
    palette: { bg: '#EEF3EC', surface: '#FFFFFF', surfaceAlt: '#E2EBDF', text: '#17291D', muted: '#4A5C4F', border: '#CFDCCB', strongBorder: '#75887A', primary: '#24563A', onPrimary: '#FFFFFF', accent: '#F0A37A', ok: '#24563A', warn: '#7E4B0C', danger: '#A63A2B', focus: '#24563A' },
    fonts: { head: '"Figtree", Arial, sans-serif', body: '"Atkinson Hyperlegible", Verdana, sans-serif', gf: ['Figtree:wght@500;700', 'Atkinson+Hyperlegible:wght@400;700'] },
    radius: 16, borderW: 1, headCase: 'none', headWeight: 700, nav: 'topbar', density: 'airy',
    surfaces: 'Sage page, white rounded cards, large padding, no borders inside cards.',
    components: 'Big touch targets (48px), one primary button per card, progressive disclosure ("Show 12 more").',
    navigation: 'Top bar with 4 primary items + More.',
    iconography: 'Soft Lucide icons, peach highlight circle behind the current one.',
    motion: 'Gentle cross-fades; step-focus in recipe mode dims other steps.',
    distinctive: 'The most cognitively considerate concept; cook mode with one step at a time.',
    concerns: 'Green family again close to current; airy density means more scrolling on dashboard.',
    dyslexia: 'Atkinson Hyperlegible body with strong character distinction; 18px base. Lowest density.',
    cognitive: 'Best of the ten for load: progressive disclosure, fewer simultaneous panels.',
    a11y: 'Forest primary 8.5:1 with white. Peach is decorative.',
  },
  {
    id: 'stone',
    name: 'Stone & Brass',
    tagline: 'Premium kitchen — honed stone and brass fittings',
    philosophy: 'A high-end kitchen showroom: honed stone surfaces, charcoal, small brass details. Quiet luxury for a hobby cook.',
    inspiration: ['Paprika — Instrument Sans body, dark refined product shots', 'NYT Cooking — light serif display weights', 'Plan to Eat — serif + sans pairing'],
    palette: { bg: '#EEEBE6', surface: '#F9F8F6', surfaceAlt: '#E4E0D9', text: '#23201C', muted: '#57524A', border: '#D5CFC5', strongBorder: '#847C70', primary: '#23201C', onPrimary: '#F9F8F6', accent: '#8A6A2B', ok: '#3C5E3A', warn: '#76540F', danger: '#9E3324', focus: '#8A6A2B' },
    fonts: { head: '"Instrument Serif", Georgia, serif', body: '"Instrument Sans", Arial, sans-serif', gf: ['Instrument+Serif', 'Instrument+Sans:wght@400;500;600'] },
    radius: 2, borderW: 1, headCase: 'none', headWeight: 400, nav: 'sidebar', density: 'airy',
    surfaces: 'Stone page with faint warm grain, cards separated by thin brass rules.',
    components: 'Charcoal buttons with brass focus ring; numerals in serif.',
    navigation: 'Narrow sidebar, labels only, brass marker on active.',
    iconography: 'Thin 1.25 stroke icons, sparingly.',
    motion: 'Slow, smooth 240ms transitions.',
    distinctive: 'Feels expensive and grown-up; strong portfolio piece.',
    concerns: 'Instrument Serif is a thin display face — poor at small sizes; luxury tone mismatches a budget/waste-saving product.',
    dyslexia: 'Instrument Sans body is clean; but low-contrast serif display and thin strokes are harder to read.',
    cognitive: 'Calm, but understated affordances (thin rules) make actions less obvious.',
    a11y: 'Brass is 4.7:1 on cards but only 4.2:1 on the stone page — fails as normal text there, so it is limited to cards and large numerals. Focus ring (4.2:1) passes the 3:1 non-text rule.',
  },
]

export type Reference = {
  product: string
  url: string
  image?: string
  style: string
  observed: string
  works: string
  a11y: string
  learn: string
  avoid: string
}

// Observed on 2 Dec 2026 via live page inspection (computed styles) and page text.
export const RESEARCH: Reference[] = [
  { product: 'NYT Cooking', url: 'https://cooking.nytimes.com/', image: 'https://static01.nyt.com/applications/cooking/cad3c48/assets/hp-og-image.jpg', style: 'Editorial food magazine', observed: 'Cheltenham serif headlines (200–500 weight), Franklin sans body 16px, Karnak uppercase 14px kickers; white + #F6F6F4 surfaces, black text #222, butter #F8E19A highlight.', works: 'Clear serif/sans role split; photography leads; generous grid.', a11y: 'Uppercase kicker labels are short (good); light 200-weight display headlines are thin.', learn: 'Serif for titles only, plain sans for everything you act on.', avoid: 'Thin display weights; paywall-style density.' },
  { product: 'Paprika', url: 'https://www.paprikaapp.com/', image: 'https://www.paprikaapp.com/static/images/home4/mac-recipes.webp', style: 'Dark, refined product site', observed: 'Body Instrument Sans 16px / 1.6 line-height on #111214 dark; Jost headings 500; coral #EE6040 and deep brown #3B1F18 accents.', works: 'Comfortable line-height; one warm accent on neutral ground.', a11y: 'Light text on near-black is crisp but can cause halation for some readers in long passages.', learn: 'A single warm food-colour accent is enough.', avoid: 'Long feature lists on one page.' },
  { product: 'Mela', url: 'https://mela.recipes/', image: 'https://mela.recipes/images/recipe.png', style: 'Playful-minimal, single brand colour', observed: 'Butter-yellow #FFD609 page, dark brown #3C321E text, rounded system UI body, heavy 800 serif headings 64px; cook mode with larger text and dimmed inactive steps (per page copy).', works: 'One unforgettable colour; dimming non-current steps in cook mode.', a11y: 'Brown on yellow 8.9:1; bright yellow is high-luminance for light-sensitive readers.', learn: 'Step focus for recipes; own one colour.', avoid: 'Full-bleed bright yellow behind long text.' },
  { product: 'SuperCook', url: 'https://www.supercook.com/', style: 'Ingredient-picker utility', observed: 'Nunito 14px / 20px body, #4F505A text on white, pink #D8456B and leaf #93C759 accents; pantry of tappable ingredient chips ("0/40 Ingredients").', works: 'Tapping chips instead of typing lowers effort.', a11y: '14px / 20px body is small and tight; body colour #4F505A on white measures 8:1, so contrast itself is fine.', learn: 'Chip-based ingredient entry; "what you have" framing.', avoid: 'Small body text, dense chip walls.' },
  { product: 'AnyList', url: 'https://www.anylist.com/', image: 'https://www.anylist.com/static/website/images/devices/lists_iphone.png', style: 'Plain consumer utility', observed: 'Open Sans 16px / 24px, #212529 text, white page, sky blue #16A2E0, dark #292929 footer.', works: 'Category-grouped lists; very predictable.', a11y: 'Comfortable size and line-height; white text on that sky blue measures 2.9:1 (fails AA).', learn: 'Group by aisle/category, consistent row anatomy.', avoid: 'Generic Bootstrap feel.' },
  { product: 'NoWaste', url: 'https://www.nowasteapp.com/', image: 'https://www.nowasteapp.com/assets/phone-inventory.png', style: 'Calm, expiry-led utility', observed: 'Avenir Next 18px / 27px body, #1E2424 text, tinted #F4F8F7 page, teal links #0B7F76; heading → screenshot → bullets → quote pattern.', works: '18px body, soft tinted ground, expiry as the core idea.', a11y: 'Large comfortable body text; teal link 4.9:1 on white (passes).', learn: 'Tinted page reduces glare; expiry is the hero.', avoid: 'Long repeating marketing sections.' },
  { product: 'Samsung Food', url: 'https://samsungfood.com/', style: 'Big-brand clean consumer', observed: 'SamsungOne 18px / 27px body, #010101 text, #F6F6F6 sections, orange #FF9838 accent, SamsungSharpSans 60px headings.', works: 'Airy, large body text, one warm accent.', a11y: 'White on orange #FF9838 measures 2.1:1 — fails if used for labels.', learn: 'Big readable body; restrained palette.', avoid: 'Corporate sameness.' },
  { product: 'Mealie', url: 'https://mealie.io/', image: 'https://mealie.io/assets/img/home/recipe-page.webp', style: 'Self-hosted, docs-style tool', observed: 'Roboto on dark #1A1B1B, translucent text rgba(226,228,233,.82), orange #E58325 accent; skip-to-content link; sidebar docs nav.', works: 'Skip link; clear sidebar grouping.', a11y: 'Translucent text lowers contrast; 10px root font-size.', learn: 'Grouped sidebar navigation.', avoid: 'Translucent body text; Material defaults.' },
  { product: 'Plan to Eat', url: 'https://www.plantoeat.com/', image: 'https://www.plantoeat.com/wp-content/uploads/2026/10/plantoeat-meal-planner-app-2026.jpg', style: 'Warm serif + plain sans planner', observed: 'Ovo serif headings, Open Sans 15px body, #393937 text, deep navy #112436 hero, link blue #216283.', works: 'Serif warmth for headings, sans for UI; 4-step "Save / Organize / Plan / Shop" explainer.', a11y: '15px body slightly small; navy hero with white text high contrast.', learn: 'Explain the flow in 4 plain steps.', avoid: 'Stock-photo heavy hero.' },
  { product: 'OLIO', url: 'https://olioapp.com/en/', image: 'https://olioapp.com/en/wp-content/uploads/sites/1/2025/01/Website-Header-2025.png', style: 'Mission-led community', observed: 'Plus Jakarta Sans 24px / 40px body (marketing), Cosmica headings, deep plum #2A1150 text, lilac-white #F5F3F6 surfaces; cookie banner + newsletter modal on load.', works: 'Large type, warm human photography, plain mission language.', a11y: 'Interrupting modals on arrival add cognitive load; many images lack alt text.', learn: 'Waste reduction framed as care/community.', avoid: 'Purple brand (exactly what we should not drift into); pop-ups.' },
]

export const NOT_ACCESSIBLE = [
  { product: 'Too Good To Go', url: 'https://www.toogoodtogo.com/en', why: 'Text fetch rate-limited (HTTP 429); browser script inspection blocked. No design claims made.' },
  { product: 'KitchenPal', url: 'https://kitchenpalapp.com/', why: 'Page rendered empty to inspection (client-only). No design claims made.' },
]

export const TERRITORIES = [
  { name: 'Printed kitchen', refs: 'NYT Cooking, Plan to Eat, Paprika', desc: 'Cookbooks, ledgers, labels, enamel tins — physical objects from real kitchens. Warm paper grounds, serif or label typography.', concepts: 'Larder Ledger, Enamelware, Jar Labels' },
  { name: 'Calm utility', refs: 'NoWaste, AnyList, Samsung Food', desc: 'Tinted low-glare grounds, big body text, expiry and lists first. Information over decoration.', concepts: 'Shelf Life, Greenhouse, Mise' },
  { name: 'Expressive food culture', refs: 'Mela, SuperCook, OLIO', desc: 'One owned colour, rounded friendly type, community and fun. Markets, stalls, restaurant kitchens.', concepts: 'Market Day, The Pass, Root Cellar' },
]

export const DESIGN_LANGUAGE = {
  personality: ['Resourceful', 'Warm', 'Plain-spoken', 'Tactile'],
  typography: 'Humanist or reading-optimised sans for all body and UI text (≥16px, 1.6 line-height). Character only in headings.',
  colour: 'Warm low-glare neutrals; one ink colour for actions; one food-derived accent used sparingly. No purple, no gradients.',
  layout: 'One clear "do this first" per screen; consistent card anatomy; group by category or urgency.',
  components: 'Visible 2px focus, labelled icons, status as colour + word, ≥44px touch targets.',
  imagery: 'Real food photography from TheMealDB; simple placeholders when missing (no rainbow gradients).',
  motion: 'Purposeful, ≤200ms, never looping; fully off under reduced motion.',
  avoid: 'Purple/violet AI styling, gradient placeholders, five competing accent hues, 12px information text, icon-only actions.',
  personalisation: 'Optional reading panel: font, size, spacing, width, background, motion — off by default, remembered per device.',
}
