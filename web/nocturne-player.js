/*
 * Nocturne – cinema player layout.
 *
 * Title on top, rating in the middle of the top bar, lock / cast / close on the right,
 * rewind – play – forward big in the middle, a full-width timeline and labelled buttons below
 * (speed, episodes, audio & subtitles, next episode, sleep timer). Double-tap left/right to seek on touch screens.
 *
 * Jellyfin's own buttons are kept and only re-arranged by CSS (html.nt-cine); the new buttons either click the
 * original ones or use the normal Jellyfin API, so casting, the Android app and keyboard control keep working.
 * Loaded only when "Kino-Layout" is on. Talks to nocturne.js through window.Nocturne.
 */
(function () {
    'use strict';

    const N = window.Nocturne;
    if (!N || N.playerLoaded) return;
    N.playerLoaded = true;

    const html = document.documentElement;
    const LAYOUT_KEY = 'nocturne-player-layout';
    const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

    const STRINGS = {
        de: {
            speed: 'Tempo', episodes: 'Folgen', audioSubs: 'Audio & Untertitel', next: 'Nächste Folge', sleep: 'Sleep-Timer',
            audio: 'Audio', subs: 'Untertitel', off: 'Aus', close: 'Schliessen', lock: 'Bildschirm sperren',
            locked: 'Bildschirm gesperrt', unlock: 'Zum Entsperren tippen', cast: 'Auf anderem Gerät abspielen',
            sync: 'SyncPlay', layout: 'Player-Layout wechseln', layoutCinema: 'Kino-Layout', layoutClassic: 'Klassisches Layout',
            season: 'Staffel', specials: 'Specials', normal: 'Normal', sec: 's', forced: 'Erzwungen', external: 'Extern'
        },
        en: {
            speed: 'Speed', episodes: 'Episodes', audioSubs: 'Audio & Subtitles', next: 'Next Episode', sleep: 'Sleep timer',
            audio: 'Audio', subs: 'Subtitles', off: 'Off', close: 'Close', lock: 'Lock screen',
            locked: 'Screen locked', unlock: 'Tap to unlock', cast: 'Play on another device',
            sync: 'SyncPlay', layout: 'Switch player layout', layoutCinema: 'Cinema layout', layoutClassic: 'Classic layout',
            season: 'Season', specials: 'Specials', normal: 'Normal', sec: 's', forced: 'Forced', external: 'External'
        }
    };
    const L = key => {
        const l = (html.lang || navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
        return STRINGS[l][key] ?? STRINGS.en[key] ?? key;
    };
    const esc = s => N.esc(s);
    const icon = (name, cls) => `<span class="nt-i ${cls || ''}" style="--nt-i: var(--nti-${name.replace(/_/g, '-')})" aria-hidden="true"></span>`;
    const cfg = () => N.config?.() || {};
    const api = () => N.api?.();

    const state = { page: null, itemId: null, item: null, loading: null, locked: false, panel: null, hintTimer: null };

    /* ---------------------------------------------------------------- */
    /* Layout choice                                                     */
    /* ---------------------------------------------------------------- */

    function isTouch() {
        return window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
    }

    function wantCinema() {
        if (!cfg().playerCinema) return false;
        if (isTouch()) return true;
        let pref = null;
        try { pref = localStorage.getItem(LAYOUT_KEY); } catch { /* ignore */ }
        return (pref || cfg().playerLayoutDesktop || 'cinema') !== 'classic';
    }

    function applyLayout() {
        html.classList.toggle('nt-cine', wantCinema());
        html.classList.toggle('nt-touch', isTouch());
        document.querySelectorAll('.btnNtLayout').forEach(b => {
            const label = html.classList.contains('nt-cine') ? L('layoutClassic') : L('layoutCinema');
            b.title = label;
            b.setAttribute('aria-label', label);
        });
    }

    function toggleLayout() {
        const next = html.classList.contains('nt-cine') ? 'classic' : 'cinema';
        try { localStorage.setItem(LAYOUT_KEY, next); } catch { /* ignore */ }
        closePanel();
        applyLayout();
    }

    /* ---------------------------------------------------------------- */
    /* Helpers                                                           */
    /* ---------------------------------------------------------------- */

    function video() {
        return document.querySelector('video.htmlvideoplayer') || document.querySelector('.videoPlayerContainer video');
    }

    function skipSeconds(forward) {
        const uid = N.userId?.();
        let ms = null;
        try { ms = parseInt(localStorage.getItem(`${uid}-${forward ? 'skipForwardLength' : 'skipBackLength'}`), 10); } catch { /* ignore */ }
        return Math.round((ms > 0 ? ms : (forward ? 30000 : 10000)) / 1000);
    }

    function stop(e) {
        e.stopPropagation();
        e.preventDefault();
    }

    function btn(cls, iconName, label, withText) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `${cls} nt-cine-btn`;
        b.setAttribute('aria-label', label);
        if (!withText) b.title = label;
        b.innerHTML = icon(iconName) + (withText ? `<span class="nt-cine-label">${esc(label)}</span>` : '');
        return b;
    }

    // Our buttons sit inside Jellyfin's OSD: keep its "pointerdown = show/keep controls" logic, but no default actions.
    function onClick(el, fn) {
        el.addEventListener('click', e => { stop(e); fn(e); });
    }

    /* ---------------------------------------------------------------- */
    /* Building the controls                                             */
    /* ---------------------------------------------------------------- */

    function buildTop(bottom) {
        const top = document.createElement('div');
        top.className = 'nt-cine-top nt-cine-only';
        top.innerHTML = '<div class="nt-cine-rate-slot"></div><div class="nt-cine-tools"></div>';
        const tools = top.querySelector('.nt-cine-tools');

        const sync = btn('nt-cine-sync', 'group', L('sync'));
        onClick(sync, () => document.querySelector('.headerSyncButton')?.click());
        const cast = btn('nt-cine-cast', 'cast', L('cast'));
        onClick(cast, () => document.querySelector('.headerCastButton')?.click());
        const lock = btn('nt-cine-lock', 'lock_open', L('lock'));
        onClick(lock, lockScreen);
        const close = btn('nt-cine-close', 'close', L('close'));
        onClick(close, () => {
            const back = document.querySelector('.headerBackButton');
            if (back) back.click(); else history.back();
        });
        tools.append(sync, cast, lock, close);
        bottom.prepend(top);
    }

    function buildActions(buttons) {
        const bar = document.createElement('div');
        bar.className = 'nt-cine-actions nt-cine-only';

        const speed = btn('nt-cine-speed', 'speed', `${L('speed')} (1×)`, true);
        onClick(speed, () => togglePanel('speed', speed));
        const eps = btn('nt-cine-episodes', 'episodes', L('episodes'), true);
        onClick(eps, () => togglePanel('episodes', eps));
        const tracks = btn('nt-cine-tracks', 'subtitles', L('audioSubs'), true);
        onClick(tracks, () => togglePanel('tracks', tracks));
        const next = btn('nt-cine-next', 'skip_next', L('next'), true);
        onClick(next, () => document.querySelector('#videoOsdPage .btnNextTrack')?.click());

        bar.append(speed, eps, tracks, next);
        buttons.prepend(bar);
        // Everything after this (Jellyfin's icons and buttons other plugins add) goes to the right
        const spacer = document.createElement('span');
        spacer.className = 'nt-cine-spacer nt-cine-only';
        buttons.appendChild(spacer);
    }

    function buildLayoutButton(buttons) {
        const b = btn('btnNtLayout autoSize paper-icon-button-light', 'layout', L('layout'));
        onClick(b, toggleLayout);
        const anchor = buttons.querySelector('.btnVideoOsdSettings');
        if (anchor) anchor.before(b); else buttons.appendChild(b);
    }

    function ensure() {
        const page = document.querySelector('#videoOsdPage:not(.hide)');
        if (!page) { leave(); return; }
        state.page = page;
        const bottom = page.querySelector('.videoOsdBottom');
        const buttons = bottom?.querySelector('.buttons');
        if (!bottom || !buttons) return;

        if (!bottom.querySelector('.nt-cine-top')) buildTop(bottom);
        if (!buttons.querySelector('.nt-cine-actions')) buildActions(buttons);
        if (!buttons.querySelector('.btnNtLayout') && cfg().playerCinema) buildLayoutButton(buttons);

        // Sleep timer button gets a label in the cinema layout
        const sleepBtn = buttons.querySelector('.btnNtSleep');
        if (sleepBtn && !sleepBtn.querySelector('.nt-cine-label')) {
            sleepBtn.insertAdjacentHTML('beforeend', `<span class="nt-cine-label nt-cine-only">${esc(L('sleep'))}</span>`);
        }

        // Seconds shown inside the rewind / forward icons
        const rw = buttons.querySelector('.btnRewind');
        const ff = buttons.querySelector('.btnFastForward');
        if (rw) rw.dataset.ntSec = skipSeconds(false);
        if (ff) ff.dataset.ntSec = skipSeconds(true);

        // Mirror Jellyfin's own visibility rules
        const has = sel => { const el = document.querySelector(sel); return !!el && !el.classList.contains('hide'); };
        const nextJf = buttons.querySelector('.btnNextTrack');
        setShown(bottom.querySelector('.nt-cine-next'), !!nextJf && !nextJf.classList.contains('hide') && !nextJf.disabled);
        setShown(bottom.querySelector('.nt-cine-tracks'), has('#videoOsdPage .btnAudio') || has('#videoOsdPage .btnSubtitles'));
        setShown(bottom.querySelector('.nt-cine-speed'), !!video());
        setShown(bottom.querySelector('.nt-cine-cast'), has('.headerCastButton'));
        setShown(bottom.querySelector('.nt-cine-sync'), has('.headerSyncButton'));
        updateSpeedLabel();

        const id = N.playingItemId?.();
        if (id && id !== state.itemId) loadItem(id);
        setShown(bottom.querySelector('.nt-cine-episodes'), state.item?.Type === 'Episode' && !!state.item.SeriesId);
        placeRating(bottom);
        fitButtons(buttons);
    }

    // Labels only while everything fits on one line; otherwise icons only.
    let fitSig = '';
    function fitButtons(buttons) {
        if (!html.classList.contains('nt-cine') || bottomHidden(buttons)) return;
        const sig = `${window.innerWidth}|${[...buttons.querySelectorAll('button')].filter(b => !b.hidden && !b.classList.contains('hide')).length}`;
        if (sig === fitSig) return;
        fitSig = sig;
        html.classList.remove('nt-cine-compact');
        if (buttons.scrollWidth > buttons.clientWidth + 2) html.classList.add('nt-cine-compact');
    }

    // Class check instead of offsetParent: no forced layout on every DOM change
    function bottomHidden(el) {
        const bottom = el.closest('.videoOsdBottom');
        return !bottom || bottom.classList.contains('hide') || bottom.classList.contains('videoOsdBottom-hidden');
    }

    function setShown(el, on) {
        if (el && el.hidden === on) el.hidden = !on;
    }

    function loadItem(id) {
        state.itemId = id;
        state.item = null;
        closePanel();
        state.loading = api().getItem(N.userId(), id)
            .then(item => { if (state.itemId === id) { state.item = item; schedule(); } })
            .catch(() => { /* ignore */ })
            .finally(() => { state.loading = null; });
    }

    function placeRating(bottom) {
        const slot = bottom.querySelector('.nt-cine-rate-slot');
        if (!slot) return;
        if (!cfg().ratingsEnabled || !state.item || !N.makeRateGroup) { slot.textContent = ''; return; }
        const target = N.rateTarget(state.item);
        if (slot.firstElementChild?.dataset.target === target) return;
        slot.textContent = '';
        slot.appendChild(N.makeRateGroup(state.item, 'nt-rate-osd'));
    }

    function leave() {
        if (!state.page) return;
        state.page = null;
        state.itemId = null;
        state.item = null;
        closePanel();
        unlockScreen();
    }

    /* ---------------------------------------------------------------- */
    /* Panels: speed, episodes, audio & subtitles                        */
    /* ---------------------------------------------------------------- */

    function closePanel() {
        if (!state.panel) return;
        state.panel.el.remove();
        state.panel.anchor?.classList.remove('is-open');
        state.panel = null;
        document.removeEventListener('pointerdown', onOutside, true);
    }

    function onOutside(e) {
        if (!state.panel) return;
        if (state.panel.el.contains(e.target) || state.panel.anchor?.contains(e.target)) return;
        closePanel();
        stop(e);
    }

    function togglePanel(kind, anchor) {
        if (state.panel?.kind === kind) { closePanel(); return; }
        closePanel();
        const el = document.createElement('div');
        el.className = `nt-cine-panel nt-cine-panel-${kind}`;
        el.setAttribute('role', 'dialog');
        // Keep Jellyfin from toggling the controls or play/pause while using the panel
        ['pointerdown', 'click', 'dblclick'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
        (state.page || document.body).appendChild(el);
        state.panel = { kind, el, anchor };
        anchor?.classList.add('is-open');
        setTimeout(() => document.addEventListener('pointerdown', onOutside, true), 0);
        if (kind === 'speed') renderSpeed(el, anchor);
        if (kind === 'episodes') renderEpisodes(el);
        if (kind === 'tracks') renderTracks(el);
    }

    function panelHead(title) {
        return `<div class="nt-cine-panel-head"><h3>${esc(title)}</h3>`
            + `<button type="button" class="nt-cine-panel-close" aria-label="${esc(L('close'))}">${icon('close')}</button></div>`;
    }

    function bindClose(el) {
        el.querySelector('.nt-cine-panel-close')?.addEventListener('click', e => { stop(e); closePanel(); });
    }

    /* Speed */

    function updateSpeedLabel() {
        const b = document.querySelector('#videoOsdPage .nt-cine-speed .nt-cine-label');
        const v = video();
        if (!b || !v) return;
        const text = `${L('speed')} (${fmtRate(v.playbackRate)})`;
        if (b.textContent !== text) b.textContent = text;
    }

    function fmtRate(r) {
        return `${String(Math.round(r * 100) / 100).replace('.', html.lang?.startsWith('de') ? ',' : '.')}×`;
    }

    function renderSpeed(el, anchor) {
        const v = video();
        const cur = v ? v.playbackRate : 1;
        el.classList.add('nt-cine-pop');
        el.innerHTML = `<div class="nt-cine-speed-row">${SPEEDS.map(r => `
            <button type="button" class="nt-cine-speed-opt${Math.abs(r - cur) < 0.01 ? ' is-active' : ''}" data-rate="${r}">
                <span class="nt-cine-speed-dot"></span><span>${r === 1 ? `${fmtRate(1)} (${esc(L('normal'))})` : fmtRate(r)}</span>
            </button>`).join('')}</div>`;
        el.addEventListener('click', e => {
            const o = e.target.closest('.nt-cine-speed-opt');
            if (!o) return;
            stop(e);
            const vid = video();
            if (vid) vid.playbackRate = parseFloat(o.dataset.rate);
            updateSpeedLabel();
            closePanel();
        });
        placePop(el, anchor);
    }

    function placePop(el, anchor) {
        if (!anchor) return;
        const r = anchor.getBoundingClientRect();
        const w = el.offsetWidth;
        const left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12);
        el.style.left = `${left}px`;
        el.style.bottom = `${window.innerHeight - r.top + 12}px`;
    }

    /* Episodes */

    async function renderEpisodes(el) {
        const item = state.item;
        el.innerHTML = panelHead(item?.SeriesName || L('episodes'))
            + '<div class="nt-season-tabs nt-cine-seasons" role="tablist"></div><div class="nt-ep-list nt-cine-eps" is="emby-itemscontainer"></div>';
        bindClose(el);
        if (!item?.SeriesId) return;
        const tabs = el.querySelector('.nt-cine-seasons');
        const seasons = (await N.getJson(`Shows/${item.SeriesId}/Seasons`, { userId: N.userId() }).catch(() => null))?.Items || [];
        if (state.panel?.el !== el) return;
        tabs.innerHTML = seasons.map(s => `<button type="button" role="tab" class="nt-season-tab" data-season="${esc(s.Id)}">${esc(s.IndexNumber === 0 ? L('specials') : s.Name)}</button>`).join('');
        tabs.addEventListener('click', e => {
            const b = e.target.closest('.nt-season-tab');
            if (b) { stop(e); showSeason(el, item, b.dataset.season); }
        });
        const current = item.SeasonId && seasons.some(s => s.Id === item.SeasonId) ? item.SeasonId : seasons[0]?.Id;
        if (current) await showSeason(el, item, current, true);
        const active = tabs.querySelector('.is-active');
        if (active) tabs.scrollLeft = active.offsetLeft - (tabs.clientWidth - active.offsetWidth) / 2;
    }

    async function showSeason(el, item, seasonId, scrollToCurrent) {
        el.querySelectorAll('.nt-season-tab').forEach(b => b.classList.toggle('is-active', b.dataset.season === seasonId));
        const list = el.querySelector('.nt-cine-eps');
        list.dataset.season = seasonId;
        list.classList.add('is-loading');
        const res = await N.getJson(`Shows/${item.SeriesId}/Episodes`, {
            userId: N.userId(), seasonId, Fields: 'Overview,PrimaryImageAspectRatio', EnableImageTypes: 'Primary,Thumb,Backdrop', ImageTypeLimit: 1
        }).catch(() => null);
        if (state.panel?.el !== el || list.dataset.season !== seasonId) return;
        list.classList.remove('is-loading');
        list.innerHTML = (res?.Items || []).map(ep => N.episodeRowHtml(ep).replace('class="nt-ep', `data-ep="${esc(ep.Id)}" class="nt-ep${ep.Id === item.Id ? ' is-current' : ''}`)).join('');
        // Starting another episode replaces the current one; close the panel then.
        list.addEventListener('click', e => { if (e.target.closest('.itemAction')) setTimeout(closePanel, 50); });
        // Titles link to the details page: inside the player they start the episode instead.
        list.querySelectorAll('a.nt-ep-title').forEach(a => a.addEventListener('click', e => {
            stop(e);
            a.closest('.nt-ep')?.querySelector('.itemAction')?.click();
        }));
        if (scrollToCurrent) {
            const cur = list.querySelector('.nt-ep.is-current');
            if (cur) list.scrollTop = cur.offsetTop - list.offsetTop - 8;
        }
    }

    /* Audio & subtitles */

    async function sessionState() {
        const a = api();
        const list = await N.getJson('Sessions', { deviceId: a.deviceId() }).catch(() => null);
        return (Array.isArray(list) ? list : []).find(s => s.NowPlayingItem)?.PlayState || {};
    }

    // "Deutsch - German - AAC - Mono - Default" -> "Deutsch" + "German · AAC · Mono"
    function streamLabel(s) {
        const parts = String(s.DisplayTitle || s.Title || s.Language || '?').split(' - ').map(p => p.trim()).filter(Boolean);
        const main = parts.shift() || '?';
        const rest = parts.filter(p => !/^(default|standard)$/i.test(p) && p !== main);
        if (s.IsForced && !rest.some(p => /forced|erzwungen/i.test(p))) rest.push(L('forced'));
        if (s.IsExternal && !rest.some(p => /extern/i.test(p))) rest.push(L('external'));
        return { main, rest: rest.join(' · ') };
    }

    async function renderTracks(el) {
        el.innerHTML = panelHead(L('audioSubs')) + '<div class="nt-cine-tracks-cols is-loading"></div>';
        bindClose(el);
        const item = state.item;
        const ps = await sessionState();
        if (state.panel?.el !== el) return;
        const source = item?.MediaSources?.find(m => m.Id === ps.MediaSourceId) || item?.MediaSources?.[0];
        const streams = source?.MediaStreams || [];
        const audio = streams.filter(s => s.Type === 'Audio');
        const subs = streams.filter(s => s.Type === 'Subtitle');
        const curA = ps.AudioStreamIndex ?? source?.DefaultAudioStreamIndex;
        const curS = ps.SubtitleStreamIndex ?? source?.DefaultSubtitleStreamIndex ?? -1;
        const opt = (kind, index, label, on) => `<button type="button" class="nt-cine-track${on ? ' is-active' : ''}" data-kind="${kind}" data-index="${index}">`
            + `${icon('check', 'nt-cine-track-check')}<span class="nt-cine-track-text"><span>${esc(label.main)}</span>`
            + `${label.rest ? `<small>${esc(label.rest)}</small>` : ''}</span></button>`;
        const cols = el.querySelector('.nt-cine-tracks-cols');
        cols.classList.remove('is-loading');
        cols.innerHTML = `
            <div class="nt-cine-tracks-col"><h4>${esc(L('audio'))}</h4>${audio.map(s => opt('audio', s.Index, streamLabel(s), s.Index === curA)).join('')}</div>
            <div class="nt-cine-tracks-col"><h4>${esc(L('subs'))}</h4>${opt('subs', -1, { main: L('off') }, curS == null || curS < 0)}${subs.map(s => opt('subs', s.Index, streamLabel(s), s.Index === curS)).join('')}</div>`;
        cols.addEventListener('click', async e => {
            const o = e.target.closest('.nt-cine-track');
            if (!o || o.classList.contains('is-active')) return;
            stop(e);
            cols.querySelectorAll(`.nt-cine-track[data-kind="${o.dataset.kind}"]`).forEach(b => b.classList.toggle('is-active', b === o));
            const ok = await pickFromJellyfinMenu(o.dataset.kind === 'audio' ? '.btnAudio' : '.btnSubtitles', o.dataset.index);
            if (ok) setTimeout(closePanel, 250);
        });
    }

    /**
     * Switch tracks through Jellyfin's own menu (so transcoding, burned-in subtitles and casting are handled
     * exactly like before): open it invisibly, click the entry, done.
     */
    function pickFromJellyfinMenu(buttonSel, index) {
        const b = document.querySelector(`#videoOsdPage ${buttonSel}`);
        if (!b) return Promise.resolve(false);
        html.classList.add('nt-sheet-silent');
        b.click();
        return new Promise(resolve => {
            const started = Date.now();
            (function poll() {
                const sheet = [...document.querySelectorAll('.actionSheet')].pop();
                const opt = sheet?.querySelector(`[data-id="${CSS.escape(String(index))}"]`);
                if (opt) {
                    opt.click();
                    setTimeout(() => html.classList.remove('nt-sheet-silent'), 400);
                    resolve(true);
                    return;
                }
                if (Date.now() - started > 2000) {
                    // Not found: show Jellyfin's menu so the user can still pick.
                    html.classList.remove('nt-sheet-silent');
                    resolve(false);
                    return;
                }
                setTimeout(poll, 60);
            })();
        });
    }

    /* ---------------------------------------------------------------- */
    /* Screen lock                                                       */
    /* ---------------------------------------------------------------- */

    function lockScreen() {
        if (state.locked || !state.page) return;
        state.locked = true;
        closePanel();
        html.classList.add('nt-locked');
        const layer = document.createElement('div');
        layer.className = 'nt-lock-layer';
        layer.innerHTML = `<button type="button" class="nt-lock-hint">${icon('lock')}<span><b>${esc(L('locked'))}</b>${esc(L('unlock'))}</span></button>`;
        // Keep every touch away from Jellyfin, but never cancel it: on touch screens a cancelled touch
        // produces no click, and the lock could not be opened again.
        ['pointerdown', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click']
            .forEach(t => layer.addEventListener(t, e => e.stopPropagation()));
        ['dblclick', 'contextmenu'].forEach(t => layer.addEventListener(t, e => { e.stopPropagation(); e.preventDefault(); }));
        layer.addEventListener('pointerup', e => {
            e.stopPropagation();
            const hint = e.target.closest('.nt-lock-hint');
            if (hint && layer.classList.contains('show-hint')) { unlockScreen(); return; }
            layer.classList.add('show-hint');
            clearTimeout(state.hintTimer);
            state.hintTimer = setTimeout(() => layer.classList.remove('show-hint'), 4000);
        });
        state.page.appendChild(layer);
        layer.classList.add('show-hint');
        state.hintTimer = setTimeout(() => layer.classList.remove('show-hint'), 1800);
    }

    function unlockScreen() {
        if (!state.locked) return;
        state.locked = false;
        clearTimeout(state.hintTimer);
        html.classList.remove('nt-locked');
        document.querySelectorAll('.nt-lock-layer').forEach(l => l.remove());
    }

    // Keyboard shortcuts are blocked too while locked (except Escape, which unlocks)
    document.addEventListener('keydown', e => {
        if (!state.locked) return;
        if (e.key === 'Escape') unlockScreen();
        e.stopPropagation();
        e.preventDefault();
    }, true);

    /* ---------------------------------------------------------------- */
    /* Double-tap to seek                                                */
    /* ---------------------------------------------------------------- */

    const tap = { last: null, seek: null, fxTimer: null, guardUntil: 0 };

    function tapZone(x) {
        const w = window.innerWidth;
        if (x < w * 0.38) return 'back';
        if (x > w * 0.62) return 'fwd';
        return null;
    }

    function onTap(e) {
        if (e.pointerType !== 'touch' || !cfg().doubleTapSeek || state.locked) return;
        const page = document.querySelector('#videoOsdPage:not(.hide)');
        if (!page || !page.contains(e.target)) return;
        if (e.target.closest('button, a, input, .sliderContainer, .nt-cine-panel, .upNextContainer, .skip-button-container, .nt-rate')) return;
        const zone = tapZone(e.clientX);
        const now = Date.now();
        if (!zone) { tap.last = null; return; }

        // Already seeking: every further tap on the same side seeks again
        if (tap.seek && tap.seek.zone === zone && now - tap.seek.at < 750) {
            stop(e);
            doSeek(zone, page);
            return;
        }
        const prev = tap.last;
        tap.last = { at: now, zone, x: e.clientX, y: e.clientY };
        if (prev && prev.zone === zone && now - prev.at < 320 && Math.hypot(prev.x - e.clientX, prev.y - e.clientY) < 90) {
            stop(e);
            tap.seek = { zone, at: now, count: 0 };
            doSeek(zone, page);
        }
    }

    function doSeek(zone, page) {
        const fwd = zone === 'fwd';
        page.querySelector(fwd ? '.btnFastForward' : '.btnRewind')?.click();
        tap.seek.count++;
        tap.seek.at = Date.now();
        tap.guardUntil = Date.now() + 600;
        showSeekFx(page, zone, tap.seek.count * skipSeconds(fwd));
    }

    function showSeekFx(page, zone, seconds) {
        let fx = page.querySelector(`.nt-seek-fx[data-zone="${zone}"]`);
        page.querySelectorAll(`.nt-seek-fx:not([data-zone="${zone}"])`).forEach(x => x.remove());
        if (!fx) {
            fx = document.createElement('div');
            fx.className = 'nt-seek-fx';
            fx.dataset.zone = zone;
            fx.innerHTML = `<div class="nt-seek-fx-inner">${icon(zone === 'fwd' ? 'seek_fwd' : 'seek_back')}<span class="nt-seek-fx-text"></span></div>`;
            page.appendChild(fx);
        }
        fx.querySelector('.nt-seek-fx-text').textContent = `${zone === 'fwd' ? '+' : '−'}${seconds} ${L('sec')}`;
        fx.classList.remove('is-pulse');
        void fx.offsetWidth;
        fx.classList.add('is-pulse', 'is-on');
        clearTimeout(tap.fxTimer);
        tap.fxTimer = setTimeout(() => { fx.classList.remove('is-on'); tap.seek = null; setTimeout(() => fx.remove(), 300); }, 800);
    }

    document.addEventListener('pointerdown', onTap, true);
    // Chrome turns a double tap into a double click, which Jellyfin uses for full screen
    document.addEventListener('dblclick', e => {
        if (Date.now() < tap.guardUntil && e.target.closest?.('#videoOsdPage')) stop(e);
    }, true);

    /* ---------------------------------------------------------------- */
    /* Wiring                                                            */
    /* ---------------------------------------------------------------- */

    let scheduled = false;
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => { scheduled = false; ensure(); });
    }

    document.addEventListener('ratechange', updateSpeedLabel, true);
    window.matchMedia('(pointer: coarse)').addEventListener?.('change', applyLayout);
    window.addEventListener('resize', () => { fitSig = ''; schedule(); });
    window.addEventListener('hashchange', () => { if (!/^#!?\/video/.test(location.hash)) leave(); schedule(); });
    // Only the player matters here: skip changes elsewhere and the clock texts that tick during playback.
    const QUIET = '.osdTimeText, .osdPositionText, .osdDurationText, .sliderBubble, .nt-sleep-badge, .nt-seek-fx, .upNextContainer';
    new MutationObserver(records => {
        for (const r of records) {
            const t = r.target;
            if (t.nodeType !== 1) continue;
            if (r.type === 'attributes' ? t.id === 'videoOsdPage' || t.closest('#videoOsdPage') : !t.closest(QUIET)) { schedule(); return; }
        }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

    applyLayout();
    schedule();
    console.info('[Nocturne] cinema player ready');
})();
