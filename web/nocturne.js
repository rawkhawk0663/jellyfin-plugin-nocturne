/*!
 * Nocturne – a cinematic theme for Jellyfin 12 (modern layout)
 * Navigation rail (desktop), bottom navigation (phone) and a hero spotlight on the home page.
 * License: MIT
 */
(function () {
    'use strict';

    if (window.__nocturneLoaded) return;
    window.__nocturneLoaded = true;

    const VERSION = '__NOCTURNE_VERSION__';
    const RAIL_MIN_WIDTH = 900; // MUI "md" breakpoint used by the Jellyfin modern layout

    const DEFAULTS = {
        heroEnabled: true,
        heroSource: 'random', // random | latest | favorites | collection
        heroCollectionName: '',
        heroItemTypes: 'Movie,Series',
        heroMaxItems: 8,
        heroInterval: 9,
        heroHideWatched: false,
        navEnabled: true,
        hideMyMedia: true,
        accentColor: ''
    };

    /* ------------------------------------------------------------------ */
    /* i18n                                                                */
    /* ------------------------------------------------------------------ */

    const STRINGS = {
        de: {
            search: 'Suche', home: 'Startseite', favorites: 'Favoriten', more: 'Mehr',
            play: 'Abspielen', resume: 'Fortsetzen', info: 'Mehr Infos',
            season: 'Staffel', seasons: 'Staffeln', min: 'Min.', h: 'Std.',
            slide: 'Titel', episode: 'Folge'
        },
        en: {
            search: 'Search', home: 'Home', favorites: 'Favorites', more: 'More',
            play: 'Play', resume: 'Resume', info: 'More info',
            season: 'Season', seasons: 'Seasons', min: 'min', h: 'h',
            slide: 'Title', episode: 'Episode'
        }
    };

    function lang() {
        const l = (document.documentElement.lang || navigator.language || 'en').toLowerCase();
        return l.startsWith('de') ? 'de' : 'en';
    }

    function t(key) {
        return (STRINGS[lang()] || STRINGS.en)[key] || STRINGS.en[key] || key;
    }

    /* ------------------------------------------------------------------ */
    /* Helpers                                                             */
    /* ------------------------------------------------------------------ */

    const html = document.documentElement;
    html.classList.add('nocturne');

    let config = { ...DEFAULTS };

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function lowerFirstKeys(obj) {
        const out = {};
        Object.keys(obj || {}).forEach(k => { out[k.charAt(0).toLowerCase() + k.slice(1)] = obj[k]; });
        return out;
    }

    function parseHex(hex) {
        const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || '').trim());
        if (!m) return null;
        let h = m[1];
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    }

    function api() {
        return window.ApiClient;
    }

    function userId() {
        try { return api()?.getCurrentUserId?.() || null; } catch { return null; }
    }

    function route() {
        const h = window.location.hash || '';
        return h.replace(/^#!?/, '') || '/';
    }

    function routePath() {
        return route().split('?')[0];
    }

    function routeParams() {
        const q = route().split('?')[1] || '';
        return new URLSearchParams(q);
    }

    function isWide() {
        return window.innerWidth >= RAIL_MIN_WIDTH;
    }

    // Routes where our navigation must stay out of the way.
    const NAV_EXCLUDED = [
        /^\/video/, /^\/login/, /^\/selectserver/, /^\/addserver/, /^\/forgotpassword/,
        /^\/wizard/, /^\/startup/, /^\/dashboard/, /^\/configurationpage/, /^\/queue/
    ];

    function navAllowedHere() {
        const p = routePath();
        if (NAV_EXCLUDED.some(r => r.test(p))) return false;
        // Only for the modern (MUI) layout: legacy/TV layouts use .skinHeader instead.
        return !!document.querySelector('header.MuiAppBar-root');
    }

    function imageUrl(itemId, type, params) {
        return api().getUrl(`Items/${itemId}/Images/${type}`, params);
    }

    function formatRuntime(ticks) {
        if (!ticks) return '';
        const mins = Math.round(ticks / 600000000);
        if (mins < 60) return `${mins} ${t('min')}`;
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return m ? `${h} ${t('h')} ${m} ${t('min')}` : `${h} ${t('h')}`;
    }

    // Icons come from the Nocturne icon set (nocturne-icons.css).
    const ic = name => `<span class="nt-i" style="--nt-i: var(--nti-${name.replace(/_/g, '-')})" aria-hidden="true"></span>`;
    const icDuo = (name, active) => `<span class="nt-i nt-i-off" style="--nt-i: var(--nti-${name})" aria-hidden="true"></span>`
        + `<span class="nt-i nt-i-on" style="--nt-i: var(--nti-${active})" aria-hidden="true"></span>`;

    const LIB_ICONS = {
        movies: ic('clapper'), tvshows: ic('tv'), music: ic('music_note'), musicvideos: ic('music_video'),
        books: ic('book'), homevideos: ic('videocam'), photos: ic('photo'), livetv: ic('live_tv'),
        playlists: ic('playlist_play'), boxsets: ic('collections'), folder: ic('folder')
    };

    function libraryIcon(view) {
        return LIB_ICONS[view.CollectionType] || LIB_ICONS.folder;
    }

    function libraryHref(view) {
        const id = view.Id;
        switch (view.CollectionType) {
            case 'movies': return `#/movies?topParentId=${id}&collectionType=movies`;
            case 'tvshows': return `#/tv?topParentId=${id}&collectionType=tvshows`;
            case 'music': return `#/music?topParentId=${id}&collectionType=music`;
            case 'livetv': return `#/livetv?collectionType=livetv`;
            case 'homevideos': return `#/homevideos?topParentId=${id}&collectionType=homevideos`;
            case 'books': return `#/books?topParentId=${id}&collectionType=books`;
            case 'musicvideos': return `#/musicvideos?topParentId=${id}&collectionType=musicvideos`;
            case 'playlists': return `#/playlists?topParentId=${id}&collectionType=playlists`;
            case 'boxsets': return `#/boxsets?topParentId=${id}&collectionType=boxsets`;
            default: return `#/list?parentId=${id}`;
        }
    }

    const ICONS = {
        search: ic('search'),
        home: icDuo('home', 'home-filled'),
        favorites: icDuo('favorite', 'favorite-filled'),
        more: ic('apps'),
        play: ic('play'),
        info: ic('info'),
        star: ic('star')
    };

    /* ------------------------------------------------------------------ */
    /* Config                                                              */
    /* ------------------------------------------------------------------ */

    async function loadConfig() {
        try {
            const url = api() ? api().getUrl('Nocturne/Config') : '../Nocturne/Config';
            const res = await fetch(url, { cache: 'no-store' });
            if (res.ok) {
                config = { ...DEFAULTS, ...lowerFirstKeys(await res.json()) };
            }
        } catch (e) {
            console.warn('[Nocturne] could not load config, using defaults', e);
        }
        const rgb = parseHex(config.accentColor);
        if (rgb) {
            html.style.setProperty('--nt-accent', config.accentColor);
            html.style.setProperty('--nt-accent-ch', rgb.join(' '));
        }
        html.classList.toggle('nt-hide-mymedia', !!config.hideMyMedia);
    }

    /* ------------------------------------------------------------------ */
    /* Navigation (rail on desktop, bottom bar on phones)                  */
    /* ------------------------------------------------------------------ */

    let views = null;
    let viewsUser = null;
    let viewsLoading = null;

    async function getViews() {
        const uid = userId();
        if (!uid) return null;
        if (views && viewsUser === uid) return views;
        if (viewsLoading) return viewsLoading;
        viewsLoading = api().getUserViews({}, uid)
            .then(res => {
                views = (res?.Items || []);
                viewsUser = uid;
                return views;
            })
            .catch(e => { console.warn('[Nocturne] user views failed', e); return []; })
            .finally(() => { viewsLoading = null; });
        return viewsLoading;
    }

    function navItems(list) {
        const items = [
            { key: 'search', label: t('search'), href: '#/search', icon: ICONS.search },
            { key: 'home', label: t('home'), href: '#/home', icon: ICONS.home },
            { key: 'favorites', label: t('favorites'), href: '#/home?tab=1', icon: ICONS.favorites }
        ];
        (list || []).forEach(v => {
            items.push({
                key: 'view-' + v.Id,
                viewId: v.Id,
                label: v.Name,
                href: libraryHref(v),
                icon: libraryIcon(v)
            });
        });
        return items;
    }

    function activeKey() {
        const p = routePath();
        const params = routeParams();
        if (p === '/search') return 'search';
        if (p === '/home' || p === '/') return params.get('tab') === '1' ? 'favorites' : 'home';
        const lib = params.get('topParentId') || params.get('parentId');
        if (lib) return 'view-' + lib;
        if (p === '/livetv' && views) {
            const lt = views.find(v => v.CollectionType === 'livetv');
            if (lt) return 'view-' + lt.Id;
        }
        return null;
    }

    function itemHtml(it, cls) {
        const icon = `<span class="nt-nav-icon">${it.icon}</span>`;
        return `<a class="${cls}" href="${esc(it.href)}" data-key="${esc(it.key)}" title="${esc(it.label)}">${icon}<span class="nt-nav-label">${esc(it.label)}</span></a>`;
    }

    function ensureRail(list) {
        let rail = document.getElementById('nt-rail');
        const sig = (list || []).map(v => v.Id).join(',') + '|' + lang();
        if (rail && rail.dataset.sig === sig) return rail;
        if (!rail) {
            rail = document.createElement('nav');
            rail.id = 'nt-rail';
            rail.setAttribute('aria-label', 'Navigation');
            document.body.appendChild(rail);
        }
        rail.dataset.sig = sig;
        const items = navItems(list);
        const top = items.slice(0, 3).map(i => itemHtml(i, 'nt-rail-item')).join('');
        const libs = items.slice(3).map(i => itemHtml(i, 'nt-rail-item')).join('');
        rail.innerHTML = `
            <div class="nt-rail-scrim"></div>
            <div class="nt-rail-inner">
                <div class="nt-rail-group">${top}</div>
                ${libs ? `<div class="nt-rail-sep"></div><div class="nt-rail-group">${libs}</div>` : ''}
            </div>`;
        return rail;
    }

    function clickHeaderButton(selectors) {
        for (const s of selectors) {
            const b = document.querySelector(s);
            if (b) { b.click(); return true; }
        }
        return false;
    }

    function ensureBottomNav(list) {
        let bar = document.getElementById('nt-bottomnav');
        const sig = (list || []).map(v => v.Id).join(',') + '|' + lang();
        if (bar && bar.dataset.sig === sig) return bar;
        if (!bar) {
            bar = document.createElement('nav');
            bar.id = 'nt-bottomnav';
            bar.setAttribute('aria-label', 'Navigation');
            document.body.appendChild(bar);
            bar.addEventListener('click', e => {
                const more = e.target.closest('[data-key="more"]');
                if (more) {
                    e.preventDefault();
                    // Opens the drawer of the modern layout (all libraries, settings, …)
                    clickHeaderButton([
                        'header.MuiAppBar-root > .MuiToolbar-root:first-child > button.MuiIconButton-root:first-child'
                    ]);
                }
            });
        }
        bar.dataset.sig = sig;
        const all = navItems(list);
        const home = all.find(i => i.key === 'home');
        const search = all.find(i => i.key === 'search');
        const libs = all.filter(i => i.viewId).slice(0, 2);
        const items = [home, search, ...libs];
        if (libs.length < 2) items.push(all.find(i => i.key === 'favorites'));
        items.push({ key: 'more', label: t('more'), href: '#', icon: ICONS.more });
        bar.innerHTML = items.map(i => itemHtml(i, 'nt-bottom-item')).join('');
        return bar;
    }

    function markActive() {
        const key = activeKey();
        document.querySelectorAll('#nt-rail [data-key], #nt-bottomnav [data-key]').forEach(a => {
            const on = a.dataset.key === key;
            a.classList.toggle('is-active', on);
            if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
    }

    function measureHeader() {
        const h = document.querySelector('header.MuiAppBar-root');
        if (h) html.style.setProperty('--nt-header-h', `${Math.round(h.getBoundingClientRect().height)}px`);
    }

    async function updateNav() {
        measureHeader();
        const allowed = config.navEnabled && !!userId() && navAllowedHere();
        const wide = isWide();
        html.classList.toggle('nt-rail-on', allowed && wide);
        html.classList.toggle('nt-bottomnav-on', allowed && !wide);
        if (!allowed) return;
        const list = await getViews();
        if (!list) return;
        if (wide) ensureRail(list); else ensureBottomNav(list);
        markActive();
    }

    /* ------------------------------------------------------------------ */
    /* Hero spotlight                                                      */
    /* ------------------------------------------------------------------ */

    const hero = {
        items: null,
        itemsUser: null,
        loading: null,
        index: 0,
        timer: null,
        el: null,
        paused: false
    };

    function heroQuery() {
        const q = {
            IncludeItemTypes: config.heroItemTypes || 'Movie,Series',
            Recursive: true,
            ImageTypes: 'Backdrop',
            Fields: 'Overview,Genres,ProductionYear,OfficialRating,CommunityRating,RunTimeTicks,ChildCount,UserData,Taglines',
            EnableImageTypes: 'Backdrop,Logo,Primary',
            ImageTypeLimit: 1,
            Limit: Math.max(1, Math.min(20, parseInt(config.heroMaxItems, 10) || 8))
        };
        if (config.heroHideWatched) q.IsPlayed = false;
        switch (config.heroSource) {
            case 'latest':
                q.SortBy = 'DateCreated'; q.SortOrder = 'Descending';
                break;
            case 'favorites':
                q.Filters = 'IsFavorite'; q.SortBy = 'Random';
                break;
            default:
                q.SortBy = 'Random';
        }
        return q;
    }

    async function loadHeroItems() {
        const uid = userId();
        if (!uid) return [];
        if (hero.items && hero.itemsUser === uid) return hero.items;
        if (hero.loading) return hero.loading;
        hero.loading = (async () => {
            const q = heroQuery();
            if (config.heroSource === 'collection' && config.heroCollectionName) {
                const sets = await api().getItems(uid, {
                    IncludeItemTypes: 'BoxSet', Recursive: true, SearchTerm: config.heroCollectionName, Limit: 5
                });
                const set = (sets?.Items || []).find(s => s.Name.toLowerCase() === config.heroCollectionName.toLowerCase()) || sets?.Items?.[0];
                if (set) {
                    q.ParentId = set.Id;
                    delete q.IncludeItemTypes;
                    q.SortBy = 'Random';
                }
            }
            const res = await api().getItems(uid, q);
            hero.items = (res?.Items || []).filter(i => i.BackdropImageTags?.length);
            hero.itemsUser = uid;
            return hero.items;
        })().catch(e => {
            console.warn('[Nocturne] hero items failed', e);
            return [];
        }).finally(() => { hero.loading = null; });
        return hero.loading;
    }

    function metaHtml(item) {
        const parts = [];
        if (item.ProductionYear) parts.push(esc(item.ProductionYear));
        if (item.OfficialRating) parts.push(`<span class="nt-badge">${esc(item.OfficialRating)}</span>`);
        if (item.Type === 'Series' && item.ChildCount) {
            parts.push(`${item.ChildCount} ${item.ChildCount === 1 ? t('season') : t('seasons')}`);
        } else if (item.RunTimeTicks) {
            parts.push(formatRuntime(item.RunTimeTicks));
        }
        if (item.Genres?.length) parts.push(esc(item.Genres.slice(0, 2).join(', ')));
        if (item.CommunityRating) {
            parts.push(`<span class="nt-rating">${ICONS.star}${esc(item.CommunityRating.toFixed(1))}</span>`);
        }
        return parts.join('<span class="nt-dot" aria-hidden="true"></span>');
    }

    function slideHtml(item, i) {
        const serverId = item.ServerId || api().serverId();
        const backdrop = imageUrl(item.Id, 'Backdrop/0', { maxWidth: 1920, quality: 90, tag: item.BackdropImageTags[0] });
        const logoTag = item.ImageTags?.Logo;
        const title = logoTag
            ? `<h2 class="nt-hero-title nt-hero-title-logo"><img src="${esc(imageUrl(item.Id, 'Logo', { maxWidth: 700, quality: 90, tag: logoTag }))}" alt="${esc(item.Name)}" draggable="false"></h2>`
            : `<h2 class="nt-hero-title">${esc(item.Name)}</h2>`;
        const resume = item.UserData?.PlaybackPositionTicks > 0;
        const overview = item.Overview || (item.Taglines && item.Taglines[0]) || '';
        return `
        <div class="nt-slide${i === hero.index ? ' is-active' : ''}" data-index="${i}" aria-roledescription="slide" aria-label="${esc(t('slide'))} ${i + 1}">
            <div class="nt-slide-media" data-src="${esc(backdrop)}">
                <div class="nt-slide-blur"></div>
                <div class="nt-slide-img"></div>
                <div class="nt-slide-shade"></div>
            </div>
            <div class="nt-slide-content">
                ${title}
                <div class="nt-hero-meta">${metaHtml(item)}</div>
                ${overview ? `<p class="nt-hero-overview">${esc(overview)}</p>` : ''}
                <div class="nt-hero-actions" is="emby-itemscontainer">
                    <button type="button" class="nt-btn nt-btn-primary itemAction" data-action="${resume ? 'resume' : 'play'}"
                        data-id="${esc(item.Id)}" data-serverid="${esc(serverId)}" data-type="${esc(item.Type)}"
                        data-isfolder="${item.IsFolder ? 'true' : 'false'}" data-mediatype="${esc(item.MediaType || '')}"
                        data-positionticks="${esc(item.UserData?.PlaybackPositionTicks || 0)}">
                        ${ICONS.play}<span>${resume ? t('resume') : t('play')}</span>
                    </button>
                    <a class="nt-btn nt-btn-glass" href="#/details?id=${esc(item.Id)}&serverId=${esc(serverId)}">
                        ${ICONS.info}<span>${t('info')}</span>
                    </a>
                </div>
            </div>
        </div>`;
    }

    function loadSlideImage(slide) {
        if (!slide) return;
        const media = slide.querySelector('.nt-slide-media');
        if (!media || media.dataset.loaded) return;
        const src = media.dataset.src;
        media.dataset.loaded = '1';
        const img = new Image();
        img.onload = () => media.classList.add('is-loaded');
        img.src = src;
        const css = `url("${src.replace(/"/g, '%22')}")`;
        media.querySelector('.nt-slide-blur').style.backgroundImage = css;
        media.querySelector('.nt-slide-img').style.backgroundImage = css;
    }

    function buildHero(items) {
        const el = document.createElement('section');
        el.className = 'nt-hero';
        el.setAttribute('aria-roledescription', 'carousel');
        el.style.setProperty('--nt-interval', `${Math.max(3, parseInt(config.heroInterval, 10) || 9)}s`);
        el.innerHTML = `
            <div class="nt-hero-slides">${items.map(slideHtml).join('')}</div>
            ${items.length > 1 ? `
            <div class="nt-hero-dots" role="tablist">
                ${items.map((it, i) => `<button type="button" class="nt-hero-dot${i === hero.index ? ' is-active' : ''}" data-index="${i}" role="tab" aria-label="${esc(it.Name)}"><span></span></button>`).join('')}
            </div>` : ''}`;

        el.addEventListener('keydown', e => {
            if (e.target.closest('.nt-hero-actions')) return;
            if (e.key === 'ArrowLeft') { go(hero.index - 1, true); e.preventDefault(); }
            if (e.key === 'ArrowRight') { go(hero.index + 1, true); e.preventDefault(); }
        });
        el.querySelector('.nt-hero-dots')?.addEventListener('click', e => {
            const d = e.target.closest('.nt-hero-dot');
            if (d) go(parseInt(d.dataset.index, 10), true);
        });
        el.addEventListener('mouseenter', () => { hero.paused = true; el.classList.add('is-paused'); });
        el.addEventListener('mouseleave', () => { hero.paused = false; el.classList.remove('is-paused'); restartTimer(); });

        // Touch swipe
        let sx = null; let sy = null;
        el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
        el.addEventListener('touchend', e => {
            if (sx == null) return;
            const dx = e.changedTouches[0].clientX - sx;
            const dy = e.changedTouches[0].clientY - sy;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(hero.index + (dx < 0 ? 1 : -1), true);
            sx = sy = null;
        }, { passive: true });

        return el;
    }

    function go(i, user) {
        const el = hero.el;
        if (!el || !hero.items?.length) return;
        const n = hero.items.length;
        hero.index = ((i % n) + n) % n;
        const slides = el.querySelectorAll('.nt-slide');
        slides.forEach((s, k) => s.classList.toggle('is-active', k === hero.index));
        el.querySelectorAll('.nt-hero-dot').forEach((d, k) => d.classList.toggle('is-active', k === hero.index));
        loadSlideImage(slides[hero.index]);
        loadSlideImage(slides[(hero.index + 1) % n]);
        if (user) restartTimer();
    }

    function restartTimer() {
        clearInterval(hero.timer);
        if (!hero.items || hero.items.length < 2) return;
        const ms = Math.max(3, parseInt(config.heroInterval, 10) || 9) * 1000;
        // restart the dot progress animation
        hero.el?.querySelectorAll('.nt-hero-dot.is-active span').forEach(s => {
            s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
        });
        hero.timer = setInterval(() => {
            if (!hero.el || !document.contains(hero.el)) { clearInterval(hero.timer); return; }
            if (hero.paused || document.hidden) return;
            go(hero.index + 1, false);
        }, ms);
    }

    function bleedHero() {
        const el = hero.el;
        if (!el || !document.contains(el)) return;
        // Pull the hero to the very top-left edge of the viewport (under the transparent app bar and the rail).
        el.style.marginTop = '0px';
        el.style.marginLeft = '0px';
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        el.style.marginTop = `${-top}px`;
        el.style.marginLeft = `${-r.left}px`;
        el.style.width = `${document.documentElement.clientWidth}px`;
    }

    function isHomeTab() {
        const p = routePath();
        return (p === '/home' || p === '/') && routeParams().get('tab') !== '1';
    }

    async function updateHero() {
        const homeTab = document.querySelector('#indexPage #homeTab');
        const want = config.heroEnabled && !!userId() && !!homeTab && isHomeTab() && navAllowedHere();
        html.classList.toggle('nt-hero-on', want);
        if (!want) return;
        if (homeTab.querySelector(':scope > .nt-hero')) { bleedHero(); return; }

        const items = await loadHeroItems();
        // the page may have changed while loading
        const tab = document.querySelector('#indexPage #homeTab');
        if (!tab || !isHomeTab() || tab.querySelector(':scope > .nt-hero')) return;
        if (!items.length) { html.classList.remove('nt-hero-on'); return; }
        if (hero.index >= items.length) hero.index = 0;
        hero.el = buildHero(items);
        tab.insertBefore(hero.el, tab.firstChild);
        bleedHero();
        go(hero.index, false);
        restartTimer();
    }

    /* ------------------------------------------------------------------ */
    /* Main loop                                                           */
    /* ------------------------------------------------------------------ */

    let scheduled = false;
    /* ------------------------------------------------------------------ */
    /* Details page: on desktop Jellyfin paints the backdrop into the      */
    /* global background layer; we show it in the page's own banner.      */
    /* ------------------------------------------------------------------ */

    function syncDetailBackdrop() {
        const banner = document.querySelector('.itemDetailPage:not(.hide) #itemBackdrop');
        if (!banner || banner.classList.contains('lazy') || banner.dataset.ntOwn === undefined && banner.style.backgroundImage) return;
        const src = document.querySelector('.backdropContainer .displayingBackdropImage');
        const m = /url\(["']?(.*?)["']?\)/.exec(src?.style.backgroundImage || '');
        if (!m) return;
        const url = m[1].replace(/maxWidth=\d+/, 'maxWidth=1920');
        if (banner.dataset.ntOwn === url) return;
        banner.dataset.ntOwn = url;
        banner.style.backgroundImage = `url("${url}")`;
        banner.classList.add('nt-own-backdrop');
    }

    /* ------------------------------------------------------------------ */
    /* Player: title / logo above the timeline                             */
    /* ------------------------------------------------------------------ */

    const osd = { id: null, loading: null };

    function playingItemId() {
        const v = document.querySelector('video.htmlvideoplayer') || document.querySelector('.videoPlayerContainer video');
        const m = /\/videos\/([0-9a-f]{32})\//i.exec(v?.currentSrc || v?.src || '');
        return m ? m[1].toLowerCase() : null;
    }

    function osdInfoHtml(item) {
        const isEp = item.Type === 'Episode';
        const logoId = item.ImageTags?.Logo ? item.Id : item.ParentLogoItemId;
        const logoTag = item.ImageTags?.Logo || item.ParentLogoImageTag;
        const name = isEp ? (item.SeriesName || item.Name) : item.Name;
        const title = logoId && logoTag
            ? `<img class="nt-osd-logo" src="${esc(imageUrl(logoId, 'Logo', { maxWidth: 520, quality: 90, tag: logoTag }))}" alt="${esc(name)}" draggable="false">`
            : `<div class="nt-osd-name">${esc(name)}</div>`;
        const parts = [];
        if (isEp) {
            const se = [item.ParentIndexNumber != null ? `S${item.ParentIndexNumber}` : '', item.IndexNumber != null ? `${t('episode').charAt(0)}${item.IndexNumber}` : '']
                .filter(Boolean).join(' · ');
            if (se) parts.push(`<span class="nt-osd-se">${esc(se)}</span>`);
            parts.push(esc(item.Name));
        } else {
            if (item.ProductionYear) parts.push(esc(item.ProductionYear));
            if (item.OfficialRating) parts.push(`<span class="nt-badge">${esc(item.OfficialRating)}</span>`);
            if (item.Genres?.length) parts.push(esc(item.Genres.slice(0, 2).join(', ')));
        }
        return `<div class="nt-osd-info" data-id="${esc(item.Id)}">${title}<div class="nt-osd-sub">${parts.join('<span class="nt-dot" aria-hidden="true"></span>')}</div></div>`;
    }

    function updateOsd() {
        const page = document.querySelector('#videoOsdPage:not(.hide)');
        if (!page) { osd.id = null; return; }
        const box = page.querySelector('.osdMainTextContainer');
        const id = playingItemId();
        if (!box || !id) return;
        const current = box.querySelector('.nt-osd-info');
        if (current && current.dataset.id === id) return;
        if (osd.id === id && osd.loading) return;
        osd.id = id;
        osd.loading = api().getItem(userId(), id)
            .then(item => {
                if (osd.id !== id || !item) return;
                box.querySelector('.nt-osd-info')?.remove();
                box.insertAdjacentHTML('afterbegin', osdInfoHtml(item));
            })
            .catch(e => console.warn('[Nocturne] player info failed', e))
            .finally(() => { osd.loading = null; });
    }

    function schedule() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
            scheduled = false;
            updateNav();
            updateHero();
            updateOsd();
            syncDetailBackdrop();
        });
    }

    let lastUser = null;
    function checkUser() {
        const uid = userId();
        if (uid !== lastUser) {
            lastUser = uid;
            views = null; hero.items = null; hero.index = 0;
            document.getElementById('nt-rail')?.remove();
            document.getElementById('nt-bottomnav')?.remove();
        }
    }

    async function start() {
        await loadConfig();
        window.addEventListener('hashchange', schedule);
        window.addEventListener('resize', () => { schedule(); bleedHero(); });
        document.addEventListener('viewshow', schedule, true);
        new MutationObserver(() => { checkUser(); schedule(); })
            .observe(document.body, { childList: true, subtree: true });
        checkUser();
        schedule();
        console.info(`[Nocturne] v${VERSION} ready`);
    }

    // Wait until the web client has created its ApiClient.
    (function waitForClient(tries) {
        if (window.ApiClient && document.body) { start(); return; }
        if (tries > 600) { console.warn('[Nocturne] ApiClient not found'); return; }
        setTimeout(() => waitForClient(tries + 1), 50);
    })(0);
})();
