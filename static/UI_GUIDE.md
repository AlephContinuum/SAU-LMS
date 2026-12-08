# SAU Library UI guide — "Playground"

The look follows the Trello Dashboard "Playground" system (`trello_dashboard/app/globals.css`): warm paper with a 22px dot-grid floor, deep plum ink, one electric violet accent, six identity colours (grape, tangerine, lagoon, sunny, bubble, ocean), pill buttons that press in, sticker-shadowed paper cards and tinted list columns. Font: Inter (800 with tight tracking for headings). Dark theme is the "night playground": deep plum canvas, faint dot grid.

Presentation only. Do not touch `app.py`, Jinja logic, form names/actions, or hrefs (see the project rules).

Files:
- `static/css/ui.css`: the whole design system. `admin.css` and `styles.css` only `@import` it, so pages that link them still get the new look.
- `static/js/ui.js`: progressive enhancement. Pages must work without it. It makes no server calls.

## Page head (every standalone page)

`admin.html` already has all of this. Pages that do not extend it (portal, login, signup, 403, 404) should add the following to `<head>`, in this order:

```html
<meta name="color-scheme" content="light dark">
<script>(function(){try{var t=localStorage.getItem('sau-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})();</script>
<link href="/static/css/ui.css" rel="stylesheet">
<script src="/static/js/ui.js" defer></script>
```

The inline script stops the page from flashing the wrong theme on load. The theme follows the system until the user clicks the toggle; that choice is saved in `localStorage['sau-theme']`. `ui.js` places the toggle in `[data-ui-slot="theme"]`. If that slot is missing it uses the start of `#session-actions`, and if that is missing too it adds a floating button (`.ui-theme-float`).

**Dark mode:** hard-coded inline colours (`style="color:#0d1e46"`, `background:white`, `#333`) break in dark mode. Remove them and use the classes or tokens below.

## Tokens (CSS custom properties)

Playground names are the source of truth. The older names are aliases of them, so page styles written against `--surface`, `--primary` etc. keep working; prefer the Playground names in new code.

| Group | Playground tokens | Older aliases |
|---|---|---|
| Surfaces | `--canvas` (page) `--paper` (cards) `--line` `--line-strong` `--dot` (floor dots) | `--bg` `--surface` `--surface-2` `--surface-3` `--border` `--border-strong` |
| Text | `--ink` `--ink-soft` `--ink-mute` (5.3:1 on canvas) | `--text` `--text-muted` `--text-subtle` (decoration only) |
| Accent | `--violet` `--violet-ink` (text-safe) `--violet-soft` | `--primary` `--primary-hover` `--primary-ink` `--on-primary` `--primary-soft` `--primary-soft-text` |
| Identity | `--grape` `--tangerine` `--lagoon` `--sunny` `--bubble` `--ocean`, each with an `-ink` partner (4.5:1 on its own tint) | `--accent` = tangerine (`--accent-soft` `--accent-text`) |
| Status | `--success/-hover/-soft/-text` `--danger/…` `--warning/-soft/-text` `--info/-soft/-text` `--neutral-soft/-text` `--plan-ink/-soft` `--done` | |
| Shape | `--radius-card` 14px, `--radius-col` 22px, `--radius-sm/md/lg/xl` 10/14/18/22, `--radius-pill` | |
| Shadow | `--shadow-sticker` `--shadow-lift` `--shadow-pop`, `--press` (solid bottom shadow of pill buttons) | `--shadow-xs/sm/md/lg` |
| Motion | `--ease-spring` `--ease-out-soft` | `--ease` `--ease-bounce` |
| Focus | `--focus` (2.5px violet outline) `--ring` (soft 4px glow on inputs) | |
| Type | `--font` = `--font-display` = Inter, `--font-mono` | |

Every token has a light value and a dark value (`[data-theme="dark"]` on `<html>`). Text on an identity tint uses the `-ink` partner, e.g. `background: color-mix(in srgb, var(--lagoon) 14%, var(--paper)); color: var(--lagoon-ink)`. White text on a solid identity colour is only for icons and large text.

## Layout (`admin.html`)

`#header` (warm canvas, sticky) contains `.ui-brand` (the three-bar logo `svg.ui-logo` with `rect.b1/.b2/.b3`, which bounce on hover, plus "SAU Library"), `#login-details.ui-user` with a `[data-greeting]` greeting, a coloured `[data-initials]` avatar and a role chip (`.ui-chip.ui-chip--grape`), and `#session-actions` with `#logout`. Below 1100px the greeting text hides. Below it, `#admin-container` holds `nav#sidebar` (a soft paper rail: `.ui-nav-label` group labels and `a > .section` items) and `main#main-content`.

Each sidebar `.section` has an identity colour set from its id (`--dot` / `--dot-ink`): its icon sits in a tile tinted with that colour, and the active link becomes an ink pill whose tile turns solid. The command palette reuses these colours for its page tiles. The logo mark is also a symbol in admin pages: `<svg><use href="#i-mark"/></svg>` (ink tile + three bars).

The active sidebar link is set by JS from `location.pathname` (`a.is-active` plus `aria-current="page"`). Do not hard-code active styles. On screens of 900px or less the sidebar becomes a drawer opened by a hamburger button (`[data-ui-slot="menu"]`). Without JS it falls back to a horizontal scrolling strip.

Icons come from an SVG sprite defined in `admin.html` and are available inside admin pages: `#i-mark` (logo) `#i-logo` (book) `#i-home #i-user-plus #i-users #i-cap #i-book #i-layers #i-swap #i-request #i-sliders #i-bar #i-pie #i-logout`.

```html
<svg class="ui-icon" aria-hidden="true"><use href="#i-book"/></svg>
```

On other pages, use `UI.icon(name)` from JS (`search sun moon menu x up arrowUp eye eyeOff success error warning info trash download keyboard plus logout page table board sparkle check`) or inline an SVG.

Containers: `.ui-container` (max 1200px, centred) and `.ui-container--narrow` (720px).

## Components and snippets

### Page header
```html
<div class="ui-page-head">
  <div>
    <div class="ui-eyebrow">Catalogue</div>
    <h1 class="ui-page-head__title">Books</h1>
    <p class="ui-page-head__sub">Every title in the collection.</p>
  </div>
  <div class="ui-page-head__actions">
    <a href="/admin/viewbooks/new"><button class="update ui-btn ui-btn--primary">+ Add Book</button></a>
  </div>
</div>
```

### Stat tile (number counts up)
```html
<div class="ui-stats" data-stagger>
  <div class="ui-stat ui-stat--success">
    <div class="ui-stat__icon"><svg aria-hidden="true"><use href="#i-book"/></svg></div>
    <div class="ui-stat__body">
      <div class="ui-stat__value" data-countup>{{ stats.total_books }}</div>
      <div class="ui-stat__label">Book Titles</div>
    </div>
  </div>
</div>
```
Tones: default grape, `--success` (lagoon) `--danger` (bubble) `--warning` (sunny) `--info` (ocean) `--accent` (tangerine) `--violet` `--neutral`, or an identity name directly (`--grape --tangerine --lagoon --sunny --bubble --ocean`). The icon tile is solid tone with a pressed bottom edge, with a tone blob in the corner. Tiles inside `.ui-stats` get jelly scroll (see Playground pieces). Put the tile inside an `<a>` and add `ui-lift` to make it a link.

### Card
```html
<section class="ui-card">
  <div class="ui-card__head"><h2 class="ui-card__title">Title</h2> …actions…</div>
  <p class="ui-card__sub">Optional description</p>
  …
</section>
```
Modifiers: `.ui-card--flat`, `.ui-card--link` (hover lift). `.ui-lift` adds the hover lift to anything. `.ui-grid-auto` is an auto-fill card grid (set `style="--min:200px"` to change the minimum width).

### Buttons
Pills that press in. `.ui-btn` plus one of:

| Modifier | Look |
|---|---|
| `--primary` / `--accent` | violet, solid violet-ink bottom shadow (Trello `accent_btn`) |
| `--black` | ink pill (`black_btn`) |
| `--ghost` / `--outline` | paper with a 1.5px border that turns ink on hover (`outline_btn`) |
| `--quiet` | no border, tinted on hover (`ghost_btn`) |
| `--soft` | violet tint |
| `--success` `--danger` | solid status colour with a darker bottom shadow |
| `--icon` | round 36px transparent icon button (`icon_btn`) |

Sizes `--sm --lg --block`. Hover lifts 1px; `:active` presses down 2px and the bottom shadow (`--btn-press`) shrinks. Group buttons with `.ui-btn-row`.

The legacy classes are already styled:

| Class | Look |
|---|---|
| `.update` | soft primary |
| `.approve` | solid green |
| `.remove`, `.reject` | soft red, solid red on hover |
| `#logout` | ghost |
| `#login`, `#sign-up` | black pill |
| `.portal-btn` | violet pill |

Inside any `<form>`, `button[type=submit]` always renders as primary and `button[type=button]` (Cancel) always renders as ghost, whatever legacy class they carry. Do not change the button `type` to get a different look.

Ripple on press is automatic. A submit button shows `.is-loading` (spinner) after submitting.

### Badges and status pills
```html
<span class="ui-pill ui-pill--success">Available</span>   <!-- dot + text -->
<span class="ui-badge ui-pill--info">New</span>           <!-- no dot -->
```
Tones: `success danger warning info primary neutral plan`. Add `ui-pill--pulse` for a pulsing dot.

Chips (smaller, no dot, Trello `chip`): `<span class="ui-chip ui-chip--lagoon">Fiction</span>`. Tones: the six identity names plus `success danger warning info ink`.

Inside `#data` rows, plain-text cells are wrapped in pills automatically, without changing their text:

| Tone | Cell text |
|---|---|
| success | Available, In Stock, Approved, Acquired, Yes, Paid |
| info | Issued, Borrowed, Active |
| warning | Pending, Reserved, Damaged |
| danger | Overdue, Rejected, Lost, Out of Stock, Unpaid |
| neutral | Returned, No, Closed, Inactive |
| primary | Student, Faculty, Admin |

Force it on any element with `data-pill` (auto tone) or `data-pill="warning"`. The legacy `.badge-pending/-acquired/-rejected/-available/-issued/-returned` classes are styled too.

### Alerts and toasts (server messages)
```html
{% if error %}<div class="ui-alert ui-alert--error" role="alert" data-toast="error">{{ error }}</div>{% endif %}
{% if message %}<div class="ui-alert ui-alert--success" data-toast="success" data-celebrate>{{ message }}</div>{% endif %}
```
`.ui-alert--success|error|warning` (default is info). Error alerts shake once. `.alert-success` and `.alert-error` are styled the same way.

`[data-toast="success|error|warning|info"]` also shows the text as a toast on load, and the inline alert stays for no-JS users. `data-toast-text="…"` overrides the toast message, but only use existing expressions in it. `[data-celebrate]` fires a confetti burst at that element on load.

### Forms
Keep the existing structure: `form > #login-input-container > .field > label + input`. Inside `#main-content` such a form becomes a centred card automatically. For other forms, add `.ui-form-card`.

| Class | Use |
|---|---|
| `.ui-form-grid` | responsive multi-column fields |
| `.ui-form-actions` | button row |
| `.field small` / `.ui-help` | help text |
| `.ui-input-icon` | wraps an `<svg>` + `<input>` for a leading icon |

Automatic (JS):
- focus glow on the field, and the label turns primary
- a show/hide toggle on every `input[type=password]`
- live HTML5 validity: after the user touches a field, `.field.is-invalid` / `.is-valid` is set and the browser's message appears in `small.ui-hint`
- a submit loading state plus a double-submit guard (buttons are never disabled)
- confetti when the portal request form (`action="/portal/request"`) is submitted, or any `form[data-confetti]`

### Data grid (`#data` or `[data-grid]`)
Keep `#data > #col-names > .col-name` and `.row > div` cells, with `.row-action` for the buttons. Duplicate `#data` ids on one page work.

The JS adds:
- a toolbar (`.ui-grid-toolbar`) with live search that highlights matches (`mark.ui-mark`, `/` focuses it, Esc clears) and "N records" / "Showing X of Y" (`.ui-grid-count`)
- CSV export of visible rows, without Action columns
- click or Enter sorting on headers (number, ₹, date and text aware; asc → desc → original order; `aria-sort`)
- a sticky header and an internal scroll (max 72vh)
- staggered row entrance
- pills
- a friendly empty state: the server's `{% else %}` placeholder div gets an illustration, an empty grid gets "Nothing here yet", and a search with no hits gets "No matches" and a Clear button
- on screens of 640px or less, each row becomes a labelled card (`data-label` comes from the header)

Options on the grid element: `data-grid-name="Overdue loans"` (CSV file name) and `data-grid-toolbar="off"`. A heading placed directly before the grid is used as its CSV name.

Empty state markup you can write by hand:
```html
<div class="ui-empty"><div class="ui-empty__title">No requests yet</div><div class="ui-empty__text">Submit one above.</div></div>
```

### Tabs
```html
<nav class="ui-tabs" data-tabs>
  <a class="ui-tab active" href="…">Search</a>
  <a class="ui-tab" href="…">Loans</a>
</nav>
```
`.ui-tab.active` or `[aria-current=page]` marks the selected tab. `.portal-nav` / `.portal-nav-item.active` get the same styling. Left and right arrow keys move focus between tabs.

### Confirm before destructive links
An `<a>` that contains `button.remove` or `button.reject` and has **no** `onclick` opens a modal before navigating. The modal names the row's first two cells. Links with an existing `onclick="return confirm(…)"` are left alone.

To customise the modal:
- `data-confirm="Text"` and `data-confirm-title="Title"` on the `<a>`
- `data-confirm` on a form submit `<button>` asks before submitting

The modal focuses the confirm button (Enter confirms, Esc cancels).

### Board view (kanban, read-only)
Grids with a status-like column get a **Table | Board** toggle (`.ui-view-toggle`, buttons with `aria-pressed`) in their toolbar. The choice is remembered per page in `localStorage['sau-view:<path>:<grid>']`. The board exists only with JS; the table stays the source of truth (search, sort and CSV act on the rows, and the board redraws from them).

When it appears:
- a header named **Status**: one column per status (Book Copies, Book Requests)
- headers containing **Due** and **Return**: loan mode with *On loan*, *Overdue* (due date before today, not returned) and *Returned* (Borrowed Books)
- any other grid: opt in with `data-board="<column header>"` on the grid (e.g. `data-board="Department"` on Membership Requests). `data-board="off"` disables it.

Options on the grid element:

| Attribute | Effect |
|---|---|
| `data-board-order="Pending\|Acquired\|Rejected"` | column order (empty columns still show). Defaults to `data-chips` (space separated) when present |
| `data-board-title="Requested Title"` | the column used as card title. Default: first header containing "title" or "name" (not "username"), else the first column shown as "Borrow ID 3" |
| `data-board-fields="Author\|Request Date"` | the fields listed on each card (max 4). Default: the other non-action columns |
| `data-board-key="Overdue"` on a `.row` | overrides the column a row goes to (set it from a page script; the board redraws after page scripts run) |

Columns are tinted by status tone (success = done green, danger = red, warning = sunny, info = ocean, neutral = mute, primary = grape), otherwise by a name hash into the identity palette. A *Username* column becomes a coloured avatar on the card. Each card shows **clones of the row's own action links**: same `href`, same `onclick="return confirm(…)"`; links without an onclick still get the confirm modal, which names the card's row. There is deliberately no drag-and-drop: moving a card would suggest a change that never reaches the server.

Markup (built by JS; the classes can be reused for static boards):
```html
<div class="ui-board">
  <section class="ui-col ui-col--sunny" aria-labelledby="c1">  <!-- or style="--col:…;--col-ink:…" -->
    <header class="ui-col__head"><span class="ui-col__dot"></span><h3 class="ui-col__title" id="c1">Pending</h3><span class="ui-col__count">3</span></header>
    <ol class="ui-col__list"><li><article class="ui-bcard">
      <div class="ui-bcard__top"><div class="ui-bcard__title">Title</div></div>
      <dl class="ui-bcard__fields"><dt>Author</dt><dd>…</dd></dl>
      <div class="ui-bcard__actions">…the row's links…</div>
    </article></li></ol>
  </section>
</div>
```
Colour helpers for any element: `.ui-col--grape|tangerine|lagoon|sunny|bubble|ocean|done|danger|mute` set `--col` and `--col-ink`.

### Avatars (coloured by name)
```html
<span class="ui-avatar" data-initials="{{ username }}"></span>               <!-- text replaced by the initial(s) -->
<span class="ui-avatar ui-avatar--sm" data-avatar="{{ username }}">A</span>  <!-- keeps its own text -->
```
The colour is a stable hash of the name into the six identity colours (`--av` / `--av-ink`), so a person has one colour everywhere. Sizes `--sm` (22px) and `--lg` (44px); overlap a group with `.ui-avatars`. From JS: `UI.avatar(name, 'ui-avatar--sm')`.

### Playground pieces
| Class / attribute | Use |
|---|---|
| `.ui-eyebrow` (alias `.eyebrow`) | 11px uppercase muted label above a title; an icon inside turns violet |
| `.ui-gradient-text` (alias `.orange_gradient`) | gradient headline word, violet to magenta to orange (lighter in dark mode, readable as text) |
| `.ui-sticker` | small paper card (radius 14, sticker shadow, lifts on hover) |
| `.ui-hero` + `.ui-hero__title` | large rounded paper block showing the dot floor; children sit above the particle canvas |
| `.ui-floor` | adds the dot-grid floor to any block |
| `[data-particles]` | living floor: a canvas sprinkle where dots under the pointer scatter, swirl and flush into the identity colours, then settle; on first view the dots start scattered and land. Put it on a positioned block (e.g. `.ui-hero`). Pauses off screen and in hidden tabs; never runs under reduced motion |
| `[data-jelly]` | children lag a page scroll and wobble back (automatic on `.ui-stats`). Uses the `translate` property, so hover `transform`s still work. Fine pointers only |
| `.ui-float-card` | gentle floating loop for a decorative card (e.g. a mini kanban preview in a hero) |
| `.ui-skeleton` (alias `.skeleton`) | warm shimmer placeholder |
| `.ui-land` | the squash-and-bounce "landing" animation |
| `.ui-col--{grape,tangerine,lagoon,sunny,bubble,ocean,violet}` | sets `--col` / `--col-ink` for a block. Entity colours: books and copies grape, faculty ocean, students lagoon, loans tangerine, book requests bubble, membership sunny, policy violet, reports lagoon (stock) and ocean (usage). On `.ui-page-head` it tints the eyebrow |
| `.pg-form` + `.pg-form__head` | form card with an entity-tinted dot-grid header strip (put `.ui-col--*` on the card) |
| `.rep-panel` (+ `.rep-chips`, `.rep-count`) | report section drawn as a tinted board column |
| `.lms-who[data-ini]` | name with a CSS-drawn coloured initials avatar (`--av` / `--av-ink` set the colour); cell text stays the plain name |

### Other components
- **Tooltip:** `data-tip="Text"` (add `data-tip-pos="bottom"`)
- **Notes:** `.ui-note` (and `.note-text`)
- **Monospace and money:** `.ui-mono`, `.ui-money`
- **Keyboard keys:** `kbd` or `.ui-kbd`
- **Loading placeholders:** `.ui-skeleton` (give it a width and height), `.ui-spinner`
- **Section heading:** `.ui-section-title`
- **Divider:** `.ui-divider`
- **Coloured dot:** `.ui-dot` (`style="--tone:var(--warning)"`)
- **Entrance animation:** `.ui-enter`, or `data-stagger` on a parent to stagger its children

### Auth and error pages
- **Login and signup:** `#login-container` becomes a centred sticker card on the playground floor (canvas with a 22px dot grid and soft grape/tangerine glows; it follows the light/dark theme, so hero text uses `--ink`). Use `<svg class="ui-logo">` (three bars) inside `.ui-brand__logo` for the logo. The shared landing shell (`.auth-hero`, `.auth-hero__lead`, the floating mini-kanban `.kb*`) lives in ui.css. `#login-main-heading`, `#redirect`, `#login` and `#sign-up` are styled. A body that contains `#login-container`, or has `.ui-auth`, gets the background.
- **403 and 404:** `.error-card`, `.error-code` (gradient, floating), `.error-msg` and `.error-desc` are styled. Remove the inline `<style>` and `style=` overrides so the theme works in dark mode.

## Utilities
| Class | Effect |
|---|---|
| `.ui-sr-only` | visually hidden |
| `.ui-js-only` / `.ui-no-js` | shown only with JS / only without JS |
| `.ui-hide-sm` | hidden at 600px or less |
| `.ui-hide-mobile` | hidden at 900px or less |
| `.ui-muted` | muted text colour |
| `.ui-text-success/danger/warning/primary` | coloured text |
| `.ui-flex` `.ui-flex-wrap` `.ui-between` `.ui-grow` `.ui-stack` | flex layout |
| `.ui-center` | centred text |
| `.ui-mt-0..4` `.ui-mb-0..4` | top/bottom margin |
| `.ui-w-full` | full width |
| `.ui-nowrap` `.ui-truncate` | no wrapping / ellipsis |

Reduced motion turns off every animation and transition, confetti, jelly scroll and the particle floor.

## JS API (`window.UI`)
| Call | Does |
|---|---|
| `UI.toast(msg, 'success'\|'error'\|'warning'\|'info', {timeout})` | shows a toast and returns `{close, el}`; `timeout:0` keeps it until dismissed |
| `UI.confirm({title, text, confirmText, cancelText, tone:'danger'\|'primary'})` | returns `Promise<boolean>` |
| `UI.confetti({x, y, count})` | confetti burst (viewport coordinates) |
| `UI.setTheme('dark'\|'light')`, `UI.toggleTheme()`, `UI.getTheme()` | theme control |
| `UI.openPalette()`, `UI.openHelp()` | command palette (admin layout only) and shortcuts overlay |
| `UI.countUp(el)`, `UI.pill(el, tone?)`, `UI.icon(name)`, `UI.announce(text)` | helpers |
| `UI.enhance(rootEl)` | re-runs the grid (incl. board), pill, count-up, stagger, password, avatar and particle enhancers on new DOM |
| `UI.avatar(name, cls)` | coloured initials `<span class="ui-avatar">` |
| `UI.avatarColor(name)` | identity colour name for a text (`'lagoon'` …) |
| `UI.palette`, `UI.colorIndex(text)` | the six identity hex colours and the stable hash behind them |

`UI.toast` also accepts `'celebrate'` (grape tile, sparkle icon).

Count-up runs automatically on `[data-countup]`, `.ui-stat__value` and `.summary-card .val`. It keeps prefixes and suffixes (₹, decimals, commas), and the final text always equals the server value.

## Keyboard shortcuts and other automatic behaviour
`Ctrl/Cmd+K` opens the command palette on admin pages; it fuzzy-searches every sidebar page plus the Add book, Add faculty, Issue copy, Toggle theme and Logout actions. `/` focuses the table search (or opens the palette), `T` toggles the theme, `?` opens the help overlay and `Esc` closes dialogs.

Also automatic:
- a time-of-day greeting in `[data-greeting]`
- a scroll progress bar (`.ui-progress`) and a back-to-top button (`.ui-top`)
- confetti on `.row-action .approve` clicks and on any `[data-confetti]` element
