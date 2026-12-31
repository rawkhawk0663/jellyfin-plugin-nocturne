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
    const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
    const RAIL_MIN_WIDTH = 900; // MUI "md" breakpoint used by the Jellyfin modern layout

    const DEFAULTS = {
        heroEnabled: true,
        heroSource: 'random', // random | latest | favorites | collection
        heroCollectionName: '',
        heroItemTypes: 'Movie,Series',
        heroMaxItems: 8,
        heroInterval: 9,
        heroHideWatched: false,
        heroTrailers: true,
        heroYouTubeTrailers: true,
        continueEnabled: true,
        top10Enabled: true,
        top10Source: 'latest', // latest | rating | played
        top10ItemTypes: 'Movie,Series',
        detailsEnabled: true,
        loginBackdrops: true,
        heroTrailersMobile: false,
        sleepTimerEnabled: true,
        backgroundAudio: false,
        playerCinema: true,
        playerLayoutDesktop: 'cinema',
        doubleTapSeek: true,
        ratingsEnabled: true,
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
            slide: 'Titel', episode: 'Folge',
            continueWatching: 'Weiterschauen', nextEpisode: 'Nächste Folge', newEpisode: 'Neue Folge',
            left: 'noch', top10: 'Top 10', top10latest: 'Neu bei uns', top10rating: 'Am besten bewertet',
            top10played: 'Am meisten geschaut', prev: 'Zurück', next: 'Weiter', trailer: 'Trailer',
            sound: 'Ton an/aus', episodes: 'Folgen', specials: 'Specials', playEp: 'abspielen', resumeEp: 'Fortsetzen',
            watched: 'Gesehen',
            sleep: 'Sleep-Timer', sleepOff: 'Aus', sleepEp: 'Ende der Folge', sleepTrack: 'Ende des Titels', sleepMin: 'Minuten',
            sleepDone: 'Sleep-Timer: Wiedergabe angehalten', sleepSet: 'Sleep-Timer aktiv',
            upNextOther: 'Als Nächstes', upNextHide: 'Ausblenden',
            rateDown: 'Nicht mein Ding', rateUp: 'Gefällt mir', rateLove: 'Lieben', rateClear: 'Bewertung entfernt',
            rateStat: '{p} % gefällt das', rateStatOne: '{n} Bewertung', rateStatMany: '{n} Bewertungen'
        },
        en: {
            search: 'Search', home: 'Home', favorites: 'Favorites', more: 'More',
            play: 'Play', resume: 'Resume', info: 'More info',
            season: 'Season', seasons: 'Seasons', min: 'min', h: 'h',
            slide: 'Title', episode: 'Episode',
            continueWatching: 'Continue watching', nextEpisode: 'Next episode', newEpisode: 'New episode',
            left: 'left', top10: 'Top 10', top10latest: 'New here', top10rating: 'Top rated',
            top10played: 'Most watched', prev: 'Previous', next: 'Next', trailer: 'Trailer',
            sound: 'Sound on/off', episodes: 'Episodes', specials: 'Specials', playEp: 'play', resumeEp: 'Resume',
            watched: 'Watched',
            sleep: 'Sleep timer', sleepOff: 'Off', sleepEp: 'End of episode', sleepTrack: 'End of track', sleepMin: 'minutes',
            sleepDone: 'Sleep timer: playback paused', sleepSet: 'Sleep timer on',
            upNextOther: 'Up next', upNextHide: 'Hide',
            rateDown: 'Not for me', rateUp: 'I like this', rateLove: 'Love this', rateClear: 'Rating removed',
            rateStat: '{p}% like this', rateStatOne: '{n} rating', rateStatMany: '{n} ratings'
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

    /* Small local cache: lets Nocturne show the last known config, menu, spotlight and rows right away while
       the fresh data loads in the background (like streaming apps do). Per server, cleared on a new version. */
    const store = {
        key: k => `nocturne-cache:${k}`,
        get(k) {
            try {
                const v = JSON.parse(localStorage.getItem(store.key(k)) || 'null');
                return v && v.ver === VERSION ? v.data : null;
            } catch { return null; }
        },
        set(k, data) {
            try { localStorage.setItem(store.key(k), JSON.stringify({ ver: VERSION, at: Date.now(), data })); } catch { /* full or blocked */ }
        }
    };
    const serverKey = () => { try { return window.ApiClient?.serverId?.() || ''; } catch { return ''; } };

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

    async function fetchConfig() {
        try {
            const url = api() ? api().getUrl('Nocturne/Config') : '../Nocturne/Config';
            const res = await fetch(url, { cache: 'no-store' });
            if (res.ok) {
                const fresh = { ...DEFAULTS, ...lowerFirstKeys(await res.json()) };
                store.set(`config:${serverKey()}`, fresh);
                return fresh;
            }
        } catch (e) {
            console.warn('[Nocturne] could not load config', e);
        }
        return null;
    }

    // With a cached config Nocturne starts at once and takes the fresh one when it arrives.
    async function loadConfig() {
        const cached = store.get(`config:${serverKey()}`);
        const fresh = fetchConfig();
        if (cached) {
            config = cached;
            fresh.then(c => {
                if (!c) return;
                const changed = JSON.stringify(c) !== JSON.stringify(config);
                config = c;
                if (reloadIfOutdated()) return;
                if (changed) { applyConfig(); loadModules(); views = null; hero.items = null; rows.stale = true; schedule(); }
            });
        } else {
            config = (await fresh) || { ...DEFAULTS };
        }
        applyConfig();
    }

    function applyConfig() {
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
        const key = `views:${serverKey()}:${uid}`;
        const slim = list => list.map(v => ({ Id: v.Id, Name: v.Name, CollectionType: v.CollectionType, Type: v.Type }));
        const fetching = api().getUserViews({}, uid)
            .then(res => {
                const fresh = slim(res?.Items || []);
                store.set(key, fresh);
                const changed = JSON.stringify(fresh) !== JSON.stringify(views);
                views = fresh;
                viewsUser = uid;
                if (changed) schedule();
                return views;
            });
        const cached = store.get(key);
        if (cached) {
            views = cached;
            viewsUser = uid;
            fetching.catch(() => { /* keep the cached menu */ });
            return views;
        }
        viewsLoading = fetching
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

    // Header height as a CSS variable; a ResizeObserver keeps it current without measuring on every DOM change.
    let headerEl = null;
    let headerObs = null;
    function measureHeader() {
        const h = document.querySelector('header.MuiAppBar-root');
        if (!h || h === headerEl) return;
        headerEl = h;
        const set = height => html.style.setProperty('--nt-header-h', `${Math.round(height)}px`);
        if (!('ResizeObserver' in window)) { set(h.getBoundingClientRect().height); headerEl = null; return; }
        headerObs?.disconnect();
        headerObs = new ResizeObserver(entries => set(entries[0].target.getBoundingClientRect().height));
        headerObs.observe(h);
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
        paused: false,
        trailer: null,      // { slide, el, kind, maxTimer }
        trailerWait: null,  // timeout before a trailer starts
        muted: true
    };

    function heroQuery() {
        const q = {
            IncludeItemTypes: config.heroItemTypes || 'Movie,Series',
            Recursive: true,
            ImageTypes: 'Backdrop',
            Fields: 'Overview,Genres,ProductionYear,OfficialRating,CommunityRating,RunTimeTicks,ChildCount,UserData,Taglines,RemoteTrailers,LocalTrailerCount',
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
        // Last session's spotlight shows at once; the new pick is fetched now and saved for the next start.
        const key = `hero:${serverKey()}:${uid}:${JSON.stringify([heroQuery(), config.heroCollectionName])}`;
        const cached = store.get(key);
        if (cached?.length) {
            hero.items = cached;
            hero.itemsUser = uid;
            fetchHeroItems(uid).then(items => { if (items.length) store.set(key, items); }).catch(() => { /* ignore */ });
            return hero.items;
        }
        hero.loading = fetchHeroItems(uid).then(items => {
            hero.items = items;
            hero.itemsUser = uid;
            store.set(key, items);
            return items;
        }).catch(e => {
            console.warn('[Nocturne] hero items failed', e);
            return [];
        }).finally(() => { hero.loading = null; });
        return hero.loading;
    }

    function fetchHeroItems(uid) {
        return (async () => {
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
            return (res?.Items || []).filter(i => i.BackdropImageTags?.length);
        })();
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
        const tag = item.BackdropImageTags[0];
        const backdrop = imageUrl(item.Id, 'Backdrop/0', { maxWidth: heroImageWidth(), quality: 90, tag });
        // The blurred copy behind it needs only a tiny picture: same look, a fraction of the memory
        const blur = imageUrl(item.Id, 'Backdrop/0', { maxWidth: 240, quality: 60, tag });
        const logoTag = item.ImageTags?.Logo;
        const title = logoTag
            ? `<h2 class="nt-hero-title nt-hero-title-logo"><img src="${esc(imageUrl(item.Id, 'Logo', { maxWidth: 700, quality: 90, tag: logoTag }))}" alt="${esc(item.Name)}" draggable="false"></h2>`
            : `<h2 class="nt-hero-title">${esc(item.Name)}</h2>`;
        const resume = item.UserData?.PlaybackPositionTicks > 0;
        const overview = item.Overview || (item.Taglines && item.Taglines[0]) || '';
        return `
        <div class="nt-slide${i === hero.index ? ' is-active' : ''}" data-index="${i}" aria-roledescription="slide" aria-label="${esc(t('slide'))} ${i + 1}">
            <div class="nt-slide-media" data-src="${esc(backdrop)}" data-blur="${esc(blur)}">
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

    // Backdrop only as wide as the screen can show (a phone does not need 1920 px), in steps for the image cache.
    function heroImageWidth() {
        // Longest screen side: on a phone held upright the picture is cropped to the height ("cover")
        const px = Math.max(window.screen?.width || 0, window.screen?.height || 0, window.innerWidth) * Math.min(window.devicePixelRatio || 1, 2);
        return Math.min(1920, Math.max(640, Math.ceil(px / 320) * 320));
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
        const css = u => `url("${u.replace(/"/g, '%22')}")`;
        media.querySelector('.nt-slide-blur').style.backgroundImage = css(media.dataset.blur || src);
        media.querySelector('.nt-slide-img').style.backgroundImage = css(src);
    }

    function buildHero(items) {
        const el = document.createElement('section');
        el.className = 'nt-hero';
        el.setAttribute('aria-roledescription', 'carousel');
        el.style.setProperty('--nt-interval', `${Math.max(3, parseInt(config.heroInterval, 10) || 9)}s`);
        el.innerHTML = `
            <div class="nt-hero-slides">${items.map(slideHtml).join('')}</div>
            <button type="button" class="nt-hero-sound" hidden aria-label="${esc(t('sound'))}" title="${esc(t('sound'))}"></button>
            ${items.length > 1 ? `
            <div class="nt-hero-dots" role="tablist">
                ${items.map((it, i) => `<button type="button" class="nt-hero-dot${i === hero.index ? ' is-active' : ''}" data-index="${i}" role="tab" aria-label="${esc(it.Name)}"><span></span></button>`).join('')}
            </div>` : ''}`;

        el.addEventListener('keydown', e => {
            if (e.target.closest('.nt-hero-actions')) return;
            if (e.key === 'ArrowLeft') { go(hero.index - 1, true); e.preventDefault(); }
            if (e.key === 'ArrowRight') { go(hero.index + 1, true); e.preventDefault(); }
        });
        el.querySelector('.nt-hero-sound').addEventListener('click', () => setMuted(!hero.muted));
        // Trailers only while the hero is on screen
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(entries => {
                const visible = entries[0].isIntersecting;
                hero.visible = visible;
                if (!visible) stopTrailer();
                else if (!hero.trailer) scheduleTrailer();
            }, { threshold: 0.4 }).observe(el);
        }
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
        stopTrailer();
        scheduleTrailer();
        if (user) restartTimer();
    }

    /* Trailers: after a few seconds on a slide the trailer fades in (muted). */

    const TRAILER_DELAY = 4000;
    const TRAILER_MAX = 75000;

    function trailersAllowed() {
        return config.heroTrailers && (isWide() || config.heroTrailersMobile) && !document.hidden && hero.visible !== false
            && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
            && !(navigator.connection && navigator.connection.saveData);
    }

    function youTubeId(url) {
        const m = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i.exec(url || '');
        return m ? m[1] : null;
    }

    function scheduleTrailer() {
        clearTimeout(hero.trailerWait);
        if (!trailersAllowed()) return;
        const index = hero.index;
        hero.trailerWait = setTimeout(() => {
            if (hero.index === index && hero.el && document.contains(hero.el)) startTrailer(index);
        }, TRAILER_DELAY);
    }

    async function startTrailer(index) {
        const item = hero.items?.[index];
        const slide = hero.el?.querySelectorAll('.nt-slide')[index];
        if (!item || !slide || hero.trailer) return;
        const media = slide.querySelector('.nt-slide-media');

        let localId = null;
        if (item.LocalTrailerCount > 0) {
            try {
                const list = await getJson(`Users/${userId()}/Items/${item.Id}/LocalTrailers`);
                localId = list?.[0]?.Id || null;
            } catch { /* fall back to YouTube */ }
        }
        if (hero.index !== index || hero.trailer) return;

        const yt = config.heroYouTubeTrailers ? (item.RemoteTrailers || []).map(r => youTubeId(r.Url)).find(Boolean) : null;
        if (!localId && !yt) return;

        const done = () => {
            if (hero.trailer?.slide === slide) { stopTrailer(); go(hero.index + 1, true); }
        };
        const show = () => {
            if (hero.trailer?.slide !== slide) return;
            slide.classList.add('is-trailer');
            hero.el.classList.add('has-trailer');
        };

        let el;
        if (localId) {
            el = document.createElement('video');
            el.className = 'nt-slide-video';
            el.muted = hero.muted;
            el.playsInline = true;
            el.autoplay = true;
            el.preload = 'auto';
            el.src = api().getUrl(`Videos/${localId}/stream`, { static: true, api_key: api().accessToken() });
            el.addEventListener('playing', show, { once: true });
            el.addEventListener('ended', done);
            el.addEventListener('error', () => { if (hero.trailer?.el === el) stopTrailer(); });
        } else {
            el = document.createElement('iframe');
            el.className = 'nt-slide-video nt-slide-yt';
            el.allow = 'autoplay; encrypted-media; picture-in-picture';
            el.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube refuses embeds without a referrer (error 153)
            el.setAttribute('tabindex', '-1');
            el.setAttribute('aria-hidden', 'true');
            el.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=${hero.muted ? 1 : 0}&controls=0&disablekb=1`
                + `&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&fs=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
            // Only fade in once the player reports "playing"; errors and "not embeddable" stay invisible.
            const onMsg = e => {
                if (e.source !== el.contentWindow || !/youtube/.test(e.origin)) return;
                let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
                const state = d?.info?.playerState ?? (d?.event === 'onStateChange' ? d.info : undefined);
                if (state === 1) show();
                if (state === 0) done();
                if (d?.event === 'onError') { if (hero.trailer?.el === el) stopTrailer(); }
            };
            window.addEventListener('message', onMsg);
            el.addEventListener('load', () => {
                el.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
            }, { once: true });
            el._ntCleanup = () => window.removeEventListener('message', onMsg);
        }
        hero.trailer = { slide, el, kind: localId ? 'local' : 'yt', maxTimer: setTimeout(done, TRAILER_MAX) };
        media.appendChild(el);
        updateSoundButton();
    }

    function stopTrailer() {
        clearTimeout(hero.trailerWait);
        const tr = hero.trailer;
        if (!tr) return;
        hero.trailer = null;
        clearTimeout(tr.maxTimer);
        tr.slide.classList.remove('is-trailer');
        hero.el?.classList.remove('has-trailer');
        if (tr.el.tagName === 'VIDEO') { try { tr.el.pause(); tr.el.removeAttribute('src'); tr.el.load(); } catch { /* ignore */ } }
        tr.el._ntCleanup?.();
        setTimeout(() => tr.el.remove(), 500);
        updateSoundButton();
    }

    function setMuted(muted) {
        hero.muted = muted;
        const tr = hero.trailer;
        if (!tr) return;
        if (tr.kind === 'local') tr.el.muted = muted;
        else tr.el.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] }), '*');
        updateSoundButton();
    }

    function updateSoundButton() {
        const b = hero.el?.querySelector('.nt-hero-sound');
        if (!b) return;
        b.hidden = !hero.trailer;
        b.innerHTML = ic(hero.muted ? 'volume_off' : 'volume_up');
        b.setAttribute('aria-pressed', hero.muted ? 'false' : 'true');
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
            if (hero.paused || document.hidden || hero.trailer) return;
            go(hero.index + 1, false);
        }, ms);
    }

    function bleedHero() {
        const el = hero.el;
        if (!el || !document.contains(el)) return;
        // Pull the hero to the very top-left edge of the viewport (under the transparent app bar and the rail).
        // Measured once and corrected from the current margins, so an unchanged hero costs no extra layout.
        const r = el.getBoundingClientRect();
        const top = Math.round(r.top + window.scrollY);
        const left = Math.round(r.left);
        const width = document.documentElement.clientWidth;
        if (top === 0 && left === 0 && Math.round(r.width) === width) return;
        el.style.marginTop = `${(parseFloat(el.style.marginTop) || 0) - top}px`;
        el.style.marginLeft = `${(parseFloat(el.style.marginLeft) || 0) - left}px`;
        el.style.width = `${width}px`;
    }

    function isHomeTab() {
        const p = routePath();
        return (p === '/home' || p === '/') && routeParams().get('tab') !== '1';
    }

    async function updateHero() {
        const homeTab = document.querySelector('#indexPage #homeTab');
        const want = config.heroEnabled && !!userId() && !!homeTab && isHomeTab() && navAllowedHere();
        html.classList.toggle('nt-hero-on', want);
        if (!want) { stopTrailer(); return; }
        if (homeTab.querySelector(':scope > .nt-hero')) {
            // Measure again only when something that moves the hero changed (window, rail, header, page shown)
            const key = `${window.innerWidth}x${window.innerHeight}|${html.className}|${html.style.getPropertyValue('--nt-header-h')}|${viewShows}`;
            if (key !== hero.bleedKey) { hero.bleedKey = key; bleedHero(); }
            return;
        }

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
    /* Home rows: Continue watching (landscape) and Top 10                 */
    /* ------------------------------------------------------------------ */

    const rows = { user: null, stale: true, loading: null, data: null, rev: null };

    function getJson(path, params) {
        return api().getJSON(api().getUrl(path, params));
    }

    function remainingText(item) {
        const total = item.RunTimeTicks || 0;
        const pos = item.UserData?.PlaybackPositionTicks || 0;
        if (!total || !pos) return item.RunTimeTicks ? formatRuntime(item.RunTimeTicks) : '';
        const mins = Math.max(1, Math.round((total - pos) / 600000000));
        return lang() === 'de' ? `${t('left')} ${formatRuntime(mins * 600000000)}` : `${formatRuntime(mins * 600000000)} ${t('left')}`;
    }

    function episodeLabel(item) {
        const se = [item.ParentIndexNumber != null ? `S${item.ParentIndexNumber}` : '', item.IndexNumber != null ? `${t('episode').charAt(0)}${item.IndexNumber}` : '']
            .filter(Boolean).join(' · ');
        return se ? `${se} · ${item.Name}` : item.Name;
    }

    // Landscape picture for a card: episode still, else the series' artwork; movies use their backdrop.
    function wideImage(item, width) {
        const p = { maxWidth: width, quality: 85 };
        if (item.Type === 'Episode') {
            if (item.ImageTags?.Primary) return imageUrl(item.Id, 'Primary', { ...p, tag: item.ImageTags.Primary });
            if (item.ParentBackdropItemId && item.ParentBackdropImageTags?.length) {
                return imageUrl(item.ParentBackdropItemId, 'Backdrop/0', { ...p, tag: item.ParentBackdropImageTags[0] });
            }
            if (item.ParentThumbItemId) return imageUrl(item.ParentThumbItemId, 'Thumb', { ...p, tag: item.ParentThumbImageTag });
            if (item.SeriesId && item.SeriesPrimaryImageTag) return imageUrl(item.SeriesId, 'Primary', { ...p, tag: item.SeriesPrimaryImageTag });
        }
        if (item.BackdropImageTags?.length) return imageUrl(item.Id, 'Backdrop/0', { ...p, tag: item.BackdropImageTags[0] });
        if (item.ImageTags?.Thumb) return imageUrl(item.Id, 'Thumb', { ...p, tag: item.ImageTags.Thumb });
        if (item.ImageTags?.Primary) return imageUrl(item.Id, 'Primary', { ...p, tag: item.ImageTags.Primary });
        return '';
    }

    function logoFor(item) {
        if (item.ImageTags?.Logo) return { id: item.Id, tag: item.ImageTags.Logo };
        if (item.ParentLogoItemId && item.ParentLogoImageTag) return { id: item.ParentLogoItemId, tag: item.ParentLogoImageTag };
        return null;
    }

    function playAttrs(item, action) {
        const serverId = item.ServerId || api().serverId();
        return `data-action="${action}" data-id="${esc(item.Id)}" data-serverid="${esc(serverId)}" data-type="${esc(item.Type)}"`
            + ` data-isfolder="${item.IsFolder ? 'true' : 'false'}" data-mediatype="${esc(item.MediaType || 'Video')}"`
            + ` data-positionticks="${esc(item.UserData?.PlaybackPositionTicks || 0)}"`;
    }

    function detailsHref(id, serverId) {
        return `#/details?id=${esc(id)}&serverId=${esc(serverId || api().serverId())}`;
    }

    function continueCardHtml(entry) {
        const item = entry.item;
        const isEp = item.Type === 'Episode';
        const pct = Math.min(100, Math.max(0, item.UserData?.PlayedPercentage || 0));
        const img = wideImage(item, 720);
        const logo = logoFor(item);
        const badge = entry.next ? `<span class="nt-card-badge">${t('nextEpisode')}</span>` : '';
        const title = isEp ? (item.SeriesName || item.Name) : item.Name;
        const sub = isEp ? episodeLabel(item) : (item.ProductionYear || '');
        return `
        <div class="nt-card nt-card-wide">
            <button type="button" class="nt-card-media itemAction" ${playAttrs(item, entry.next ? 'play' : 'resume')} aria-label="${esc(title)}">
                <span class="nt-card-img"${img ? ` style="background-image:url('${esc(img)}')"` : ''}></span>
                <span class="nt-card-shade"></span>
                ${logo ? `<img class="nt-card-logo" loading="lazy" src="${esc(imageUrl(logo.id, 'Logo', { maxWidth: 320, quality: 90, tag: logo.tag }))}" alt="">` : ''}
                ${badge}
                <span class="nt-card-play">${ic('play')}</span>
                ${pct > 0 ? `<span class="nt-progress"><span style="width:${pct.toFixed(1)}%"></span></span>` : ''}
            </button>
            <a class="nt-card-text" href="${detailsHref(isEp && item.SeriesId ? item.SeriesId : item.Id, item.ServerId)}">
                <span class="nt-card-title">${esc(title)}</span>
                <span class="nt-card-sub">${esc(sub)}</span>
            </a>
            <span class="nt-card-meta">${esc(entry.next ? (item.RunTimeTicks ? formatRuntime(item.RunTimeTicks) : '') : remainingText(item))}</span>
        </div>`;
    }

    function topCardHtml(item, i) {
        const tag = item.ImageTags?.Primary;
        const img = tag ? imageUrl(item.Id, 'Primary', { maxWidth: 400, quality: 85, tag }) : '';
        return `
        <a class="nt-top" href="${detailsHref(item.Id, item.ServerId)}" title="${esc(item.Name)}">
            <span class="nt-top-num" aria-hidden="true">${i + 1}</span>
            <span class="nt-top-poster"${img ? ` style="background-image:url('${esc(img)}')"` : ''}>${img ? '' : `<span>${esc(item.Name)}</span>`}</span>
        </a>`;
    }

    function rowHtml(key, title, cards) {
        return `
        <section class="nt-row nt-row-${key}" data-row="${key}">
            <div class="nt-row-head">
                <h2 class="nt-row-title">${title}</h2>
                <div class="nt-row-nav">
                    <button type="button" class="nt-row-btn" data-dir="-1" aria-label="${esc(t('prev'))}">${ic('chevron_left')}</button>
                    <button type="button" class="nt-row-btn" data-dir="1" aria-label="${esc(t('next'))}">${ic('chevron_right')}</button>
                </div>
            </div>
            <div class="nt-row-scroller" is="emby-itemscontainer">${cards}</div>
        </section>`;
    }

    const LIST_FIELDS = 'PrimaryImageAspectRatio,Overview';
    const LIST_IMAGES = 'Primary,Backdrop,Thumb,Logo';

    async function loadContinue(uid) {
        const common = { userId: uid, Fields: LIST_FIELDS, EnableImageTypes: LIST_IMAGES, ImageTypeLimit: 1 };
        const [resume, next] = await Promise.all([
            getJson('UserItems/Resume', { ...common, Limit: 16, MediaTypes: 'Video' }).catch(() => null),
            getJson('Shows/NextUp', { ...common, Limit: 16, EnableResumable: false, EnableRewatching: false, DisableFirstEpisode: true }).catch(() => null)
        ]);
        const out = [];
        const series = new Set();
        (resume?.Items || []).forEach(item => {
            out.push({ item, next: false });
            if (item.SeriesId) series.add(item.SeriesId);
        });
        (next?.Items || []).forEach(item => {
            if (item.SeriesId && series.has(item.SeriesId)) return;
            series.add(item.SeriesId);
            out.push({ item, next: true });
        });
        return out.slice(0, 20);
    }

    async function loadTop10(uid) {
        const types = config.top10ItemTypes || 'Movie,Series';
        const base = { userId: uid, Recursive: true, IncludeItemTypes: types, Fields: 'PrimaryImageAspectRatio', EnableImageTypes: 'Primary', ImageTypeLimit: 1 };
        if (config.top10Source === 'played') {
            const ids = await getJson('Nocturne/TopPlayed', { types }).catch(() => []);
            if (!ids?.length) return [];
            const res = await getJson(`Users/${uid}/Items`, { ...base, Ids: ids.join(',') });
            const byId = new Map((res?.Items || []).map(i => [i.Id, i]));
            return ids.map(id => byId.get(id)).filter(Boolean).slice(0, 10);
        }
        const q = config.top10Source === 'rating'
            ? { SortBy: 'CommunityRating,SortName', SortOrder: 'Descending' }
            : { SortBy: 'DateCreated,SortName', SortOrder: 'Descending' };
        if (types.includes('Series') && config.top10Source !== 'rating') q.SortBy = 'DateLastContentAdded,DateCreated';
        const res = await getJson(`Users/${uid}/Items`, { ...base, ...q, Limit: 10, HasPrimaryImage: true });
        return res?.Items || [];
    }

    function bindRow(el) {
        if (el.dataset.bound) return;
        el.dataset.bound = '1';
        el.addEventListener('click', e => {
            const b = e.target.closest('.nt-row-btn');
            if (!b) return;
            const sc = b.closest('.nt-row').querySelector('.nt-row-scroller');
            sc.scrollBy({ left: parseInt(b.dataset.dir, 10) * sc.clientWidth * 0.85, behavior: 'smooth' });
        });
    }

    function rowsWanted() {
        return (config.continueEnabled || config.top10Enabled) && !!userId() && isHomeTab() && navAllowedHere();
    }

    async function updateRows() {
        const tab = document.querySelector('#indexPage #homeTab');
        const want = !!tab && rowsWanted();
        html.classList.toggle('nt-continue-on', want && !!config.continueEnabled);
        if (!want) return;

        const sections = tab.querySelector('.homeSectionsContainer');
        let host = tab.querySelector(':scope > .nt-rows');
        if (!host) {
            host = document.createElement('div');
            host.className = 'nt-rows';
            tab.insertBefore(host, sections || null);
            bindRow(host);
        } else if (sections && host.nextElementSibling !== sections) {
            tab.insertBefore(host, sections);
        }

        const uid = userId();
        if (rows.user !== uid) { host.innerHTML = ''; }
        loadRows(uid);
        if (rows.data && host.dataset.rendered !== rows.rev) renderRows(host, rows.data);
    }

    // Fetches the rows (also before the home page exists); the last known rows are shown meanwhile.
    function loadRows(uid) {
        if (!uid) return;
        const key = `rows:${serverKey()}:${uid}:${config.continueEnabled}:${config.top10Enabled}:${config.top10Source}:${config.top10ItemTypes}`;
        if (rows.user !== uid) {
            rows.user = uid; rows.stale = true;
            rows.data = store.get(key);
            rows.rev = rows.data ? 'cache' : null;
        }
        if (!rows.stale || rows.loading) return;
        rows.stale = false;
        rows.at = Date.now();
        rows.loading = Promise.all([
            config.continueEnabled ? loadContinue(uid).catch(e => { console.warn('[Nocturne] continue failed', e); return []; }) : [],
            config.top10Enabled ? loadTop10(uid).catch(e => { console.warn('[Nocturne] top 10 failed', e); return []; }) : []
        ]).then(([cont, top]) => {
            if (rows.user !== uid) return;
            const data = { cont, top };
            const same = JSON.stringify(data) === JSON.stringify(rows.data);
            store.set(key, data);
            if (same) return;
            rows.data = data;
            rows.rev = String(Date.now());
            const h = document.querySelector('#indexPage #homeTab > .nt-rows');
            if (h) renderRows(h, rows.data);
        }).finally(() => { rows.loading = null; });
    }

    function renderRows(host, data) {
        let out = '';
        if (data.cont?.length) out += rowHtml('continue', esc(t('continueWatching')), data.cont.map(continueCardHtml).join(''));
        if (data.top?.length) {
            const sub = t(config.top10Source === 'rating' ? 'top10rating' : config.top10Source === 'played' ? 'top10played' : 'top10latest');
            out += rowHtml('top10', `<span class="nt-top10-mark">${esc(t('top10'))}</span> ${esc(sub)}`, data.top.map(topCardHtml).join(''));
        }
        host.innerHTML = out;
        host.dataset.rendered = rows.rev || '';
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
    /* Details page: labelled buttons, season tabs + episode list          */
    /* ------------------------------------------------------------------ */

    const details = { item: null, itemId: null, loading: null, eps: {} };

    function seLabel(ep) {
        return [ep.ParentIndexNumber != null ? `S${ep.ParentIndexNumber}` : '', ep.IndexNumber != null ? `${t('episode').charAt(0)}${ep.IndexNumber}` : '']
            .filter(Boolean).join(' ');
    }

    async function loadDetailItem(id) {
        if (details.itemId === id && details.item) return details.item;
        if (details.itemId === id && details.loading) return details.loading;
        details.itemId = id;
        details.item = null;
        details.loading = (async () => {
            const uid = userId();
            const item = await api().getItem(uid, id);
            if (item?.Type === 'Series') {
                const next = await getJson('Shows/NextUp', { userId: uid, seriesId: id, Limit: 1, EnableResumable: true, DisableFirstEpisode: false, Fields: 'PrimaryImageAspectRatio' }).catch(() => null);
                item.ntNext = next?.Items?.[0] || null;
            }
            if (details.itemId === id) details.item = item;
            return item;
        })().catch(e => { console.warn('[Nocturne] details failed', e); return null; })
            .finally(() => { details.loading = null; });
        return details.loading;
    }

    function setButtonLabel(btn, text) {
        if (!btn) return;
        const content = btn.querySelector('.detailButton-content') || btn;
        let l = content.querySelector('.nt-detail-label');
        if (!l) {
            l = document.createElement('span');
            l.className = 'nt-detail-label';
            content.appendChild(l);
        }
        if (l.textContent !== text) l.textContent = text;
        btn.classList.add('nt-has-label');
    }

    function playLabel(item) {
        if (item.Type === 'Series') {
            const n = item.ntNext;
            if (!n) return t('play');
            return `${n.UserData?.PlaybackPositionTicks > 0 ? t('resume') : t('play')} · ${seLabel(n)}`;
        }
        return item.UserData?.PlaybackPositionTicks > 0 ? t('resume') : t('play');
    }

    function episodeRowHtml(ep) {
        const img = wideImage(ep, 480);
        const pct = ep.UserData?.PlayedPercentage || 0;
        const played = !!ep.UserData?.Played;
        const resume = ep.UserData?.PlaybackPositionTicks > 0;
        const meta = [];
        if (ep.RunTimeTicks) meta.push(resume ? remainingText(ep) : formatRuntime(ep.RunTimeTicks));
        if (ep.PremiereDate) {
            try { meta.push(new Date(ep.PremiereDate).toLocaleDateString(lang() === 'de' ? 'de-DE' : undefined, { day: 'numeric', month: 'short', year: 'numeric' })); } catch { /* ignore */ }
        }
        return `
        <div class="nt-ep${played ? ' is-played' : ''}">
            <button type="button" class="nt-ep-thumb itemAction" ${playAttrs(ep, resume ? 'resume' : 'play')} aria-label="${esc(ep.Name)}">
                <span class="nt-card-img"${img ? ` style="background-image:url('${esc(img)}')"` : ''}></span>
                <span class="nt-card-play">${ic('play')}</span>
                ${pct > 0 && !played ? `<span class="nt-progress"><span style="width:${pct.toFixed(1)}%"></span></span>` : ''}
                ${played ? `<span class="nt-ep-check" title="${esc(t('watched'))}">${ic('check')}</span>` : ''}
            </button>
            <div class="nt-ep-body">
                <a class="nt-ep-title" href="${detailsHref(ep.Id, ep.ServerId)}">${ep.IndexNumber != null ? `<span class="nt-ep-num">${esc(ep.IndexNumber)}.</span> ` : ''}${esc(ep.Name)}</a>
                <div class="nt-ep-meta">${meta.map(esc).join('<span class="nt-dot" aria-hidden="true"></span>')}</div>
                ${ep.Overview ? `<p class="nt-ep-overview">${esc(ep.Overview)}</p>` : ''}
            </div>
        </div>`;
    }

    async function renderSeason(section, seriesId, seasonId) {
        section.querySelectorAll('.nt-season-tab').forEach(b => b.classList.toggle('is-active', b.dataset.season === seasonId));
        const list = section.querySelector('.nt-ep-list');
        const key = seriesId + ':' + seasonId;
        section.dataset.season = seasonId;
        let eps = details.eps[key];
        if (!eps) {
            list.classList.add('is-loading');
            const res = await getJson(`Shows/${seriesId}/Episodes`, {
                userId: userId(), seasonId, Fields: 'Overview,PrimaryImageAspectRatio',
                EnableImageTypes: 'Primary,Thumb,Backdrop', ImageTypeLimit: 1
            }).catch(() => null);
            eps = details.eps[key] = res?.Items || [];
        }
        if (section.dataset.season !== seasonId) return;
        list.classList.remove('is-loading');
        list.innerHTML = eps.map(episodeRowHtml).join('');
    }

    async function ensureEpisodes(page, item) {
        if (item.Type !== 'Series') { page.querySelector('.nt-episodes')?.remove(); return; }
        let section = page.querySelector('.nt-episodes');
        if (section && section.dataset.series === item.Id) return;
        section?.remove();
        const anchor = page.querySelector('#childrenCollapsible');
        if (!anchor) return;
        section = document.createElement('section');
        section.className = 'nt-episodes verticalSection detailVerticalSection';
        section.dataset.series = item.Id;
        anchor.parentNode.insertBefore(section, anchor);

        const seasons = (await getJson(`Shows/${item.Id}/Seasons`, { userId: userId(), Fields: 'PrimaryImageAspectRatio' }).catch(() => null))?.Items || [];
        if (!seasons.length || section.dataset.series !== item.Id) { section.remove(); return; }
        const current = item.ntNext?.SeasonId && seasons.some(x => x.Id === item.ntNext.SeasonId)
            ? item.ntNext.SeasonId
            : (seasons.find(x => !x.UserData?.Played) || seasons[0]).Id;
        section.innerHTML = `
            <div class="nt-season-tabs" role="tablist">
                ${seasons.map(x => `<button type="button" role="tab" class="nt-season-tab" data-season="${esc(x.Id)}">${esc(x.IndexNumber === 0 ? t('specials') : x.Name)}</button>`).join('')}
            </div>
            <div class="nt-ep-list" is="emby-itemscontainer"></div>`;
        section.querySelector('.nt-season-tabs').addEventListener('click', e => {
            const b = e.target.closest('.nt-season-tab');
            if (b) renderSeason(section, item.Id, b.dataset.season);
        });
        page.classList.add('nt-has-episodes');
        await renderSeason(section, item.Id, current);
        const activeTab = section.querySelector('.nt-season-tab.is-active');
        const tabs = activeTab?.parentElement;
        if (activeTab && tabs) tabs.scrollLeft = activeTab.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2;
    }

    async function updateDetails() {
        html.classList.toggle('nt-details-on', !!config.detailsEnabled);
        if (!config.detailsEnabled || routePath() !== '/details') return;
        const page = document.querySelector('.itemDetailPage:not(.hide)');
        const id = routeParams().get('id');
        if (!page || !id || !userId()) return;
        const item = await loadDetailItem(id);
        if (!item || routeParams().get('id') !== id) return;
        page.dataset.ntType = item.Type;
        const info = page.querySelector('.detailRibbon .infoWrapper');
        const logo = logoFor(item);
        let logoEl = info?.querySelector('.nt-detail-logo');
        if (info && logo) {
            const src = imageUrl(logo.id, 'Logo', { maxWidth: 800, quality: 90, tag: logo.tag });
            if (!logoEl) {
                logoEl = document.createElement('img');
                logoEl.className = 'nt-detail-logo';
                logoEl.alt = '';
                info.insertBefore(logoEl, info.firstChild);
            }
            if (logoEl.getAttribute('src') !== src) logoEl.src = src;
        } else {
            logoEl?.remove();
        }
        if (info) {
            // Tagline + overview in the hero, like on the home page
            let ov = info.querySelector('.nt-detail-overview');
            if (!ov) {
                ov = document.createElement('div');
                ov.className = 'nt-detail-overview';
                info.appendChild(ov);
            }
            if (ov.dataset.id !== item.Id) {
                ov.dataset.id = item.Id;
                ov.textContent = '';
                const tagline = item.Taglines?.[0];
                const text = new DOMParser().parseFromString(item.Overview || '', 'text/html').body.textContent.trim();
                if (tagline) {
                    const p = document.createElement('p');
                    p.className = 'nt-detail-tagline';
                    p.textContent = tagline;
                    ov.appendChild(p);
                }
                if (text) {
                    const p = document.createElement('p');
                    p.className = 'nt-hero-overview nt-detail-text';
                    p.textContent = text;
                    p.title = text;
                    p.addEventListener('click', () => p.classList.toggle('is-open'));
                    ov.appendChild(p);
                }
            }
        }
        setButtonLabel(page.querySelector('.mainDetailButtons .btnPlay'), playLabel(item));
        setButtonLabel(page.querySelector('.mainDetailButtons .btnPlayTrailer'), t('trailer'));
        ensureEpisodes(page, item);
        updateDetailRating(page, item);
    }


    /* ------------------------------------------------------------------ */
    /* Ratings: not for me / like / love                                    */
    /* Stored in Jellyfin's own per-user rating (0–10), series for episodes */
    /* ------------------------------------------------------------------ */

    const RATE_VALUES = { down: 1, up: 8, love: 10 };
    const rating = { cache: new Map(), stats: new Map() };

    function rateLevel(value) {
        if (value == null) return null;
        if (value < 6.5) return 'down';
        return value < 9.5 ? 'up' : 'love';
    }

    // Episodes are rated for their series, like on the streaming services.
    function rateTarget(item) {
        if (!item) return null;
        if (item.Type === 'Episode' && item.SeriesId) return item.SeriesId;
        if (item.Type === 'Season' && item.SeriesId) return item.SeriesId;
        return item.Id;
    }

    async function getRating(targetId) {
        if (rating.cache.has(targetId)) return rating.cache.get(targetId);
        const data = await getJson(`UserItems/${targetId}/UserData`, { userId: userId() }).catch(() => null);
        const level = rateLevel(data?.Rating);
        rating.cache.set(targetId, level);
        return level;
    }

    async function getRatingStats(targetId, fresh) {
        if (!fresh && rating.stats.has(targetId)) return rating.stats.get(targetId);
        const s = await getJson(`Nocturne/Ratings/${targetId}`).catch(() => null);
        if (s) rating.stats.set(targetId, s);
        return s;
    }

    async function setRating(targetId, level) {
        const uid = userId();
        if (level) {
            await api().ajax({
                type: 'POST', url: api().getUrl(`UserItems/${targetId}/UserData`, { userId: uid }),
                data: JSON.stringify({ Rating: RATE_VALUES[level] }), contentType: 'application/json', dataType: 'json'
            });
        } else {
            await api().ajax({ type: 'DELETE', url: api().getUrl(`UserItems/${targetId}/Rating`, { userId: uid }), dataType: 'json' });
        }
        rating.cache.set(targetId, level);
        rating.stats.delete(targetId);
        document.querySelectorAll(`.nt-rate[data-target="${targetId}"]`).forEach(paintRate);
        document.dispatchEvent(new CustomEvent('nocturne-rated', { detail: { targetId, level } }));
        return level;
    }

    function rateButtonHtml(level) {
        const icon = { down: 'thumb_down', up: 'thumb_up', love: 'thumbs_love' }[level];
        const label = t({ down: 'rateDown', up: 'rateUp', love: 'rateLove' }[level]);
        return `<button type="button" class="nt-rate-btn" data-level="${level}" aria-label="${esc(label)}" title="${esc(label)}" aria-pressed="false">`
            + `<span class="nt-i nt-i-off" style="--nt-i: var(--nti-${icon.replace(/_/g, '-')})" aria-hidden="true"></span>`
            + `<span class="nt-i nt-i-on" style="--nt-i: var(--nti-${icon.replace(/_/g, '-')}-filled)" aria-hidden="true"></span></button>`;
    }

    function paintRate(el) {
        const level = rating.cache.get(el.dataset.target) ?? null;
        el.querySelectorAll('.nt-rate-btn').forEach(b => {
            const on = b.dataset.level === level;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        el.classList.toggle('is-rated', !!level);
    }

    /** A row of the three rating buttons for an item (series for episodes). Fills itself in. */
    function makeRateGroup(item, extraClass) {
        const target = rateTarget(item);
        const el = document.createElement('div');
        el.className = `nt-rate ${extraClass || ''}`.trim();
        el.dataset.target = target;
        el.setAttribute('role', 'group');
        el.innerHTML = ['down', 'up', 'love'].map(rateButtonHtml).join('');
        el.addEventListener('click', async e => {
            const b = e.target.closest('.nt-rate-btn');
            if (!b) return;
            e.preventDefault();
            e.stopPropagation();
            const level = b.dataset.level === rating.cache.get(target) ? null : b.dataset.level;
            b.classList.remove('is-pop');
            void b.offsetWidth;
            if (level) b.classList.add('is-pop');
            try { await setRating(target, level); } catch (err) { console.warn('[Nocturne] rating failed', err); }
        });
        getRating(target).then(() => paintRate(el));
        return el;
    }

    function statText(s) {
        if (!s?.Total) return '';
        const pct = Math.round(((s.Up + s.Love) / s.Total) * 100);
        const count = t(s.Total === 1 ? 'rateStatOne' : 'rateStatMany').replace('{n}', s.Total);
        return `${t('rateStat').replace('{p}', pct)} · ${count}`;
    }

    async function updateDetailRating(page, item) {
        const buttons = page.querySelector('.mainDetailButtons');
        if (!config.ratingsEnabled || !buttons) { page.querySelector('.nt-rate-detail')?.remove(); return; }
        const target = rateTarget(item);
        let group = page.querySelector('.nt-rate-detail');
        if (group && group.dataset.target !== target) { group.remove(); group = null; }
        if (!group) {
            group = makeRateGroup(item, 'nt-rate-detail');
            buttons.appendChild(group);
            const stat = document.createElement('div');
            stat.className = 'nt-rate-stat';
            group.appendChild(stat);
            const fill = fresh => getRatingStats(target, fresh).then(s => { stat.textContent = statText(s); });
            fill(false);
            document.addEventListener('nocturne-rated', e => { if (e.detail.targetId === target && document.contains(group)) fill(true); });
        }
    }

    /* ------------------------------------------------------------------ */
    /* Player: title / logo above the timeline                             */
    /* ------------------------------------------------------------------ */

    const osd = { id: null, loading: null };

    function playingItemId() {
        // Jellyfin keeps the playing item's id on its own rating button; the video address only has it
        // when the file is played directly (with HLS it is a blob: address).
        const own = document.querySelector('#videoOsdPage:not(.hide) .btnUserRating[data-id]')?.dataset.id;
        if (/^[0-9a-f]{32}$/i.test(own || '')) return own.toLowerCase();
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

    /* ------------------------------------------------------------------ */
    /* Login page: rotating backdrops from the library                      */
    /* ------------------------------------------------------------------ */

    const LOGIN_INTERVAL = 8000;
    const login = { items: null, loading: null, el: null, index: 0, timer: null };

    function loginBackdropUrl(entry) {
        return api().getUrl(`Items/${entry.Id}/Images/Backdrop/0`, { tag: entry.Tag, maxWidth: 1920, quality: 80 });
    }

    function showLoginSlide(i) {
        const el = login.el;
        if (!el || !login.items?.length) return;
        login.index = (i + login.items.length) % login.items.length;
        const url = loginBackdropUrl(login.items[login.index]);
        const img = new Image();
        img.onload = () => {
            if (login.el !== el) return;
            const slide = document.createElement('div');
            slide.className = 'nt-login-slide';
            slide.style.backgroundImage = `url("${url}")`;
            el.appendChild(slide);
            requestAnimationFrame(() => requestAnimationFrame(() => slide.classList.add('is-active')));
            const old = [...el.querySelectorAll('.nt-login-slide')].slice(0, -1);
            setTimeout(() => old.forEach(o => o.remove()), 2000);
            // preload the next one
            const next = login.items[(login.index + 1) % login.items.length];
            if (next) new Image().src = loginBackdropUrl(next);
        };
        img.src = url;
    }

    function stopLogin() {
        clearInterval(login.timer);
        login.timer = null;
        login.el?.remove();
        login.el = null;
        html.classList.remove('nt-login-bg-on');
    }

    function updateLogin() {
        const onLogin = /^\/(login|selectserver)/i.test(routePath());
        html.classList.toggle('nt-login', onLogin);
        if (!onLogin || !config.loginBackdrops || !api()) { stopLogin(); return; }
        if (login.el && document.contains(login.el)) return;
        if (login.items === null) {
            if (!login.loading) {
                login.loading = fetch(api().getUrl('Nocturne/LoginBackdrops'), { cache: 'no-store' })
                    .then(r => (r.ok ? r.json() : []))
                    .then(list => { login.items = Array.isArray(list) ? list : []; })
                    .catch(() => { login.items = []; })
                    .finally(() => { login.loading = null; schedule(); });
            }
            return;
        }
        if (!login.items.length) return;
        const el = document.createElement('div');
        el.id = 'nt-login-bg';
        el.setAttribute('aria-hidden', 'true');
        document.body.prepend(el);
        login.el = el;
        html.classList.add('nt-login-bg-on');
        showLoginSlide(Math.floor(Math.random() * login.items.length));
        clearInterval(login.timer);
        login.timer = setInterval(() => {
            if (!document.hidden) showLoginSlide(login.index + 1);
        }, LOGIN_INTERVAL);
    }

    /* ------------------------------------------------------------------ */
    /* Sleep timer (per device, lives as long as the page)                 */
    /* Works for video and for music / audiobooks. It is driven by the     */
    /* media element's own events as well as a timer, because phones       */
    /* throttle timers while the screen is locked.                         */
    /* ------------------------------------------------------------------ */

    const SLEEP_FADE = 20; // seconds of fading the volume before pausing
    const SLEEP_STEPS = [15, 30, 45, 60, 90];
    const sleep = { mode: null, endAt: 0, itemId: null, stopAt: null, timer: null, fading: null, menu: null, lastTick: 0 };

    // Hook for the optional background-audio module (nocturne-bgaudio.js): it can hand us the element that is really playing.
    const bridge = window.Nocturne = window.Nocturne || {};
    bridge.mediaOverride = bridge.mediaOverride || null;

    function sleepMedia() {
        const o = typeof bridge.mediaOverride === 'function' ? bridge.mediaOverride() : null;
        if (o) return o;
        const v = document.querySelector('video.htmlvideoplayer') || document.querySelector('.videoPlayerContainer video');
        if (v && (v.currentSrc || v.src)) return v;
        const a = document.querySelector('audio.mediaPlayerAudio');
        if (a && (a.currentSrc || a.src)) return a;
        return null;
    }

    function mediaItemId(el) {
        if (!el) return null;
        if (el.dataset?.ntItemId) return el.dataset.ntItemId;
        const m = /\/(?:videos|audio)\/([0-9a-f]{32})\//i.exec(el.currentSrc || el.src || '');
        return m ? m[1].toLowerCase() : null;
    }

    function sleepRemaining() {
        if (sleep.mode === 'time') return Math.max(0, (sleep.endAt - Date.now()) / 1000);
        if (sleep.mode === 'episode') {
            const m = sleepMedia();
            if (!m) return null;
            const offset = +(m.dataset?.ntOffset || 0);
            const pos = offset + m.currentTime;
            const dur = +(m.dataset?.ntDuration || 0) || m.duration;
            if (!isFinite(dur) || !dur) return null;
            const end = sleep.stopAt && sleep.stopAt < dur ? sleep.stopAt : dur;
            return Math.max(0, end - pos);
        }
        return null;
    }

    function fmtClock(sec) {
        sec = Math.ceil(sec);
        const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60;
        return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
    }

    function setSleep(mode, minutes) {
        restoreSleepVolume();
        clearInterval(sleep.timer);
        const media = sleepMedia();
        sleep.mode = mode;
        sleep.endAt = mode === 'time' ? Date.now() + minutes * 60000 : 0;
        sleep.itemId = mediaItemId(media);
        sleep.stopAt = null;
        if (mode === 'episode' && sleep.itemId && media?.tagName === 'VIDEO') {
            // Stop when the credits start, if the server knows where they are.
            getJson(`MediaSegments/${sleep.itemId}`, { includeSegmentTypes: 'Outro' })
                .then(r => {
                    const o = (r?.Items || []).find(x => x.Type === 'Outro');
                    if (o && sleep.mode === 'episode') sleep.stopAt = o.StartTicks / 1e7;
                })
                .catch(() => { /* no segments: stop at the very end */ });
        }
        if (mode) sleep.timer = setInterval(tickSleep, 500);
        closeSleepMenu();
        updateSleepButton();
    }

    function restoreSleepVolume() {
        if (sleep.fading && sleep.fading.el) {
            try { sleep.fading.el.volume = sleep.fading.volume; } catch { /* ignore */ }
        }
        sleep.fading = null;
    }

    function tickSleep() {
        if (!sleep.mode) return;
        sleep.lastTick = Date.now();
        const m = sleepMedia();
        if (!m) {
            // Player closed: nothing left to put to sleep.
            if (!/^\/(video|queue)/.test(routePath()) && !document.querySelector('.nowPlayingBar:not(.hide)')) setSleep(null);
            return;
        }
        // "End of episode / track": the next item already started → stop right away.
        const now = mediaItemId(m);
        if (sleep.mode === 'episode' && sleep.itemId && now && now !== sleep.itemId) {
            fireSleep(m);
            return;
        }
        if (sleep.mode === 'episode') document.querySelector('.upNextContainer:not(.hide) .btnHide')?.click();
        const left = sleepRemaining();
        if (left === null) return;
        if (left <= SLEEP_FADE && !m.paused) {
            if (!sleep.fading || sleep.fading.el !== m) sleep.fading = { el: m, volume: m.volume };
            m.volume = Math.max(0, sleep.fading.volume * (left / SLEEP_FADE));
        }
        if (left <= (sleep.mode === 'episode' ? 1.5 : 0.4)) fireSleep(m);
        updateSleepButton();
    }

    // Media events keep firing while sound plays with the screen locked, unlike throttled timers.
    function onMediaTick() {
        if (sleep.mode && Date.now() - sleep.lastTick > 400) tickSleep();
    }

    // After the timer fired, keep the next episode / track from starting.
    function guardSleep(itemId) {
        const until = Date.now() + 30000;
        const stopNext = () => {
            if (Date.now() > until || sleep.mode) return false;
            document.querySelector('.upNextContainer:not(.hide) .btnHide')?.click();
            const m = sleepMedia();
            const now = mediaItemId(m);
            if (m && now && now !== itemId && !m.paused) { m.pause(); return false; }
            return true;
        };
        const iv = setInterval(() => { if (!stopNext()) clearInterval(iv); }, 400);
        const onPlay = () => { if (!stopNext()) document.removeEventListener('playing', onPlay, true); };
        document.addEventListener('playing', onPlay, true);
        setTimeout(() => document.removeEventListener('playing', onPlay, true), 30000);
    }

    function fireSleep(m) {
        try { m.pause(); } catch { /* ignore */ }
        try { bridge.onSleep?.(m); } catch { /* ignore */ }
        guardSleep(mediaItemId(m));
        setTimeout(restoreSleepVolume, 300);
        clearInterval(sleep.timer);
        sleep.mode = null;
        updateSleepButton();
        showSleepToast(t('sleepDone'));
    }

    function showSleepToast(text) {
        document.querySelector('.nt-sleep-toast')?.remove();
        const el = document.createElement('div');
        el.className = 'nt-sleep-toast';
        el.innerHTML = `${ic('moon')}<span>${esc(text)}</span>`;
        document.body.appendChild(el);
        setTimeout(() => el.classList.add('is-out'), 4500);
        setTimeout(() => el.remove(), 5200);
    }

    function updateSleepButton() {
        const left = sleepRemaining();
        const text = !sleep.mode ? '' : sleep.mode === 'episode' && left === null ? '' : fmtClock(left);
        document.querySelectorAll('.btnNtSleep').forEach(btn => {
            btn.classList.toggle('is-active', !!sleep.mode);
            const badge = btn.querySelector('.nt-sleep-badge');
            if (badge && badge.textContent !== text) badge.textContent = text;
            btn.title = sleep.mode ? `${t('sleep')} · ${sleep.mode === 'episode' ? t('sleepEp') : text}` : t('sleep');
        });
    }

    function closeSleepMenu() {
        sleep.menu?.remove();
        sleep.menu = null;
        document.removeEventListener('pointerdown', onSleepOutside, true);
    }

    function onSleepOutside(e) {
        if (!sleep.menu?.contains(e.target) && !e.target.closest?.('.btnNtSleep')) closeSleepMenu();
    }

    function openSleepMenu(btn) {
        if (sleep.menu) { closeSleepMenu(); return; }
        const isAudio = sleepMedia()?.tagName === 'AUDIO' && !document.querySelector('#videoOsdPage:not(.hide)');
        const opts = [
            ...SLEEP_STEPS.map(m => ({ label: `${m} ${t('sleepMin')}`, mode: 'time', m, on: false })),
            { label: t(isAudio ? 'sleepTrack' : 'sleepEp'), mode: 'episode', on: sleep.mode === 'episode' },
            { label: t('sleepOff'), mode: null, on: !sleep.mode }
        ];
        const menu = document.createElement('div');
        menu.className = 'nt-sleep-menu';
        menu.setAttribute('role', 'menu');
        menu.innerHTML = `<div class="nt-sleep-title">${ic('moon')}<span>${esc(t('sleep'))}</span>`
            + (sleep.mode === 'time' ? `<span class="nt-sleep-left">${fmtClock(sleepRemaining())}</span>` : '') + '</div>'
            + opts.map((o, i) => `<button type="button" role="menuitemradio" aria-checked="${o.on}" class="nt-sleep-opt${o.on ? ' is-on' : ''}" data-i="${i}">`
                + `<span>${esc(o.label)}</span>${o.on ? ic('check') : ''}</button>`).join('');
        menu.addEventListener('click', e => {
            const b = e.target.closest('.nt-sleep-opt');
            if (!b) return;
            const o = opts[+b.dataset.i];
            setSleep(o.mode, o.m);
            if (o.mode) showSleepToast(`${t('sleepSet')} · ${o.label}`);
        });
        document.body.appendChild(menu);
        const r = btn.getBoundingClientRect();
        const above = r.top - 22;
        const below = window.innerHeight - r.bottom - 22;
        // Low screens (phone held sideways): two columns, so every option stays reachable
        if (menu.offsetHeight > Math.max(above, below)) menu.classList.add('is-grid');
        const w = menu.offsetWidth;
        const h = menu.offsetHeight;
        menu.style.left = `${Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`;
        if (above >= h || above >= below) {
            menu.style.bottom = `${window.innerHeight - r.top + 10}px`;
            menu.style.maxHeight = `${Math.max(above, 120)}px`;
        } else {
            menu.style.top = `${r.bottom + 10}px`;
            menu.style.maxHeight = `${Math.max(below, 120)}px`;
        }
        sleep.menu = menu;
        setTimeout(() => document.addEventListener('pointerdown', onSleepOutside, true));
        menu.querySelector('.nt-sleep-opt')?.focus({ preventScroll: true });
    }

    function makeSleepButton(extraClass) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btnNtSleep autoSize paper-icon-button-light ${extraClass || ''}`.trim();
        btn.setAttribute('aria-label', t('sleep'));
        btn.innerHTML = `<span class="xlargePaperIconButton nt-i" style="--nt-i: var(--nti-moon)" aria-hidden="true"></span><span class="nt-sleep-badge"></span>`;
        btn.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); openSleepMenu(btn); });
        return btn;
    }

    function updateSleep() {
        if (!config.sleepTimerEnabled) return;
        let added = false;
        // Video player
        const osdButtons = document.querySelector('#videoOsdPage:not(.hide) .videoOsdBottom .buttons');
        if (osdButtons && !osdButtons.querySelector('.btnNtSleep')) {
            const btn = makeSleepButton();
            const anchor = osdButtons.querySelector('.btnVideoOsdSettings') || osdButtons.querySelector('.volumeButtons');
            if (anchor) anchor.before(btn); else osdButtons.appendChild(btn);
            added = true;
        }
        // Mini player at the bottom (music, audiobooks)
        const barRight = document.querySelector('.nowPlayingBar .nowPlayingBarRight');
        if (barRight && !barRight.querySelector('.btnNtSleep')) {
            const btn = makeSleepButton('mediaButton');
            const anchor = barRight.querySelector('.btnToggleContextMenu') || barRight.querySelector('.muteButton');
            if (anchor) anchor.before(btn); else barRight.appendChild(btn);
            added = true;
        }
        // Full "now playing" page
        const secondary = document.querySelector('.nowPlayingSecondaryButtons');
        if (secondary && !secondary.querySelector('.btnNtSleep')) {
            secondary.prepend(makeSleepButton());
            added = true;
        }
        if (added) updateSleepButton();
        if (!document.querySelector('#videoOsdPage:not(.hide)') && !document.querySelector('.nowPlayingBar:not(.hide)')
            && !document.querySelector('.nowPlayingSecondaryButtons')) closeSleepMenu();
    }

    document.addEventListener('timeupdate', onMediaTick, true);
    document.addEventListener('visibilitychange', () => { if (sleep.mode) tickSleep(); });

    function schedule() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
            scheduled = false;
            updateNav();
            updateHero();
            updateRows();
            updateOsd();
            updateUpNext();
            syncDetailBackdrop();
            updateDetails();
            updateLogin();
            updateSleep();
        });
    }

    /* ------------------------------------------------------------------ */
    /* "Next episode" at the end: a small pill on phones, a mini card on   */
    /* larger screens. Jellyfin's own dialog stays in place (hidden) and   */
    /* keeps doing the work; our buttons click the original ones.          */
    /* ------------------------------------------------------------------ */

    const RING = 2 * Math.PI * 14;
    const upNextPill = window.matchMedia('(max-height: 520px), (max-width: 700px)');

    // Jellyfin writes "Series - S1:E5 - Title"
    function parseUpNext(title) {
        const m = /^(.*?) - S(\d+):E(\d+)(?:-\d+)?(?: - (.*))?$/.exec(title);
        return m ? { season: +m[2], episode: +m[3], name: m[4] || '' } : null;
    }

    async function loadUpNextImage(el, next) {
        const id = playingItemId();
        if (!id || !next) return;
        const uid = userId();
        const current = await api().getItem(uid, id);
        if (!current?.SeriesId) return;
        const res = await getJson(`Shows/${current.SeriesId}/Episodes`, { userId: uid, season: next.season });
        const ep = res?.Items?.find(i => i.IndexNumber === next.episode && i.ParentIndexNumber === next.season);
        const tag = ep?.ImageTags?.Primary;
        if (!tag) return;
        const img = new Image();
        img.alt = '';
        img.onload = () => el.querySelector('.nt-upnext-thumb').prepend(img);
        img.src = imageUrl(ep.Id, 'Primary', { maxWidth: 360, quality: 85, tag });
    }

    function updateUpNext() {
        const box = document.querySelector('#videoOsdPage:not(.hide) .upNextContainer:not(.hide)');
        // TV: Jellyfin moves the remote's focus to its own button, so keep its dialog there
        if (!box || html.classList.contains('layout-tv') || box.querySelector('.nt-upnext')) return;
        const text = box.querySelector('.upNextDialog-nextVideoText');
        const start = box.querySelector('.btnStartNow');
        const hide = box.querySelector('.btnHide');
        if (!text || !start || !hide) return;

        const title = box.querySelector('.upNextDialog-title')?.textContent.trim() || '';
        const next = parseUpNext(title);
        const sub = next ? [`S${next.season}`, `${t('episode').charAt(0)}${next.episode}`, next.name].filter(Boolean).join(' · ') : title;
        const label = next ? t('nextEpisode') : t('upNextOther');
        const el = document.createElement('div');
        el.className = 'nt-upnext';
        el.innerHTML = `<button type="button" class="nt-upnext-start" aria-label="${esc(`${label}: ${sub}`)}">
                <span class="nt-upnext-thumb"><span class="nt-upnext-ring">
                    <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14"/><circle class="nt-upnext-arc" cx="16" cy="16" r="14" stroke-dasharray="${RING}"/></svg>${ic('play')}
                </span></span>
                <span class="nt-upnext-text"><span class="nt-upnext-title">${esc(label)} <span class="nt-upnext-sec"></span></span><span class="nt-upnext-sub">${esc(sub)}</span></span>
            </button>
            <button type="button" class="nt-upnext-hide" aria-label="${esc(t('upNextHide'))}" title="${esc(t('upNextHide'))}">${ic('close')}</button>`;
        el.querySelector('.nt-upnext-start').addEventListener('click', e => { e.stopPropagation(); start.click(); });
        el.querySelector('.nt-upnext-hide').addEventListener('click', e => { e.stopPropagation(); hide.click(); });
        // Jellyfin waits for the first transitionend on the container to finish hiding: ours must not reach it
        el.addEventListener('transitionend', e => e.stopPropagation());

        const sec = el.querySelector('.nt-upnext-sec');
        const arc = el.querySelector('.nt-upnext-arc');
        let total = 0;
        const tick = () => {
            const m = /\d+/.exec(text.querySelector('.upNextDialog-countdownText')?.textContent || '');
            const left = m ? +m[0] : null;
            el.classList.toggle('is-static', left === null);
            if (left === null) { sec.textContent = ''; return; }
            total = Math.max(total, left, 1);
            const value = `${left} s`;
            if (sec.textContent !== value) sec.textContent = value;
            arc.style.strokeDashoffset = RING * (1 - left / total);
        };
        tick();
        new MutationObserver(tick).observe(text, { childList: true });
        box.classList.add('nt-upnext-box');
        box.appendChild(el);
        if (!upNextPill.matches) loadUpNextImage(el, next).catch(() => { /* the card works without a picture */ });
    }

    let viewShows = 0;
    let lastUser = null;
    function checkUser() {
        const uid = userId();
        if (uid !== lastUser) {
            lastUser = uid;
            views = null; hero.items = null; hero.index = 0;
            document.getElementById('nt-rail')?.remove();
            document.getElementById('nt-bottomnav')?.remove();
            prefetch();
        }
    }

    // Optional modules live in their own files and are only loaded when switched on.
    function moduleUrl(file) {
        // Installed version wins: an app with an old cached page still gets the current module
        const v = encodeURIComponent(config.version || VERSION);
        const src = SCRIPT_SRC || document.querySelector('script[src*="Nocturne/nocturne.js"]')?.src || '';
        if (src) return src.replace(/nocturne\.js(\?.*)?$/, `${file}?v=${v}`);
        return api() ? api().getUrl(`Nocturne/${file}`, { v: config.version || VERSION }) : `../Nocturne/${file}?v=${v}`;
    }

    // Desktop apps keep the web page in their own cache: after a plugin update reload once to get the new files.
    function reloadIfOutdated() {
        if (!config.version || VERSION.startsWith('__') || config.version === VERSION) return false;
        const key = 'nocturne-reloaded-for';
        try {
            if (sessionStorage.getItem(key) === config.version) return false;
            sessionStorage.setItem(key, config.version);
        } catch { return false; }
        console.info(`[Nocturne] page runs ${VERSION}, server has ${config.version}: reloading`);
        location.reload();
        return true;
    }

    function loadModules() {
        if (config.backgroundAudio) loadModule('nocturne-bgaudio.js');
        if (config.playerCinema) loadModule('nocturne-player.js');
    }

    // Start the home page's requests right away instead of waiting until Jellyfin has drawn the page,
    // and warm up the first spotlight picture.
    function prefetch() {
        const uid = userId();
        if (!uid) return;
        if (config.navEnabled) getViews();
        if (config.continueEnabled || config.top10Enabled) loadRows(uid);
        if (config.heroEnabled) {
            Promise.resolve(loadHeroItems()).then(items => {
                const item = items?.[hero.index] || items?.[0];
                if (!item?.BackdropImageTags?.length) return;
                const tag = item.BackdropImageTags[0];
                new Image().src = imageUrl(item.Id, 'Backdrop/0', { maxWidth: heroImageWidth(), quality: 90, tag });
                new Image().src = imageUrl(item.Id, 'Backdrop/0', { maxWidth: 240, quality: 60, tag });
            }).catch(() => { /* ignore */ });
        }
    }

    function loadModule(file) {
        if (document.querySelector(`script[data-nt-module="${file}"]`)) return;
        const el = document.createElement('script');
        el.src = moduleUrl(file);
        el.defer = true;
        el.dataset.ntModule = file;
        document.head.appendChild(el);
    }

    async function start() {
        await loadConfig();
        if (reloadIfOutdated()) return;
        bridge.api = api;
        bridge.config = () => config;
        Object.assign(bridge, {
            t, esc, ic, getJson, imageUrl, logoFor, seLabel, episodeRowHtml, playingItemId, osdInfoHtml, userId,
            makeRateGroup, rateTarget, schedule: () => schedule()
        });
        loadModules();
        (function waitForUser(n) {
            checkUser();
            if (!lastUser && n < 100) setTimeout(() => waitForUser(n + 1), 50);
        })(0);
        window.addEventListener('hashchange', schedule);
        document.addEventListener('visibilitychange', () => { if (document.hidden) stopTrailer(); else if (hero.el && document.contains(hero.el)) scheduleTrailer(); });
        window.addEventListener('resize', () => { schedule(); bleedHero(); });
        document.addEventListener('viewshow', e => {
            viewShows++;
            // Back on the home page: refresh the rows, unless they were just loaded (e.g. right at start)
            if (e.target?.id === 'indexPage' && Date.now() - (rows.at || 0) > 5000) rows.stale = true;
            if (e.target?.classList?.contains('itemDetailPage')) {
                details.itemId = null; details.item = null; details.eps = {};
                e.target.querySelector('.nt-episodes')?.remove();
            }
            schedule();
        }, true);
        // The player rewrites its clock texts several times a second: those changes need no update here.
        const QUIET = '.osdTimeText, .osdPositionText, .osdDurationText, .sliderBubble, .nt-sleep-badge, .nt-sleep-left, .nt-sleep-toast, .upNextDialog-nextVideoText, .nt-upnext';
        new MutationObserver(records => {
            if (records.every(r => r.target.nodeType === 1 && r.target.closest(QUIET))) return;
            checkUser();
            schedule();
        }).observe(document.body, { childList: true, subtree: true });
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
