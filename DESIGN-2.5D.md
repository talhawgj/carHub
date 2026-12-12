# CarMandi 2.5D Redesign: Design System and Page-by-Page Plan

2.5D = flat 2D UI with **real perceived depth**: layered surfaces, extruded edges,
a consistent light source, perspective tilt on hover, and parallax floating
elements. No heavy WebGL. Everything is CSS transforms + shadows, so it stays fast,
SEO-safe and works with Server Components.

## 1. Principles

1. **One light source**: top-left. Highlights on the top/left edge, shadows fall bottom-right. Every component obeys this.
2. **Elevation is meaning**: higher = more interactive/important (z0 canvas, z1 panels, z2 cards, z3 floating/overlays).
3. **Extrusion, not blur-only**: raised things have a solid bottom edge (`--edge`) plus a soft ambient shadow. Pressing collapses the edge (a physical button feel).
4. **Depth is restrained**: max 8° tilt, max 24px parallax. Data-dense screens (dashboards, tables) use depth for hierarchy only, no motion.
5. **Motion respects users**: all tilt/float/parallax is disabled under `prefers-reduced-motion` and on touch (no hover).
6. **Accessible first**: contrast AA on every surface, focus rings are visible and elevated, depth never carries information alone.

## 2. Tokens (implemented in `src/app/globals.css`)

| Group | Tokens |
|---|---|
| Brand | `--navy #14305c`, `--navy-deep #0a1a33`, `--orange #f26b2f`, `--amber #ffb454` |
| Canvas | `--bg #eef2f8` (cool paper), `--bg-grid` isometric line overlay |
| Surface | `--surface #fff`, `--surface-2 #f6f8fc`, `--line #dfe6f1` |
| Status | emerald (verified/winning), amber (ending soon), rose (outbid/reserve not met), sky (info) |
| Edge (extrusion) | `--edge-navy #0a1a33`, `--edge-orange #b84514`, `--edge-white #cfd8e8` |
| Elevation | `--sh-1` (rest), `--sh-2` (card), `--sh-3` (hover/floating), `--sh-4` (modal) built from a layered 3-shadow stack |
| Radius | 12 / 18 / 26 / 999 |
| Depth | `--persp: 1200px`, `--tilt-max: 8deg` |
| Type | Display: **Sora** (headlines, prices). Body: **Inter**. Numeric prices/timers use tabular figures. |

## 3. Primitives (CSS classes, with React helpers in `src/components/ui/`)

| Class / component | What it is |
|---|---|
| `.btn-3d` + `.btn-3d-orange / -navy / -white` | Extruded button; hover lifts 2px, active presses down. Legacy `.btn-orange/.btn-primary/.btn-outline` are aliased so **all existing pages upgrade instantly**. |
| `.slab` / `.slab-hover` | Raised card with extruded bottom edge. Legacy `.car-card` and `.dashboard-card` alias to it. |
| `.glass` | Frosted translucent panel (nav, floating chips). |
| `.chip-3d` | Small floating status pill with its own shadow (used for "Live", score, timer). |
| `.iso-grid` | Isometric floor-grid background used under hero scenes. |
| `.well` | Inset (pressed-in) surface for inputs, tabs track, timers. Reverse of a slab. |
| `.float-slow / .float-med` | Idle floating animation for scene elements. |
| `<Tilt>` | Client wrapper: pointer-driven `rotateX/Y` + glare, 8° max, disabled on touch / reduced motion. |
| `<HeroScene>` | Layered hero: tilted car card + floating bid / score / countdown chips at different z with parallax. |

## 4. Layout shells

| Shell | Applies to | Design |
|---|---|---|
| **Public shell** | `/`, `/auctions`, `/cars`, `/compare`, `/wishlist`, `/car-inspection`, `/sell-your-car`, `/contact` | Floating glass nav (detached from top, rounded, z3), light canvas with faint iso-grid, dark navy footer that "rises" with a stacked top edge. |
| **Auth shell** | `/login`, `/signup`, `/admin-login` | Split: left = a tilted 3D stack scene (car + shield + gavel layers), right = well-style form on a floating slab. |
| **Dashboard shell** | `/dashboard/*` | Dark navy sidebar as a raised slab with inset active item; content on light canvas; stat tiles are slabs; mobile = bottom tab bar. |
| **Admin shell** | `/admin/*` | Same as dashboard with orange-red accent, denser tables (depth for hierarchy only, no tilt). |

## 5. Page plans

### Public
| Route | 2.5D design | Status |
|---|---|---|
| `/` Home | Hero: copy + search slab on the left; `HeroScene` on the right (tilted car card, floating live-bid chip, 9.4 inspection ring, countdown). Metrics = 4 stacked slabs overlapping the hero bottom edge. Auction cards = tilt slabs. How-it-works = 4 isometric steps connected by a dashed path with numbered extruded tiles. Brands = slab tiles that lift. Budget = stepped "staircase" price slabs. | **Built** |
| `/auctions` | Sticky filter slab (desktop) / bottom-sheet (mobile), `.well` inputs, view toggle, grid of `AuctionCard` with live timer wells. Empty state = isometric empty garage illustration. | **Built** (cards, filters, wells, sort) |
| `/auctions/[slug]` | Left: gallery as a stacked-photo deck (active photo raised, thumbs as lower layers), inspection report as radial score rings + category bars. Right: **sticky bidding console slab** with a `.well` current-bid display, quick-bid 3D keys (+50k/+100k/+250k), live bid feed with new-bid slide-in + highlight. | **Built** (stacked gallery, ring + bar inspection, bidding console) |
| `/cars` | Same filter system as auctions; `CarCard` slab with price tag as a floating chip; wishlist heart as a 3D toggle. | Card **built** |
| `/cars/[id]` | Gallery deck, spec grid of mini slabs, sticky contact/inquiry slab, similar cars row. | Phase 2 |
| `/compare` | Columns are slabs; header row sticky; "highlight differences" toggle; winner cell gets raised emerald edge. | Phase 3 |
| `/wishlist` | Grid of `CarCard`; empty state illustration. | via aliases |
| `/car-inspection` (+ book, success) | Hero with scanning-beam car scene; 6 category slabs with scores; booking = 3-step wizard on a slab; success = confetti-free "stamp" animation of a verified badge dropping in with depth. | Phase 3 |
| `/sell-your-car` | 4-step wizard: progress rail of extruded nodes, each step a slab; drag-drop photo zone is a `.well` with layered thumbnails; final step choice = two big selectable slabs (Auction vs Direct). | Phase 3 |
| `/contact` | Slab form + info slabs with icon tiles. | via aliases |

### Auth
`/login`, `/signup`, `/admin-login`: split layout above; inputs are `.well`; submit is `.btn-3d-orange`; error = shaking slab with rose edge.

### Dashboard (`/dashboard/*`)
| Route | Design |
|---|---|
| overview | KPI slabs with sparkline, activity feed on a `.well` track, quick-action 3D keys |
| `/garage` | Status tabs (segmented well), vehicle rows as slabs with status chip |
| `/bids` | Winning/Outbid chips (emerald/rose edge), "increase bid" modal (z4 slab) |
| `/inspections`, `/payments`, `/settings` | Table-on-slab, receipt drawer, settings as stacked section slabs |

### Admin (`/admin/*`)
Overview KPIs + charts on slabs; inspection builder with segmented score keys and live Autofy score ring; auctions/users/inquiries tables with sticky header slabs and row-lift on hover (no tilt).

## 6. Component inventory (new / changed)

- **New:** `ui/Tilt.tsx`, `ui/HeroScene.tsx`, `ui/ScoreRing.tsx`, `ui/SectionHeading.tsx`
- **Restyled:** `Navbar`, `Footer`, `AuctionCard` (+ `AuctionTimer`), `CarCard`, home page
- **Phase 2/3:** `AuctionDetailClient`, `PropertyFilter`, `GalleryManager`, `PropertyForm`, dashboard/admin layouts, `NotificationsBadge` dropdown, `Toast`, `Modal`, `Drawer`

## 7. Rollout phases

| Phase | Scope | Result |
|---|---|---|
| **1: Foundation (done in this change)** | Tokens, fonts, global primitives + legacy aliases, Navbar, Footer, AuctionCard, CarCard, Home + HeroScene | Entire site picks up the new buttons/cards/inputs; home page fully redesigned |
| **2: Core flows (done)** | Auction detail + bidding console, auctions filters, auth shell (`AuthShell`), `.page-banner` on inner pages, nav/footer hidden on auth | The money path is 2.5D. `/cars/[id]`, wishlist, contact use inline styles: they inherit buttons/inputs/banners but are not yet hand-redesigned |
| **3: Wizards and comparison (done)** | Sell wizard (extruded stepper, selectable mode slabs, dropzone well), inspection landing (hero scene, glass stats), compare/wishlist/contact/car detail converted from inline styles to slabs + banners | Inspection booking/success pages got the generic skin only |
| **4: Dashboards (done, unverified visually)** | Floating raised sidebar, slab top bar, extruded active nav item, mobile bottom tab bar (user dashboard), generic skin over all dashboard/admin pages | Needs a logged-in visual pass; charts and table sticky headers not yet done |
| **5: Polish (mostly done)** | Done: `Skeleton`/`CardSkeleton`, `ToastProvider` + `useToast` (replaces `alert()`), native-`<dialog>` `Modal`, isometric `EmptyState`, skip-to-content link, reduced-motion. Not done: dark mode (hard-coded `bg-white` in many pages makes a token-only dark theme look half-finished), Lighthouse pass, ARIA/contrast audit with real tooling | Use `useToast()` / `Modal` in new work |

## 8. Performance and a11y budget

- CSS-only depth; JS only for `Tilt` (one passive pointer listener, `requestAnimationFrame`-throttled).
- Animate `transform`/`opacity` only; `will-change` set only while hovering.
- Hero image `priority`, other card images lazy.
- Tilt/float/parallax off for `prefers-reduced-motion: reduce` and `(hover: none)`.
- Targets: LCP < 2.5s, CLS < 0.05, all text AA.

## 9. Known gaps found during audit (not design, but worth fixing in the same pass)

See `pla.md`: `/dashboard/properties/new` dead link, admin auth wiring, unauthenticated server actions.

## Theme update: Infryne palette + motion system
- Palette taken from infrynetechworks.com's published CSS: canvas `#092228`, surface `#153A41`, mint `#86E0BC` (primary), gold `#E8B052` (accent), text `#F0F5F0`, muted `#B8CCC9`. Fonts: Bricolage Grotesque (display) + Hanken Grotesk (body).
- `src/app/theme-infryne.css` remaps Tailwind's slate/gray/orange and chromatic scales so existing utilities re-theme automatically.
- Motion (`globals.css` "MOTION SYSTEM", `ScrollFX`, `CountUp`, `app/template.tsx`): ease `cubic-bezier(.23,1,.32,1)`, scroll-reveal via `data-reveal` (auto on cards), staggered load-in (`.enter`), page fade, count-up stats, pointer spotlight on cards, button light-sweep, drifting hero glow, live pulse ring, marquee, scroll-progress bar. All disabled under `prefers-reduced-motion`.
