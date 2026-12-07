# SAU Library UI guide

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

| Group | Tokens |
|---|---|
| Surfaces | `--bg` `--surface` `--surface-2` `--surface-3` `--border` `--border-strong` |
| Text | `--text` `--text-muted` `--text-subtle` (decoration only) |
| Brand | `--primary` `--primary-hover` `--on-primary` `--primary-soft` `--primary-soft-text` `--accent` `--accent-soft` `--accent-text` |
| Status | `--success/-soft/-text` `--danger/-soft/-text` `--warning/-soft/-text` `--info/-soft/-text` `--neutral-soft` `--neutral-text` |
| Shape and motion | `--radius-sm/md/lg/xl/pill` `--shadow-xs/sm/md/lg` `--ring` `--ease` `--ease-bounce` `--gap` |
| Type | `--font` (Plus Jakarta Sans) `--font-display` (Fraunces, used for titles) `--font-mono` |

Every token has a light value and a dark value (`[data-theme="dark"]` on `<html>`).

## Layout (`admin.html`)

`#header` is sticky and contains `.ui-brand`, `#login-details.ui-user` with a `[data-greeting]` greeting and a `[data-initials]` avatar, and `#session-actions` with `#logout`. Below it, `#admin-container` holds `nav#sidebar` (`.ui-nav-label` group labels and `a > .section` items with an icon and `<span>`) and `main#main-content`.

The active sidebar link is set by JS from `location.pathname` (`a.is-active` plus `aria-current="page"`). Do not hard-code active styles. On screens of 900px or less the sidebar becomes a drawer opened by a hamburger button (`[data-ui-slot="menu"]`). Without JS it falls back to a horizontal scrolling strip.

Icons come from an SVG sprite defined in `admin.html` and are available inside admin pages: `#i-logo #i-home #i-user-plus #i-users #i-cap #i-book #i-layers #i-swap #i-request #i-sliders #i-bar #i-pie #i-logout`.

```html
<svg class="ui-icon" aria-hidden="true"><use href="#i-book"/></svg>
```

On other pages, use `UI.icon(name)` from JS (`search sun moon menu x up arrowUp eye eyeOff success error warning info trash download keyboard plus logout page`) or inline an SVG.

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
Tones: (default primary) `--success --danger --warning --info --accent --violet --neutral`. Put the tile inside an `<a>` and add `ui-lift` to make it a link.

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
`.ui-btn` plus one of `--primary --success --danger --soft --ghost --icon`, and optionally `--sm --lg --block`. Group buttons with `.ui-btn-row`.

The legacy classes are already styled:

| Class | Look |
|---|---|
| `.update` | soft primary |
| `.approve` | solid green |
| `.remove`, `.reject` | soft red, solid red on hover |
| `#logout` | ghost |
| `#login`, `#sign-up`, `.portal-btn` | primary |

Inside any `<form>`, `button[type=submit]` always renders as primary and `button[type=button]` (Cancel) always renders as ghost, whatever legacy class they carry. Do not change the button `type` to get a different look.

Ripple on press is automatic. A submit button shows `.is-loading` (spinner) after submitting.

### Badges and status pills
```html
<span class="ui-pill ui-pill--success">Available</span>   <!-- dot + text -->
<span class="ui-badge ui-pill--info">New</span>           <!-- no dot -->
```
Tones: `success danger warning info primary neutral`. Add `ui-pill--pulse` for an animated dot.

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
- **Login and signup:** `#login-container` becomes a centred card on a gradient. `#login-main-heading`, `#redirect`, `#login` and `#sign-up` are styled. A body that contains `#login-container`, or has `.ui-auth`, gets the background.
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

Reduced motion turns off every animation and transition (and confetti).

## JS API (`window.UI`)
| Call | Does |
|---|---|
| `UI.toast(msg, 'success'\|'error'\|'warning'\|'info', {timeout})` | shows a toast and returns `{close, el}`; `timeout:0` keeps it until dismissed |
| `UI.confirm({title, text, confirmText, cancelText, tone:'danger'\|'primary'})` | returns `Promise<boolean>` |
| `UI.confetti({x, y, count})` | confetti burst (viewport coordinates) |
| `UI.setTheme('dark'\|'light')`, `UI.toggleTheme()`, `UI.getTheme()` | theme control |
| `UI.openPalette()`, `UI.openHelp()` | command palette (admin layout only) and shortcuts overlay |
| `UI.countUp(el)`, `UI.pill(el, tone?)`, `UI.icon(name)`, `UI.announce(text)` | helpers |
| `UI.enhance(rootEl)` | re-runs the grid, pill, count-up, stagger and password enhancers on new DOM |

Count-up runs automatically on `[data-countup]`, `.ui-stat__value` and `.summary-card .val`. It keeps prefixes and suffixes (₹, decimals, commas), and the final text always equals the server value.

## Keyboard shortcuts and other automatic behaviour
`Ctrl/Cmd+K` opens the command palette on admin pages; it fuzzy-searches every sidebar page plus the Add book, Add faculty, Issue copy, Toggle theme and Logout actions. `/` focuses the table search (or opens the palette), `T` toggles the theme, `?` opens the help overlay and `Esc` closes dialogs.

Also automatic:
- a time-of-day greeting in `[data-greeting]`
- a scroll progress bar (`.ui-progress`) and a back-to-top button (`.ui-top`)
- confetti on `.row-action .approve` clicks and on any `[data-confetti]` element
