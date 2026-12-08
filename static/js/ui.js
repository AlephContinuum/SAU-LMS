/* =====================================================================
   SAU Library — UI enhancement layer (ui.js)
   Dependency-free, defer-loaded, progressive enhancement only:
   if this file fails to load every page still works exactly as before.
   Never talks to the server. Reference: /static/UI_GUIDE.md
   ===================================================================== */
(function () {
    'use strict';
    if (window.UI && window.UI.__ready) return;

    var doc = document, root = doc.documentElement;
    var THEME_KEY = 'sau-theme';

    /* ------------------------------------------------------------ helpers */
    function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
    function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
    function mq(q) { return !!(window.matchMedia && window.matchMedia(q).matches); }
    function reduced() { return mq('(prefers-reduced-motion: reduce)'); }
    function el(tag, attrs, html) {
        var n = doc.createElement(tag);
        if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
        if (html != null) n.innerHTML = html; // only ever called with trusted constants
        return n;
    }
    function safe(name, fn) { try { return fn(); } catch (e) { if (window.console) console.warn('[ui] ' + name + ' skipped:', e); } }
    function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
    function isTyping(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
    var uid = 0; function nextId(p) { return (p || 'ui') + '-' + (++uid); }

    var P = {
        search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
        menu: '<path d="M4 6h16M4 12h16M4 18h10"/>',
        x: '<path d="M18 6 6 18M6 6l12 12"/>',
        up: '<path d="m18 15-6-6-6 6"/>',
        arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        eyeOff: '<path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2M6.6 6.6A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20"/>',
        success: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
        error: '<circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16.5v.5"/>',
        warning: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17v.5"/>',
        info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8v.5"/>',
        trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
        download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
        keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M9 16h6M10 13h4"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
        page: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
        table: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M3 15h18M10 10v10"/>',
        board: '<rect x="3" y="4" width="5" height="15" rx="2"/><rect x="10" y="4" width="5" height="9" rx="2"/><rect x="17" y="4" width="4" height="12" rx="2"/>',
        sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
        check: '<path d="M20 6 9 17l-5-5"/>'
    };
    function icon(name, cls) {
        return '<svg class="' + (cls || 'ui-icon') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[name] || P.info) + '</svg>';
    }
    var EMPTY_ART = '<svg class="ui-empty__art" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="48" cy="48" r="44" fill="currentColor" opacity=".08" stroke="none"/><rect x="24" y="30" width="16" height="40" rx="3"/><rect x="42" y="24" width="14" height="46" rx="3"/><path d="m60 33 12-3 9 37-12 3z"/><path d="M28 38h8M46 32h6"/><path d="M14 70h68"/><path d="M78 12v8M74 16h8"/></svg>';

    /* Playground identity palette (same order as the CSS tokens and the Trello Dashboard PALETTE) */
    var PALETTE_NAMES = ['grape', 'tangerine', 'lagoon', 'sunny', 'bubble', 'ocean'];
    var PALETTE = ['#7c5cff', '#ff7a45', '#10a99b', '#f2b100', '#ff5c9d', '#3b8cff'];
    /* a stable palette index from any text, so a name keeps its colour everywhere */
    function colorIndex(id) { id = String(id == null ? '' : id); var h = 7; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return h % PALETTE.length; }

    /* live region for screen-reader announcements */
    var live;
    function announce(msg) {
        if (!live) { live = el('div', { 'class': 'ui-sr-only', 'aria-live': 'polite', 'role': 'status' }); doc.body.appendChild(live); }
        live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30);
    }

    /* ------------------------------------------------------------ theme */
    function storedTheme() { try { var t = localStorage.getItem(THEME_KEY); return t === 'dark' || t === 'light' ? t : null; } catch (e) { return null; } }
    function systemTheme() { return mq('(prefers-color-scheme: dark)') ? 'dark' : 'light'; }
    function getTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
    function applyTheme(t) {
        root.setAttribute('data-theme', t);
        $$('.ui-theme-toggle').forEach(function (b) {
            b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
            b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
            b.setAttribute('title', t === 'dark' ? 'Light mode (T)' : 'Dark mode (T)');
        });
    }
    function setTheme(t, persist) {
        applyTheme(t === 'dark' ? 'dark' : 'light');
        if (persist !== false) try { localStorage.setItem(THEME_KEY, getTheme()); } catch (e) {}
    }
    function toggleTheme() { setTheme(getTheme() === 'dark' ? 'light' : 'dark'); announce(getTheme() + ' theme on'); }
    function initTheme() {
        applyTheme(storedTheme() || systemTheme());
        if (window.matchMedia) {
            var m = window.matchMedia('(prefers-color-scheme: dark)');
            var fn = function () { if (!storedTheme()) applyTheme(systemTheme()); };
            if (m.addEventListener) m.addEventListener('change', fn); else if (m.addListener) m.addListener(fn);
        }
        var btn = el('button', { type: 'button', 'class': 'ui-btn ui-btn--icon ui-theme-toggle' },
            icon('sun', 'ui-icon ui-sun') + icon('moon', 'ui-icon ui-moon'));
        btn.addEventListener('click', toggleTheme);
        var slot = $('[data-ui-slot="theme"]'), actions = $('#session-actions');
        if (slot) slot.appendChild(btn);
        else if (actions) actions.insertBefore(btn, actions.firstChild);
        else { btn.classList.add('ui-theme-float'); doc.body.appendChild(btn); }
        applyTheme(getTheme());
    }

    /* ------------------------------------------------------------ overlay / modal core */
    var overlays = 0;
    function focusables(c) { return $$('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])', c); }
    function openOverlay(modal, opts) {
        opts = opts || {};
        var overlay = el('div', { 'class': 'ui-overlay' + (opts.center ? ' ui-overlay--center' : '') });
        overlay.appendChild(modal);
        var prev = doc.activeElement, closed = false;
        doc.body.appendChild(overlay);
        overlays++; root.style.overflow = 'hidden';
        function close(result) {
            if (closed) return; closed = true;
            overlays--; if (!overlays) root.style.overflow = '';
            overlay.classList.add('ui-closing');
            setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, reduced() ? 0 : 150);
            if (prev && prev.focus) try { prev.focus({ preventScroll: true }); } catch (e) {}
            if (opts.onClose) opts.onClose(result);
        }
        overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(false); });
        overlay.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); return; }
            if (e.key === 'Tab') {
                var f = focusables(modal); if (!f.length) return;
                var first = f[0], last = f[f.length - 1];
                if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
            }
            if (opts.onKey) opts.onKey(e);
        });
        var target = (opts.focus && $(opts.focus, modal)) || focusables(modal)[0];
        if (target) target.focus();
        return close;
    }

    /* UI.confirm({title, text, confirmText, cancelText, tone}) -> Promise<boolean> */
    function confirmDialog(o) {
        o = typeof o === 'string' ? { text: o } : (o || {});
        return new Promise(function (resolve) {
            var tId = nextId('ui-ct'), dId = nextId('ui-cd'), tone = o.tone || 'danger';
            var m = el('div', { 'class': 'ui-modal', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': tId, 'aria-describedby': dId });
            var ic = el('div', { 'class': 'ui-modal__icon' }, icon(tone === 'danger' ? 'trash' : 'info'));
            if (tone !== 'danger') ic.classList.add('ui-modal__icon--primary');
            var h = el('h2', { 'class': 'ui-modal__title', id: tId }); h.textContent = o.title || 'Are you sure?';
            var p = el('p', { 'class': 'ui-modal__text', id: dId }); p.textContent = o.text || 'This action cannot be undone.';
            var acts = el('div', { 'class': 'ui-modal__actions' });
            var no = el('button', { type: 'button', 'class': 'ui-btn ui-btn--ghost' }); no.textContent = o.cancelText || 'Cancel';
            var yes = el('button', { type: 'button', 'class': 'ui-btn ' + (tone === 'danger' ? 'ui-btn--danger' : 'ui-btn--primary'), 'data-ui-yes': '' });
            yes.textContent = o.confirmText || 'Yes, continue';
            acts.appendChild(no); acts.appendChild(yes);
            [ic, h, p, acts].forEach(function (n) { m.appendChild(n); });
            var close = openOverlay(m, { center: true, focus: '[data-ui-yes]', onClose: function (r) { resolve(!!r); } });
            no.addEventListener('click', function () { close(false); });
            yes.addEventListener('click', function () { close(true); });
        });
    }

    /* Destructive links (<a><button class="remove|reject"></a>) without their own onclick confirm,
       and any a[data-confirm] / button[data-confirm]: ask in a modal first. */
    function initConfirm() {
        doc.addEventListener('click', function (e) {
            if (e.defaultPrevented || e.button !== 0) return;
            var btn = e.target.closest && e.target.closest('button[data-confirm]');
            if (btn && btn.form && !btn.closest('a')) {
                if (btn.__uiOk) { btn.__uiOk = false; return; }
                e.preventDefault();
                confirmDialog({ title: btn.getAttribute('data-confirm-title') || 'Please confirm', text: btn.getAttribute('data-confirm') || 'Continue?', confirmText: txt(btn) || 'Continue', tone: btn.getAttribute('data-confirm-tone') || 'danger' })
                    .then(function (ok) { if (ok) { btn.__uiOk = true; btn.click(); } });
                return;
            }
            var a = e.target.closest && e.target.closest('a[href]');
            if (!a || a.hasAttribute('onclick')) return;
            var danger = a.querySelector('button.remove, button.reject');
            if (!danger && !a.hasAttribute('data-confirm')) return;
            e.preventDefault();
            var card = a.closest('.ui-bcard'), row = a.closest('.row') || (card && card.__uiRow), what = '';
            if (row) {
                var cells = Array.prototype.filter.call(row.children, function (c) { return !c.classList.contains('row-action'); });
                what = cells.slice(0, 2).map(txt).filter(Boolean).join(' · ');
            }
            var verb = txt(danger) || 'Continue';
            var isReject = danger && danger.classList.contains('reject');
            confirmDialog({
                title: a.getAttribute('data-confirm-title') || (verb + (what ? ' this record?' : '?')),
                text: a.getAttribute('data-confirm') || ((what ? '“' + what + '” will be ' + (isReject ? 'rejected' : 'removed') + '. ' : '') + 'This cannot be undone.'),
                confirmText: 'Yes, ' + verb.toLowerCase(),
                tone: 'danger'
            }).then(function (ok) { if (ok) window.location.href = a.href; });
        });
    }

    /* ------------------------------------------------------------ toasts */
    var toastBox;
    function toast(msg, type, opts) {
        opts = opts || {}; type = { error: 'error', danger: 'error', success: 'success', warning: 'warning', celebrate: 'celebrate' }[type] || 'info';
        if (!toastBox) { toastBox = el('div', { 'class': 'ui-toasts', role: 'region', 'aria-label': 'Notifications' }); doc.body.appendChild(toastBox); }
        var t = el('div', { 'class': 'ui-toast ui-toast--' + type, role: type === 'error' ? 'alert' : 'status' }, icon(type === 'celebrate' ? 'sparkle' : type));
        var m = el('div', { 'class': 'ui-toast__msg' }); m.textContent = msg;
        var x = el('button', { type: 'button', 'class': 'ui-toast__close', 'aria-label': 'Dismiss notification' }, '&times;');
        t.appendChild(m); t.appendChild(x); toastBox.appendChild(t);
        var timer, ms = opts.timeout === 0 ? 0 : (opts.timeout || (type === 'error' ? 8000 : 5000));
        function close() {
            clearTimeout(timer); if (!t.parentNode) return;
            t.classList.add('is-leaving');
            setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, reduced() ? 0 : 280);
        }
        function arm() { if (ms) timer = setTimeout(close, ms); }
        x.addEventListener('click', close);
        t.addEventListener('mouseenter', function () { clearTimeout(timer); });
        t.addEventListener('mouseleave', arm);
        arm();
        return { close: close, el: t };
    }
    function initToastSources() {
        $$('[data-toast]').forEach(function (n) {
            var type = n.getAttribute('data-toast') ||
                (/error|danger/.test(n.className) ? 'error' : /success/.test(n.className) ? 'success' : 'info');
            var msg = n.getAttribute('data-toast-text') || txt(n);
            if (msg) toast(msg, type);
        });
        var c = $('[data-celebrate]');
        if (c) setTimeout(function () { var r = c.getBoundingClientRect(); confetti({ x: r.left + r.width / 2, y: Math.max(r.top + r.height / 2, 80) }); }, 250);
    }

    /* ------------------------------------------------------------ confetti */
    var COLORS = PALETTE;
    function confetti(o) {
        if (reduced()) return;
        o = o || {};
        var W = window.innerWidth, H = window.innerHeight;
        var x = o.x != null ? o.x : W / 2, y = o.y != null ? o.y : H / 3, n = o.count || 90;
        var cv = el('canvas', { 'class': 'ui-confetti', 'aria-hidden': 'true' });
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        doc.body.appendChild(cv);
        var ctx = cv.getContext('2d'); if (!ctx) { cv.remove(); return; }
        ctx.scale(dpr, dpr);
        var parts = [];
        for (var i = 0; i < n; i++) {
            var a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.1, s = 5 + Math.random() * 8;
            parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .35,
                w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, c: COLORS[i % COLORS.length], round: Math.random() < .3 });
        }
        var start = performance.now(), life = 1700;
        (function frame(now) {
            var t = now - start; ctx.clearRect(0, 0, W, H);
            parts.forEach(function (p) {
                p.vy += .28; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
                ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t / life); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
                if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h / 2, 0, Math.PI * 2); ctx.fill(); }
                else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
                ctx.restore();
            });
            if (t < life) requestAnimationFrame(frame); else if (cv.parentNode) cv.parentNode.removeChild(cv);
        })(start);
    }
    function centerOf(n) { var r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    function initConfetti() {
        doc.addEventListener('click', function (e) {
            if (e.defaultPrevented || !e.target.closest) return;
            var t = e.target.closest('.row-action .approve, .ui-bcard__actions .approve, [data-confetti]:not(form)');
            if (!t) { var la = e.target.closest('.row-action a, .ui-bcard__actions a'); t = la && la.querySelector('.approve'); } // keyboard: the link is focused, not its button
            if (t && !(t.form && t.type === 'submit')) confetti(centerOf(t)); // form submits celebrate in the submit handler
        });
    }

    /* ------------------------------------------------------------ ripple */
    function initRipple() {
        doc.addEventListener('pointerdown', function (e) {
            if (reduced() || !e.target.closest) return;
            var b = e.target.closest('button, .ui-btn, .ui-tab, .portal-nav-item');
            if (!b || b.disabled || b.classList.contains('ui-pw__toggle')) return;
            if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
            var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
            var host = el('span', { 'aria-hidden': 'true' });
            host.style.cssText = 'position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none';
            var s = el('span', { 'class': 'ui-ripple' });
            s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
            host.appendChild(s); b.appendChild(host);
            setTimeout(function () { if (host.parentNode) host.parentNode.removeChild(host); }, 650);
        });
    }

    /* ------------------------------------------------------------ status pills */
    var TONES = {
        success: ['available', 'in stock', 'approved', 'acquired', 'yes', 'paid', 'completed', 'fulfilled'],
        info: ['issued', 'borrowed', 'active', 'on loan', 'checked out'],
        warning: ['pending', 'reserved', 'damaged', 'processing', 'due soon', 'partial'],
        danger: ['overdue', 'rejected', 'lost', 'out of stock', 'unpaid', 'expired', 'missing'],
        neutral: ['returned', 'no', 'closed', 'inactive', 'n/a', 'withdrawn'],
        primary: ['student', 'faculty', 'admin']
    };
    var TONE_OF = {};
    Object.keys(TONES).forEach(function (k) { TONES[k].forEach(function (w) { TONE_OF[w] = k; }); });
    function pill(cell, tone) {
        if (!cell || cell.querySelector('.ui-pill') || cell.classList.contains('row-action')) return false;
        if (cell.children.length) return false; // only plain-text cells
        var t = txt(cell).toLowerCase();
        tone = tone || TONE_OF[t];
        if (!tone) return false;
        var s = el('span', { 'class': 'ui-pill ui-pill--' + tone + (t === 'overdue' || t === 'pending' ? ' ui-pill--pulse' : '') });
        while (cell.firstChild) s.appendChild(cell.firstChild); // text moved, not altered
        cell.appendChild(s);
        return true;
    }
    function initPills(ctx) {
        $$('.row > div', ctx).forEach(function (c) { pill(c); });
        $$('[data-pill]', ctx).forEach(function (c) { pill(c, c.getAttribute('data-pill') || null); });
    }

    /* ------------------------------------------------------------ count-up */
    function countUp(n) {
        if (!n || n.__uiCounted) return; n.__uiCounted = true;
        var raw = n.getAttribute('data-countup') || txt(n), m = raw.match(/-?[\d,]*\.?\d+/);
        if (!m) return;
        var final = txt(n), pre = final.slice(0, final.indexOf(m[0])), post = final.slice(final.indexOf(m[0]) + m[0].length);
        if (final.indexOf(m[0]) < 0) { pre = ''; post = ''; final = raw; }
        var target = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length, comma = m[0].indexOf(',') > -1;
        if (!isFinite(target) || reduced() || n.children.length) return;
        n.setAttribute('aria-label', final);
        var t0 = null, dur = Math.min(1400, 600 + Math.abs(target) * 6);
        function fmt(v) { var s = v.toFixed(dec); return comma ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; }
        function step(ts) {
            if (!t0) t0 = ts;
            var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            n.textContent = pre + fmt(target * e) + post;
            if (k < 1) requestAnimationFrame(step); else { n.textContent = final; n.removeAttribute('aria-label'); }
        }
        requestAnimationFrame(step);
    }
    function initCountUp(ctx) {
        var nodes = $$('[data-countup], .ui-stat__value, .summary-card .val', ctx);
        if (!nodes.length) return;
        if (!('IntersectionObserver' in window)) { nodes.forEach(countUp); return; }
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); countUp(en.target); } });
        }, { threshold: .3 });
        nodes.forEach(function (n) { io.observe(n); });
    }

    /* ------------------------------------------------------------ data grid */
    function parseCell(s) {
        s = (s || '').trim();
        if (!s || s === '-' || s === '—') return { t: 'empty' };
        var num = s.replace(/[₹$,%#\s]/g, '');
        if (/^-?\d+(\.\d+)?$/.test(num)) return { t: 'num', v: parseFloat(num) };
        if (/^\d{4}-\d{2}-\d{2}/.test(s) || /^\d{1,2}[\/ -][A-Za-z]{3}[\/ -]\d{4}/.test(s)) { var d = Date.parse(s); if (!isNaN(d)) return { t: 'date', v: d }; }
        return { t: 'str', v: s };
    }
    function slug(s) { return (s || 'table').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'table'; }
    function gridTitle(g) {
        if (g.getAttribute('data-grid-name')) return g.getAttribute('data-grid-name');
        var w = g.closest('.ui-grid') || g, p = w.previousElementSibling;
        while (p && !txt(p)) p = p.previousElementSibling;
        if (p && !p.querySelector('#data, form') && txt(p).length < 80) return txt(p);
        var h = $('#main-content h1, #main-content h2, .ui-page-head__title'); return h ? txt(h) : doc.title;
    }
    function enhanceGrid(g) {
        if (g.__uiGrid) return; g.__uiGrid = true;
        var kids = Array.prototype.slice.call(g.children);
        var head = kids.filter(function (k) { return k.id === 'col-names' || k.classList.contains('ui-grid-head'); })[0];
        var rows = kids.filter(function (k) { return k.classList.contains('row'); });
        var others = kids.filter(function (k) { return k !== head && rows.indexOf(k) < 0; });
        if (!head) return;
        var heads = Array.prototype.slice.call(head.children);
        var names = heads.map(txt);
        var isAction = heads.map(function (h, i) {
            return /^actions?$/i.test(names[i]) || (rows.length > 0 && rows.every(function (r) { var c = r.children[i]; return c && c.classList.contains('row-action'); }));
        });

        g.setAttribute('role', 'table');
        head.setAttribute('role', 'row');
        rows.forEach(function (r, ri) {
            r.setAttribute('role', 'row'); r.__uiIndex = ri;
            Array.prototype.forEach.call(r.children, function (c, i) {
                c.setAttribute('role', 'cell');
                if (names[i] && !c.hasAttribute('data-label')) c.setAttribute('data-label', names[i]);
            });
            if (ri < 24 && !reduced()) {
                r.style.setProperty('--i', ri); r.classList.add('ui-rise');
                r.addEventListener('animationend', function f() { r.classList.remove('ui-rise'); r.removeEventListener('animationend', f); });
            }
        });
        g.classList.add('ui-grid-ready');
        initPills(g);

        /* empty states */
        others.forEach(function (o) { if (txt(o)) { o.classList.add('ui-empty'); o.insertAdjacentHTML('afterbegin', EMPTY_ART); } });
        if (!rows.length && !others.length) {
            var em = el('div', { 'class': 'ui-empty' }, EMPTY_ART + '<div class="ui-empty__title">Nothing here yet</div><div class="ui-empty__text">When records are added they will show up right here.</div>');
            g.appendChild(em);
        }
        var noMatch = el('div', { 'class': 'ui-empty', hidden: '' }, EMPTY_ART + '<div class="ui-empty__title">No matches</div><div class="ui-empty__text"></div>');
        var clearBtn = el('button', { type: 'button', 'class': 'ui-btn ui-btn--ghost ui-btn--sm' }, 'Clear search');
        noMatch.appendChild(clearBtn);
        g.appendChild(noMatch);
        if (!rows.length || g.getAttribute('data-grid-toolbar') === 'off') return;

        /* toolbar */
        var wrap = el('div', { 'class': 'ui-grid' });
        g.parentNode.insertBefore(wrap, g);
        var bar = el('div', { 'class': 'ui-grid-toolbar' });
        var sId = nextId('ui-gs');
        var search = el('div', { 'class': 'ui-grid-search' }, icon('search'));
        var input = el('input', { type: 'search', id: sId, autocomplete: 'off', 'data-ui-grid-search': '', placeholder: 'Search ' + rows.length + ' record' + (rows.length === 1 ? '' : 's') + '…  ( / )', 'aria-label': 'Search this table' });
        search.appendChild(input);
        var count = el('span', { 'class': 'ui-grid-count', 'aria-live': 'polite' });
        var csv = el('button', { type: 'button', 'class': 'ui-btn ui-btn--ghost ui-btn--sm', title: 'Download visible rows as CSV' }, icon('download') + '<span class="ui-hide-sm">Export CSV</span>');
        csv.setAttribute('aria-label', 'Export visible rows as CSV');
        bar.appendChild(search); bar.appendChild(count); bar.appendChild(csv);
        wrap.appendChild(bar); wrap.appendChild(g);

        var rowText = rows.map(function (r) {
            return Array.prototype.filter.call(r.children, function (c) { return !c.classList.contains('row-action'); }).map(txt).join(' ').toLowerCase();
        });
        function visibleRows() { return rows.filter(function (r) { return !r.classList.contains('is-hidden'); }); }
        function updateCount() {
            var v = visibleRows().length;
            count.innerHTML = v === rows.length ? '<b>' + rows.length + '</b> record' + (rows.length === 1 ? '' : 's') : 'Showing <b>' + v + '</b> of ' + rows.length;
        }
        function clearMarks() {
            $$('mark.ui-mark', g).forEach(function (m) { var p = m.parentNode; p.replaceChild(doc.createTextNode(m.textContent), m); p.normalize(); });
        }
        function mark(cell, term) {
            var w = doc.createTreeWalker(cell, NodeFilter.SHOW_TEXT, null), nodes = [], n;
            while ((n = w.nextNode())) if (!(n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('ui-mark'))) nodes.push(n);
            nodes.forEach(function (node) {
                var i = node.nodeValue.toLowerCase().indexOf(term);
                if (i < 0) return;
                var hit = node.splitText(i); hit.splitText(term.length);
                var mk = el('mark', { 'class': 'ui-mark' }); hit.parentNode.replaceChild(mk, hit); mk.appendChild(hit);
            });
        }
        var tmr;
        function run() {
            var q = input.value.trim().toLowerCase(), terms = q.split(/\s+/).filter(Boolean);
            clearMarks();
            rows.forEach(function (r, i) {
                var ok = terms.every(function (t) { return rowText[i].indexOf(t) > -1; });
                r.classList.toggle('is-hidden', !ok);
                if (ok && terms.length) Array.prototype.forEach.call(r.children, function (c) {
                    if (!c.classList.contains('row-action')) terms.forEach(function (t) { mark(c, t); });
                });
            });
            var v = visibleRows().length;
            noMatch.hidden = v > 0;
            if (!v) noMatch.querySelector('.ui-empty__text').textContent = 'Nothing matches “' + input.value.trim() + '”. Try a different word.';
            updateCount();
            changed();
        }
        var listeners = [];
        function changed() { listeners.forEach(function (fn) { safe('grid listener', fn); }); }
        input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(run, 90); });
        input.addEventListener('keydown', function (e) { if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; run(); } });
        clearBtn.addEventListener('click', function () { input.value = ''; run(); input.focus(); });

        /* sorting */
        var sort = { col: -1, dir: 0 };
        heads.forEach(function (h, i) {
            h.setAttribute('role', 'columnheader');
            if (isAction[i]) return;
            h.classList.add('is-sortable'); h.tabIndex = 0;
            h.setAttribute('aria-sort', 'none');
            h.setAttribute('title', 'Sort by ' + names[i]);
            h.insertAdjacentHTML('beforeend', icon('up', 'ui-sort'));
            function go() {
                sort.dir = sort.col === i ? (sort.dir === 1 ? -1 : sort.dir === -1 ? 0 : 1) : 1;
                sort.col = i;
                heads.forEach(function (o) { if (o.hasAttribute('aria-sort')) o.setAttribute('aria-sort', 'none'); });
                if (sort.dir) h.setAttribute('aria-sort', sort.dir === 1 ? 'ascending' : 'descending');
                var vals = rows.map(function (r) { return parseCell(txt(r.children[i])); });
                var kinds = {}; vals.forEach(function (v) { if (v.t !== 'empty') kinds[v.t] = 1; });
                var mixed = Object.keys(kinds).length > 1;
                var order = rows.map(function (r, k) { return k; });
                if (sort.dir) order.sort(function (a, b) {
                    var x = vals[a], y = vals[b];
                    if (x.t === 'empty' || y.t === 'empty') return x.t === y.t ? rows[a].__uiIndex - rows[b].__uiIndex : x.t === 'empty' ? 1 : -1;
                    var c = !mixed && x.t !== 'str' ? x.v - y.v : String(x.v).localeCompare(String(y.v), undefined, { numeric: true, sensitivity: 'base' });
                    return (c || rows[a].__uiIndex - rows[b].__uiIndex) * sort.dir;
                }); else order.sort(function (a, b) { return rows[a].__uiIndex - rows[b].__uiIndex; });
                order.forEach(function (k) { g.insertBefore(rows[k], noMatch); });
                changed();
                announce(sort.dir ? 'Sorted by ' + names[i] + (sort.dir === 1 ? ', ascending' : ', descending') : 'Original order restored');
            }
            h.addEventListener('click', go);
            h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        });

        /* CSV export (client-side only) */
        csv.addEventListener('click', function () {
            var cols = names.map(function (n, i) { return i; }).filter(function (i) { return !isAction[i]; });
            function q(s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
            var lines = [cols.map(function (i) { return q(names[i]); }).join(',')];
            Array.prototype.forEach.call(g.children, function (r) {
                if (rows.indexOf(r) > -1 && !r.classList.contains('is-hidden')) lines.push(cols.map(function (i) { return q(txt(r.children[i])); }).join(','));
            });
            var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
            var a = el('a', { href: URL.createObjectURL(blob), download: slug(gridTitle(g)) + '-' + new Date().toISOString().slice(0, 10) + '.csv' });
            doc.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
            toast('Exported ' + (lines.length - 1) + ' row' + (lines.length === 2 ? '' : 's') + ' to CSV', 'success', { timeout: 3000 });
        });
        updateCount();
        safe('board', function () { initBoard(g, wrap, bar, rows, names, isAction, listeners); });
    }

    /* ------------------------------------------------------------ board view (read-only kanban)
       Built from the grid's rows when the grid has a status-like column. The table stays the source
       of truth: search, sort and CSV still act on the rows, and the board is redrawn from them.
       Cards carry clones of the row's own action links (same href, same onclick confirm), so the
       board never invents a URL. No drag-and-drop: moving a card would imply a server change.
       Options on the grid: data-board="off" | "loan" | "<column name>", data-board-order="A|B|C",
       data-board-title="<column>", data-board-fields="<col>|<col>". A row may set data-board-key. */
    var COL_OF_TONE = { success: 'done', danger: 'danger', warning: 'sunny', info: 'ocean', neutral: 'mute', primary: 'grape' };
    function boardConfig(g, names) {
        var a = (g.getAttribute('data-board') || '').trim().toLowerCase();
        if (a === 'off') return null;
        var low = names.map(function (n) { return n.toLowerCase(); });
        function find(re) { for (var i = 0; i < low.length; i++) if (re.test(low[i])) return i; return -1; }
        var due = find(/\bdue\b/), ret = find(/return/);
        if (a === 'loan' || (!a && due > -1 && ret > -1)) return due > -1 && ret > -1 ? { loan: true, due: due, ret: ret } : null;
        var col = a ? low.indexOf(a) : find(/^status$/);
        return col > -1 ? { col: col } : null;
    }
    function todayISO() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
    function initBoard(g, wrap, bar, rows, names, isAction, listeners) {
        var cfg = boardConfig(g, names);
        if (!cfg) return;
        var low = names.map(function (n) { return n.toLowerCase(); });
        function colIdx(name) { return name ? low.indexOf(name.trim().toLowerCase()) : -1; }
        function cellTxt(r, i) { var t = i > -1 && r.children[i] ? txt(r.children[i]) : ''; return t === '-' || t === '—' ? '' : t; }
        var keyCol = cfg.loan ? -1 : cfg.col, today = todayISO();
        function keyOf(r) {
            if (r.getAttribute('data-board-key')) return r.getAttribute('data-board-key');
            if (cfg.loan) {
                if (cellTxt(r, cfg.ret)) return 'Returned';
                var due = cellTxt(r, cfg.due);
                return /^\d{4}-\d{2}-\d{2}/.test(due) && due.slice(0, 10) < today ? 'Overdue' : 'On loan';
            }
            return cellTxt(r, keyCol) || 'No status';
        }
        var order = (g.getAttribute('data-board-order') || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean);
        if (!order.length) order = cfg.loan ? ['On loan', 'Overdue', 'Returned'] : (g.getAttribute('data-chips') || '').split(/\s+/).filter(Boolean);
        var titleIdx = colIdx(g.getAttribute('data-board-title'));
        if (titleIdx < 0) for (var i = 0; i < low.length; i++) if (!isAction[i] && i !== keyCol && /title|name/.test(low[i]) && !/user ?name/.test(low[i])) { titleIdx = i; break; }
        var titleLabel = titleIdx < 0; /* no title-like column: prefix the value with its header ("Borrow ID 3") */
        if (titleIdx < 0) titleIdx = isAction[0] ? 1 : 0;
        var fieldIdx = (g.getAttribute('data-board-fields') || '').split('|').map(colIdx).filter(function (i) { return i > -1; });
        if (!fieldIdx.length) fieldIdx = names.map(function (n, i) { return i; }).filter(function (i) { return !isAction[i] && i !== titleIdx && i !== keyCol; });
        var userIdx = -1; for (var u = 0; u < low.length; u++) if (/user ?name/.test(low[u])) { userIdx = u; break; }

        /* Table | Board toggle */
        var storeKey = 'sau-view:' + location.pathname + ':' + slug(gridTitle(g));
        var tg = el('div', { 'class': 'ui-view-toggle', role: 'group', 'aria-label': 'View as' });
        var bT = el('button', { type: 'button', 'class': 'ui-view-toggle__btn', 'aria-pressed': 'true', 'aria-label': 'Table view', title: 'Table view' }, icon('table') + '<span class="ui-hide-sm">Table</span>');
        var bB = el('button', { type: 'button', 'class': 'ui-view-toggle__btn', 'aria-pressed': 'false', 'aria-label': 'Board view', title: 'Board view' }, icon('board') + '<span class="ui-hide-sm">Board</span>');
        tg.appendChild(bT); tg.appendChild(bB);
        bar.insertBefore(tg, bar.querySelector('.ui-grid-count'));
        var board = el('div', { 'class': 'ui-board', role: 'region', 'aria-label': gridTitle(g) + ', board view', hidden: '' });
        wrap.appendChild(board);
        var isBoard = false;

        function render(animate) {
            board.classList.toggle('is-static', !animate);
            board.innerHTML = '';
            var groups = {}, keys = order.slice();
            Array.prototype.forEach.call(g.children, function (r) {
                if (rows.indexOf(r) < 0 || r.classList.contains('is-hidden')) return;
                var k = keyOf(r);
                if (keys.indexOf(k) < 0) keys.push(k);
                (groups[k] = groups[k] || []).push(r);
            });
            keys.forEach(function (k, ci) {
                var list = groups[k] || [], tone = TONE_OF[k.toLowerCase()];
                var colName = COL_OF_TONE[tone] || PALETTE_NAMES[colorIndex(k)];
                var hid = nextId('ui-col');
                var sec = el('section', { 'class': 'ui-col ui-col--' + colName, 'aria-labelledby': hid });
                sec.style.setProperty('--i', ci);
                var head = el('header', { 'class': 'ui-col__head' }, '<span class="ui-col__dot" aria-hidden="true"></span>');
                var h = el('h3', { 'class': 'ui-col__title', id: hid }); h.textContent = k;
                var n = el('span', { 'class': 'ui-col__count' }); n.textContent = list.length;
                n.setAttribute('aria-label', list.length + ' item' + (list.length === 1 ? '' : 's'));
                head.appendChild(h); head.appendChild(n); sec.appendChild(head);
                var ol = el('ol', { 'class': 'ui-col__list' });
                if (!list.length) { var e = el('li', { 'class': 'ui-col__empty' }); e.textContent = 'Nothing here'; ol.appendChild(e); }
                list.forEach(function (r, ri) { ol.appendChild(card(r, ri)); });
                sec.appendChild(ol); board.appendChild(sec);
            });
            initLinkButtons(board);
        }
        function card(r, ri) {
            var li = el('li'), c = el('article', { 'class': 'ui-bcard' });
            c.__uiRow = r; c.style.setProperty('--i', Math.min(ri, 12));
            var title = cellTxt(r, titleIdx) || 'Untitled';
            if (titleLabel && title.length < 12) title = names[titleIdx] + ' ' + title;
            c.setAttribute('aria-label', title);
            var top = el('div', { 'class': 'ui-bcard__top' }), t = el('div', { 'class': 'ui-bcard__title' });
            t.textContent = title; top.appendChild(t);
            var who = cellTxt(r, userIdx);
            if (who) top.appendChild(avatar(who, 'ui-avatar--sm'));
            c.appendChild(top);
            var dl = el('dl', { 'class': 'ui-bcard__fields' }), shown = 0;
            fieldIdx.forEach(function (i) {
                var v = cellTxt(r, i); if (!v || shown >= 4 || i === userIdx) return; shown++;
                var dt = el('dt'), dd = el('dd'); dt.textContent = names[i]; dd.textContent = v;
                dl.appendChild(dt); dl.appendChild(dd);
            });
            if (shown) c.appendChild(dl);
            var act = r.querySelector('.row-action');
            if (act && act.children.length) {
                var box = el('div', { 'class': 'ui-bcard__actions' });
                Array.prototype.forEach.call(act.children, function (a) { box.appendChild(a.cloneNode(true)); });
                c.appendChild(box);
            }
            li.appendChild(c);
            return li;
        }
        function setView(v, persist) {
            isBoard = v === 'board';
            wrap.classList.toggle('is-board', isBoard);
            board.hidden = !isBoard;
            bT.setAttribute('aria-pressed', String(!isBoard)); bB.setAttribute('aria-pressed', String(isBoard));
            if (isBoard) render(persist !== false);
            if (persist !== false) { try { localStorage.setItem(storeKey, v); } catch (e) {} announce(isBoard ? 'Board view' : 'Table view'); }
        }
        bT.addEventListener('click', function () { setView('table'); });
        bB.addEventListener('click', function () { setView('board'); });
        listeners.push(function () { if (isBoard) render(false); });
        var saved = null; try { saved = localStorage.getItem(storeKey); } catch (e) {}
        if (saved === 'board') {
            setView('board', false);
            /* redraw once page scripts have run (they may set data-board-key or reorder rows) */
            afterPageScripts(function () { if (isBoard) render(false); });
        }
    }
    function afterPageScripts(fn) {
        var done = false;
        function go() { if (!done) { done = true; setTimeout(fn, 0); } }
        if (doc.readyState === 'complete') go();
        else { doc.addEventListener('DOMContentLoaded', go); window.addEventListener('load', go); }
    }

    /* ------------------------------------------------------------ living floor: particle sprinkle
       [data-particles] on a positioned block (e.g. .ui-hero): the floor's dots under the pointer are
       pushed aside, swirl and flush into the identity colours, then fade home. On first view the dots
       start scattered and settle. 2D canvas; the loop stops when nothing moves, pauses while the
       block is off screen or the tab is hidden, and never starts under reduced motion. */
    function initParticles(ctx) {
        if (reduced()) return;
        $$('[data-particles]', ctx).forEach(function (host) {
            if (host.__uiP) return; host.__uiP = true;
            safe('particles', function () { particleField(host); });
        });
    }
    function particleField(host) {
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        var cv = el('canvas', { 'class': 'ui-particles', 'aria-hidden': 'true' });
        host.insertBefore(cv, host.firstChild);
        var c = cv.getContext('2d'); if (!c) { cv.remove(); return; }
        var W = 0, H = 0, dpr = 1, dots = [], trail = [], t0 = 0, raf = 0, onScreen = true;
        function build() {
            var r = host.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            /* line the dots up with the page floor: dot centres sit at 11 + 22k page px */
            var ox = ((11 - (r.left + window.pageXOffset)) % 22 + 22) % 22, oy = ((11 - (r.top + window.pageYOffset)) % 22 + 22) % 22;
            dots = [];
            for (var y = oy; y < H && dots.length < 5000; y += 22) for (var x = ox; x < W; x += 22) {
                var s = Math.random();
                dots.push({ x: x, y: y, s: s, c: PALETTE[(Math.random() * PALETTE.length) | 0], fx: (Math.random() - .5) * 120, fy: (Math.random() - .5) * 120 });
            }
        }
        function frame(now) {
            raf = 0;
            if (!onScreen || doc.hidden) return;
            if (!t0) t0 = now;
            var intro = Math.max(0, 1 - (now - t0) / 1400), ie = intro * intro;
            c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
            trail.forEach(function (t) { t.z *= .93; });
            trail = trail.filter(function (t) { return t.z > .02; });
            for (var i = 0; i < dots.length; i++) {
                var d = dots[i], px = 0, py = 0, e = 0;
                for (var k = 0; k < trail.length; k++) {
                    var t = trail[k], dx = d.x - t.x, dy = d.y - t.y, r2 = dx * dx + dy * dy;
                    if (r2 > 25600) continue;
                    var f = t.z * Math.exp(-r2 / 6400), inv = 1 / Math.sqrt(r2 + 1), nx = dx * inv, ny = dy * inv, sw = (d.s - .5) * 36;
                    px += (nx * 34 - ny * sw) * f; py += (ny * 34 + nx * sw) * f; e += f;
                }
                e = Math.min(1, Math.max(e, ie * .9));
                if (e < .03) continue;
                c.globalAlpha = e * .85; c.fillStyle = d.c;
                c.beginPath(); c.arc(d.x + px + d.fx * ie, d.y + py + d.fy * ie, 1.2 + 1.6 * e * d.s, 0, 6.2832); c.fill();
            }
            if (ie > .001 || trail.length) raf = requestAnimationFrame(frame);
            else c.clearRect(0, 0, W, H);
        }
        function kick() { if (!raf && onScreen && !doc.hidden) raf = requestAnimationFrame(frame); }
        host.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            var r = cv.getBoundingClientRect();
            trail.push({ x: e.clientX - r.left, y: e.clientY - r.top, z: 1 });
            if (trail.length > 10) trail.shift();
            kick();
        });
        build();
        var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
        if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; kick(); }).observe(host);
        doc.addEventListener('visibilitychange', kick);
        kick();
    }

    /* ------------------------------------------------------------ jelly scroll
       Stat tiles (.ui-stats > *) and children of [data-jelly] lag a page scroll a little and wobble back.
       Writes one CSS variable (--jelly) on the container; desktop pointers only, off under reduced motion. */
    function initJelly() {
        if (reduced() || mq('(pointer: coarse)')) return;
        var hosts = $$('.ui-stats, [data-jelly]');
        if (!hosts.length) return;
        hosts.forEach(function (h) { Array.prototype.forEach.call(h.children, function (c, i) { c.style.setProperty('--lag', (.55 + (i % 6) * .12).toFixed(2)); }); });
        var last = window.pageYOffset, j = 0, raf = 0;
        function tick() {
            raf = 0; j *= .86; if (Math.abs(j) < .05) j = 0;
            hosts.forEach(function (h) { h.style.setProperty('--jelly', j.toFixed(2)); });
            if (j) raf = requestAnimationFrame(tick);
        }
        window.addEventListener('scroll', function () {
            var y = window.pageYOffset; j = Math.max(-16, Math.min(16, j + (y - last) * .25)); last = y;
            if (!raf) raf = requestAnimationFrame(tick);
        }, { passive: true });
    }
    function initGrids(ctx) {
        var seen = [];
        $$('#data, [data-grid]', ctx).forEach(function (g) { if (seen.indexOf(g) < 0) { seen.push(g); safe('grid', function () { enhanceGrid(g); }); } });
    }

    /* ------------------------------------------------------------ forms */
    function initPasswordToggles(ctx) {
        $$('input[type="password"]', ctx).forEach(function (inp) {
            if (inp.__uiPw) return; inp.__uiPw = true;
            var wrap = el('span', { 'class': 'ui-pw' });
            inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
            var b = el('button', { type: 'button', 'class': 'ui-pw__toggle', 'aria-label': 'Show password', 'aria-pressed': 'false', title: 'Show password' }, icon('eye'));
            if (inp.id) b.setAttribute('aria-controls', inp.id);
            wrap.appendChild(b);
            b.addEventListener('click', function () {
                var show = inp.type === 'password';
                inp.type = show ? 'text' : 'password';
                b.innerHTML = icon(show ? 'eyeOff' : 'eye');
                b.setAttribute('aria-pressed', String(show));
                b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
                b.title = show ? 'Hide password' : 'Show password';
                inp.focus();
            });
        });
    }
    function validate(f) {
        if (!f.willValidate || !f.__uiTouched) return;
        var ok = f.validity.valid, field = f.closest('.field');
        var hid = (f.id || f.name || nextId('f')) + '-ui-hint', hint = doc.getElementById(hid);
        f.classList.toggle('is-invalid', !ok);
        if (field) { field.classList.toggle('is-invalid', !ok); field.classList.toggle('is-valid', ok && !!f.value); }
        if (!ok) {
            f.setAttribute('aria-invalid', 'true');
            if (!hint) {
                hint = el('small', { 'class': 'ui-hint', id: hid });
                var after = f.closest('.ui-pw') || f;
                after.parentNode.insertBefore(hint, after.nextSibling);
                f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + hid).trim());
            }
            hint.textContent = f.validationMessage || 'Please check this value.';
        } else {
            f.removeAttribute('aria-invalid');
            if (hint) hint.remove();
        }
    }
    function initForms() {
        initPasswordToggles();
        /* password fields go back to type=password before the form leaves the page */
        doc.addEventListener('submit', function (e) {
            $$('.ui-pw input', e.target).forEach(function (i) { i.type = 'password'; });
        }, true);
        function isField(t) { return t && t.form && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'hidden' && !t.hasAttribute('data-ui-grid-search'); }
        doc.addEventListener('focusout', function (e) { if (isField(e.target) && (e.target.value || e.target.required)) { e.target.__uiTouched = true; validate(e.target); } });
        doc.addEventListener('input', function (e) { if (isField(e.target)) validate(e.target); });
        doc.addEventListener('change', function (e) { if (isField(e.target)) { e.target.__uiTouched = true; validate(e.target); } });
        doc.addEventListener('invalid', function (e) { if (isField(e.target)) { e.target.__uiTouched = true; validate(e.target); } }, true);

        /* submit: loading state + double-submit guard. Never disables buttons (named buttons must still post). */
        doc.addEventListener('submit', function (e) {
            var form = e.target;
            if (e.defaultPrevented || !form || form.tagName !== 'FORM') return;
            if (form.__uiSubmitting) { e.preventDefault(); return; }
            form.__uiSubmitting = true;
            var btn = e.submitter || $('button[type="submit"], button:not([type]), input[type="submit"]', form);
            if (btn && btn.tagName === 'BUTTON') { btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true'); }
            if (form.hasAttribute('data-confetti') || /\/portal\/request\/?$/.test(form.getAttribute('action') || '') ||
                (btn && btn.classList && btn.classList.contains('approve'))) confetti(btn ? centerOf(btn) : null);
            setTimeout(function () { reset(form); }, 10000); // safety: if navigation never happens
            setTimeout(function () { if (e.defaultPrevented) reset(form); }, 0); // a later listener cancelled this submit
        });
        function reset(form) {
            form.__uiSubmitting = false;
            $$('.is-loading', form).forEach(function (b) { b.classList.remove('is-loading'); b.removeAttribute('aria-busy'); });
        }
        window.addEventListener('pageshow', function (e) { if (e.persisted) $$('form').forEach(reset); });
    }

    /* <a href><button></a> pairs (legacy markup): keep one tab stop, the link, which is what navigates */
    function initLinkButtons(ctx) {
        $$('a[href] > button', ctx).forEach(function (b) { if (!b.name && !b.hasAttribute('tabindex')) b.tabIndex = -1; });
    }

    /* ------------------------------------------------------------ sidebar & header */
    function initSidebar() {
        var side = $('#sidebar');
        if (!side) return;
        var path = location.pathname.replace(/\/+$/, '') || '/', best = null, bestLen = -1;
        $$('a[href]', side).forEach(function (a) {
            var p = (a.pathname || '').replace(/\/+$/, '') || '/';
            if ((path === p || path.indexOf(p + '/') === 0) && p.length > bestLen) { best = a; bestLen = p.length; }
        });
        if (best) {
            best.classList.add('is-active'); best.setAttribute('aria-current', 'page');
            if (best.scrollIntoView && side.scrollHeight > side.clientHeight) best.scrollIntoView({ block: 'nearest' });
        }
        var slot = $('[data-ui-slot="menu"]');
        if (!slot) return;
        var btn = el('button', { type: 'button', 'class': 'ui-btn ui-btn--icon ui-menu-btn', 'aria-label': 'Open navigation', 'aria-controls': 'sidebar', 'aria-expanded': 'false' }, icon('menu'));
        slot.appendChild(btn);
        var scrim = el('div', { 'class': 'ui-scrim', 'aria-hidden': 'true' });
        doc.body.appendChild(scrim);
        function set(open) {
            root.classList.toggle('ui-nav-open', open);
            btn.setAttribute('aria-expanded', String(open));
            btn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
            btn.innerHTML = icon(open ? 'x' : 'menu');
            if (open) { var f = $('a.is-active', side) || $('a', side); if (f) f.focus(); }
        }
        btn.addEventListener('click', function () { set(!root.classList.contains('ui-nav-open')); });
        scrim.addEventListener('click', function () { set(false); });
        side.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('ui-nav-open')) { set(false); btn.focus(); } });
        window.addEventListener('resize', function () { if (window.innerWidth > 900 && root.classList.contains('ui-nav-open')) set(false); });
    }
    function initGreeting() {
        var h = new Date().getHours();
        var g = h < 5 ? 'Burning the midnight oil' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Working late';
        $$('[data-greeting]').forEach(function (n) { n.textContent = g; });
    }

    /* ------------------------------------------------------------ coloured avatars
       [data-initials="name"] (text replaced by the initial) or [data-avatar="name"] (text kept if any):
       colour comes from a hash of the name, so a person keeps one colour everywhere. */
    function initialsOf(v) {
        var w = String(v || '').trim().split(/[\s._-]+/).filter(Boolean);
        return w.length ? (w[0].charAt(0) + (w.length > 1 ? w[1].charAt(0) : '')).toUpperCase() : '?';
    }
    function paintAvatar(n, name) {
        var k = PALETTE_NAMES[colorIndex(String(name).trim().toLowerCase())];
        n.style.setProperty('--av', 'var(--' + k + ')');
        n.style.setProperty('--av-ink', 'var(--' + k + '-ink)');
    }
    function avatar(name, cls) {
        var s = el('span', { 'class': 'ui-avatar' + (cls ? ' ' + cls : ''), role: 'img', 'aria-label': name, title: name });
        s.textContent = initialsOf(name); paintAvatar(s, name); return s;
    }
    function initAvatars(ctx) {
        $$('[data-initials], [data-avatar]', ctx).forEach(function (n) {
            var v = (n.getAttribute('data-initials') || n.getAttribute('data-avatar') || '').trim();
            if (!v) return;
            paintAvatar(n, v);
            if (!n.__uiAv && (n.hasAttribute('data-initials') || !txt(n))) n.textContent = initialsOf(v);
            n.__uiAv = true;
        });
    }

    /* ------------------------------------------------------------ command palette & help */
    function paletteItems() {
        var items = [];
        $$('#sidebar a[href]').forEach(function (a) {
            var svg = a.querySelector('svg'), sec = a.querySelector('.section');
            var col = sec ? getComputedStyle(sec).getPropertyValue('--dot').trim() : '';
            items.push({ label: txt(a), href: a.href, iconHtml: '<span class="ui-palette__tile"' + (col ? ' style="background:' + col.replace(/"/g, '') + '"' : '') + '>' + (svg ? svg.outerHTML : icon('page')) + '</span>', hint: 'Page' });
        });
        if ($('body[data-layout="admin"]') || $('#sidebar')) {
            [['Add a new book', '/admin/viewbooks/new'], ['Add a faculty member', '/admin/viewfac/new'], ['Issue a book copy', '/admin/borrowedbooks/new']]
                .forEach(function (x) { items.push({ label: x[0], href: x[1], iconHtml: '<span class="ui-palette__tile">' + icon('plus') + '</span>', hint: 'Create' }); });
        }
        items.push({ label: 'Toggle dark mode', run: toggleTheme, iconHtml: icon('moon'), hint: 'T' });
        items.push({ label: 'Keyboard shortcuts', run: function () { setTimeout(openHelp, 180); }, iconHtml: icon('keyboard'), hint: '?' });
        var lo = $('#session-actions a[href]');
        if (lo) items.push({ label: 'Log out', href: lo.href, iconHtml: icon('logout'), hint: 'Session' });
        return items;
    }
    function fuzzy(q, s) {
        q = q.toLowerCase(); s = s.toLowerCase();
        if (!q) return 1;
        var i = s.indexOf(q); if (i > -1) return 1000 - i * 2 - s.length * .1;
        var score = 0, pos = -1, streak = 0;
        for (var k = 0; k < q.length; k++) {
            var n = s.indexOf(q[k], pos + 1); if (n < 0) return -1;
            streak = n === pos + 1 ? streak + 1 : 0; score += 10 + streak * 5 - (n - pos); pos = n;
        }
        return score;
    }
    var paletteOpen = false;
    function openPalette() {
        if (paletteOpen || !$('#sidebar')) return;
        paletteOpen = true;
        var all = paletteItems(), shown = [], sel = 0, listId = nextId('ui-pl');
        var m = el('div', { 'class': 'ui-modal ui-palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Command palette' });
        m.innerHTML = '<div class="ui-palette__search">' + icon('search') + '</div><ul class="ui-palette__list" role="listbox" id="' + listId + '" aria-label="Results"></ul>' +
            '<div class="ui-palette__foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>';
        var input = el('input', { type: 'text', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': listId, 'aria-autocomplete': 'list', 'aria-label': 'Search pages and actions', placeholder: 'Jump to a page or action…', autocomplete: 'off', spellcheck: 'false' });
        $('.ui-palette__search', m).appendChild(input);
        var list = $('ul', m);
        function render() {
            var q = input.value.trim();
            shown = all.map(function (it) { return { it: it, s: fuzzy(q, it.label) }; }).filter(function (x) { return x.s >= 0; })
                .sort(function (a, b) { return q ? b.s - a.s : 0; }).map(function (x) { return x.it; });
            sel = Math.min(sel, Math.max(0, shown.length - 1));
            list.innerHTML = '';
            if (!shown.length) { list.innerHTML = '<li class="ui-palette__empty">No pages match. Try “books” or “report”.</li>'; input.removeAttribute('aria-activedescendant'); return; }
            shown.forEach(function (it, i) {
                var li = el('li', { 'class': 'ui-palette__item', role: 'option', id: listId + '-' + i, 'aria-selected': String(i === sel) }, it.iconHtml);
                var lab = el('span'); lab.textContent = it.label; li.appendChild(lab);
                var h = el('small'); h.textContent = it.hint || ''; li.appendChild(h);
                li.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
                li.addEventListener('click', function () { sel = i; go(); });
                list.appendChild(li);
            });
            mark();
        }
        function mark() {
            $$('.ui-palette__item', list).forEach(function (li, i) { li.setAttribute('aria-selected', String(i === sel)); if (i === sel && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' }); });
            input.setAttribute('aria-activedescendant', listId + '-' + sel);
        }
        function go() {
            var it = shown[sel]; if (!it) return;
            close(false);
            if (it.run) it.run(); else window.location.href = it.href;
        }
        var close = openOverlay(m, {
            focus: 'input', onClose: function () { paletteOpen = false; },
            onKey: function (e) {
                if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); mark(); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); mark(); }
                else if (e.key === 'Enter') { e.preventDefault(); go(); }
            }
        });
        input.addEventListener('input', function () { sel = 0; render(); });
        render();
    }
    var helpOpen = false;
    function openHelp() {
        if (helpOpen) return; helpOpen = true;
        var rows = [];
        if ($('#sidebar')) rows.push(['Open command palette', ['Ctrl', 'K']]);
        if ($('[data-ui-grid-search]')) rows.push(['Search the table', ['/']]);
        rows.push(['Toggle dark mode', ['T']], ['Back to top', ['Home']], ['Show this help', ['?']], ['Close dialogs', ['Esc']]);
        var m = el('div', { 'class': 'ui-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ui-help-t' });
        var html = '<div class="ui-modal__icon ui-modal__icon--primary">' + icon('keyboard') + '</div>' +
            '<h2 class="ui-modal__title" id="ui-help-t">Keyboard shortcuts</h2><dl class="ui-shortcuts">';
        rows.forEach(function (r) { html += '<dt>' + r[0] + '</dt><dd>' + r[1].map(function (k) { return '<kbd>' + k + '</kbd>'; }).join('') + '</dd>'; });
        m.innerHTML = html + '</dl><div class="ui-modal__actions"><button type="button" class="ui-btn ui-btn--primary">Got it</button></div>';
        var close = openOverlay(m, { center: true, focus: 'button', onClose: function () { helpOpen = false; } });
        $('button', m).addEventListener('click', function () { close(); });
    }
    function initPaletteHint() {
        var slot = $('[data-ui-slot="palette"]');
        if (!slot || !$('#sidebar')) return;
        var mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
        var b = el('button', { type: 'button', 'class': 'ui-palette__hint', 'aria-label': 'Open command palette', 'aria-keyshortcuts': mac ? 'Meta+K' : 'Control+K' },
            icon('search') + '<span>Jump to…</span><kbd>' + (mac ? '⌘' : 'Ctrl') + '</kbd><kbd>K</kbd>');
        b.addEventListener('click', openPalette);
        slot.appendChild(b);
        if (mac) $$('.ui-sidebar__foot kbd').forEach(function (k) { if (k.textContent === 'Ctrl') k.textContent = '⌘'; });
    }
    function initKeys() {
        doc.addEventListener('keydown', function (e) {
            if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
                if ($('#sidebar')) { e.preventDefault(); openPalette(); }
                return;
            }
            if (overlays || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
            if (e.key === '?') { e.preventDefault(); openHelp(); }
            else if (e.key === '/') { var s = $('[data-ui-grid-search]'); if (s) { e.preventDefault(); s.focus(); } else if ($('#sidebar')) { e.preventDefault(); openPalette(); } }
            else if (e.key === 't' || e.key === 'T') { toggleTheme(); }
        });
        /* arrow keys move between tabs */
        doc.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            var t = e.target.closest && e.target.closest('[data-tabs] > a, .ui-tabs > a, .portal-nav > a');
            if (!t) return;
            var sib = $$(':scope > a', t.parentNode), i = sib.indexOf(t);
            var n = sib[(i + (e.key === 'ArrowRight' ? 1 : -1) + sib.length) % sib.length];
            if (n) { e.preventDefault(); n.focus(); }
        });
    }

    /* ------------------------------------------------------------ scroll chrome */
    function initScroll() {
        var bar = el('div', { 'class': 'ui-progress', 'aria-hidden': 'true' });
        var top = el('button', { type: 'button', 'class': 'ui-top', 'aria-label': 'Back to top', title: 'Back to top' }, icon('arrowUp'));
        doc.body.appendChild(bar); doc.body.appendChild(top);
        var ticking = false;
        function upd() {
            ticking = false;
            var h = doc.documentElement.scrollHeight - window.innerHeight, y = window.scrollY || window.pageYOffset;
            bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
            top.classList.toggle('is-visible', y > 400);
        }
        window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
        window.addEventListener('resize', upd);
        top.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
            var main = $('#main-content'); if (main) main.focus({ preventScroll: true });
        });
        upd();
    }

    /* ------------------------------------------------------------ stagger */
    function initStagger(ctx) {
        $$('[data-stagger]', ctx).forEach(function (p) {
            Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 20)); });
        });
    }

    /* ------------------------------------------------------------ public API */
    function enhance(ctx) {
        ctx = ctx || doc;
        safe('stagger', function () { initStagger(ctx); });
        safe('grids', function () { initGrids(ctx); });
        safe('pills', function () { initPills(ctx); });
        safe('countup', function () { initCountUp(ctx); });
        safe('passwords', function () { initPasswordToggles(ctx); });
        safe('linkbuttons', function () { initLinkButtons(ctx); });
        safe('avatars', function () { initAvatars(ctx); });
        safe('particles', function () { initParticles(ctx); });
    }
    window.UI = {
        __ready: true,
        toast: toast,
        confirm: confirmDialog,
        confetti: confetti,
        setTheme: setTheme,
        toggleTheme: toggleTheme,
        getTheme: getTheme,
        openPalette: openPalette,
        openHelp: openHelp,
        countUp: countUp,
        pill: pill,
        icon: icon,
        announce: announce,
        enhance: enhance,
        /* Playground additions */
        avatar: avatar,                 /* UI.avatar(name, 'ui-avatar--sm') -> coloured initials <span> */
        avatarColor: function (name) { return PALETTE_NAMES[colorIndex(String(name || '').trim().toLowerCase())]; },
        palette: PALETTE.slice(),       /* identity colours: grape tangerine lagoon sunny bubble ocean */
        colorIndex: colorIndex
    };

    function boot() {
        root.classList.add('ui-js');
        safe('theme', initTheme);
        safe('greeting', initGreeting);
        safe('sidebar', initSidebar);
        safe('palette', initPaletteHint);
        safe('keys', initKeys);
        safe('confirm', initConfirm);
        safe('confetti', initConfetti);
        safe('ripple', initRipple);
        safe('forms', initForms);
        safe('scroll', initScroll);
        enhance(doc);
        safe('jelly', initJelly);
        safe('toasts', initToastSources);
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
