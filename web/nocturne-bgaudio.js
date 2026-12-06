/*
 * Nocturne – experimental "sound in the background" for phones.
 *
 * Android's web view pauses a <video> as soon as the screen is locked or the app goes to the background;
 * pure audio may keep playing. So when the page is hidden while a video plays, this module pauses the video
 * and continues with an audio-only stream of the same item from the same position. When the page comes back,
 * the video jumps to where the sound got to and continues.
 *
 * This file is only loaded when "Ton im Hintergrund (experimentell)" is switched on in the plugin settings.
 * Nothing else depends on it: switching it off (or deleting this file) leaves the rest of Nocturne untouched.
 * It talks to nocturne.js only through window.Nocturne (api, mediaOverride, onSleep).
 */
(function () {
    'use strict';

    const N = window.Nocturne;
    if (!N || N.bgAudioLoaded) return;
    N.bgAudioLoaded = true;

    const state = { audio: null, video: null, itemId: null, lastVideoPause: 0, restoring: false };
    const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches;

    // The web view may pause the video right before (or right after) we hear about the page being hidden.
    document.addEventListener('pause', e => {
        if (e.target?.tagName === 'VIDEO') state.lastVideoPause = Date.now();
    }, true);

    function playingVideo() {
        const v = document.querySelector('video.htmlvideoplayer') || document.querySelector('.videoPlayerContainer video');
        return v && (v.currentSrc || v.src) ? v : null;
    }

    function itemIdOf(v) {
        const m = /\/videos\/([0-9a-f]{32})\//i.exec(v?.currentSrc || v?.src || '');
        return m ? m[1].toLowerCase() : null;
    }

    function audioUrl(v, itemId, startSec) {
        const api = N.api?.();
        if (!api) return null;
        let src;
        try { src = new URL(v.currentSrc || v.src, location.href).searchParams; } catch { src = new URLSearchParams(); }
        const params = {
            api_key: api.accessToken(),
            audioCodec: 'mp3',
            audioBitRate: 192000,
            startTimeTicks: Math.max(0, Math.floor(startSec * 1e7))
        };
        // Keep the same version and audio language the video was using.
        for (const [k, out] of [['MediaSourceId', 'MediaSourceId'], ['mediaSourceId', 'MediaSourceId'], ['AudioStreamIndex', 'AudioStreamIndex'], ['audioStreamIndex', 'AudioStreamIndex']]) {
            if (src.get(k)) params[out] = src.get(k);
        }
        return api.getUrl(`Audio/${itemId}/stream.mp3`, params);
    }

    function release(a) {
        try { a.pause(); a.removeAttribute('src'); a.load(); } catch { /* ignore */ }
        a.remove();
    }

    function toAudio() {
        if (state.audio || !N.config?.()?.backgroundAudio || !isPhone()) return;
        const v = playingVideo();
        if (!v) return;
        const wasPlaying = !v.paused || Date.now() - state.lastVideoPause < 1500;
        const itemId = itemIdOf(v);
        if (!wasPlaying || !itemId) return;

        const pos = v.currentTime;
        const url = audioUrl(v, itemId, pos);
        if (!url) return;

        const a = document.createElement('audio');
        a.className = 'nt-bg-audio';
        a.hidden = true;
        a.preload = 'auto';
        a.dataset.ntItemId = itemId;
        a.dataset.ntOffset = String(pos);
        if (isFinite(v.duration)) a.dataset.ntDuration = String(v.duration);
        a.volume = v.volume;
        a.muted = v.muted;
        a.src = url;
        document.body.appendChild(a);

        try { v.pause(); } catch { /* ignore */ }
        state.audio = a;
        state.video = v;
        state.itemId = itemId;
        N.mediaOverride = () => state.audio;

        a.play().catch(() => {
            // Not allowed to start sound in the background on this device: nothing lost, the video simply stays paused.
            if (state.audio === a) { state.audio = null; N.mediaOverride = null; release(a); }
        });
        // The episode ended in the background: stop there, don't start the next one.
        a.addEventListener('ended', () => { a.dataset.ntEnded = '1'; });
    }

    function toVideo() {
        const a = state.audio;
        if (!a) return;
        const pos = +a.dataset.ntOffset + (a.currentTime || 0);
        const keepPlaying = !a.paused && !a.dataset.ntEnded;
        state.audio = null;
        N.mediaOverride = null;
        release(a);

        const v = playingVideo();
        if (!v || itemIdOf(v) !== state.itemId) return;
        try {
            v.currentTime = Math.min(pos, isFinite(v.duration) ? Math.max(0, v.duration - 1) : pos);
            if (keepPlaying) v.play().catch(() => { /* user taps play */ });
        } catch { /* ignore */ }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) toAudio(); else toVideo();
    });

    // Leaving the player while the sound runs in the background: stop the sound too.
    window.addEventListener('hashchange', () => {
        if (state.audio && !/^#!?\/video/.test(location.hash)) {
            const a = state.audio;
            state.audio = null;
            N.mediaOverride = null;
            release(a);
        }
    });

    console.info('[Nocturne] background audio (experimental) ready');
})();
