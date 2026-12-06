// Nocturne icon set: one source of truth for every icon the theme draws.
//
// Drawn on a 24×24 grid, 1.8 stroke, round caps and joins, soft corners.
// Playback controls are solid so they read well over video; everything else is outlined.
// `npm`-free: run `node scripts/build-icons.js` to regenerate web/nocturne-icons.css.
//
// Inside a shape, `fill="#000"` makes it solid (the inherited stroke rounds its corners),
// `${F}` makes it solid without the stroke.

const F = 'fill="#000" stroke="none"';

// --- generated shapes -------------------------------------------------------------------------

function gear() {
    const cx = 12, cy = 12, teeth = 8, ro = 9.3, ri = 7.1, wo = 0.2, wi = 0.33;
    const pts = [];
    for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2 - Math.PI / 2;
        const step = Math.PI / teeth;
        pts.push([a - step + wi * 0.4, ri], [a - wi, ri], [a - wo, ro], [a + wo, ro], [a + wi, ri]);
    }
    const d = pts.map(([a, r], i) =>
        `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`).join('') + 'z';
    return `<path d="${d}"/><circle cx="12" cy="12" r="2.9"/>`;
}

function starPath(cx = 12, cy = 12.6, R = 8.6, r = 3.9) {
    let d = '';
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 ? r : R;
        d += `${i ? 'L' : 'M'}${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
    }
    return d + 'z';
}

/** Two thumbs (back one cut away where the front one sits) for "love". */
function doubleThumb(filled) {
    // scaled to 0.76, so the stroke is widened to look like the other icons
    const back = 'translate(-0.6 -0.4) scale(0.76)';
    const front = 'translate(5.6 5.4) scale(0.76)';
    const fill = filled ? ' fill="#000"' : '';
    return `<mask id="dt" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none"/>`
        + `<path d="${THUMB}" transform="${front}" fill="#000" stroke="#000" stroke-width="5.2"/></mask>`
        + `<g stroke-width="2.37"><path d="${THUMB}" transform="${back}" mask="url(#dt)"${fill}/><path d="${THUMB}" transform="${front}"${fill}/></g>`;
}

/** Solid `base` with `hole` punched out (for filled circles/boxes with a symbol inside). */
function cut(base, hole) {
    return `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">`
        + `<g fill="#fff" stroke="#fff">${base}</g><g fill="#000" stroke="#000">${hole}</g></mask>`
        + `<rect width="24" height="24" ${F} mask="url(#m)"/>`;
}

const flip = inner => `<g transform="matrix(-1 0 0 1 24 0)">${inner}</g>`;

// --- shared parts -----------------------------------------------------------------------------

const THUMB = 'M7.5 10.5V20H5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1zM7.5 10.5 11 4a2 2 0 0 1 2.3 2.3l-.6 3.2h5.4a2 2 0 0 1 2 2.4l-1.3 6.4a2 2 0 0 1-2 1.7H7.5';
const HEART = 'M12 20s-7.6-4.6-7.6-10.4A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 7.6 2.8C19.6 15.4 12 20 12 20z';
const HOUSE = 'M4 10.2 12 3.8l8 6.4V19a1.2 1.2 0 0 1-1.2 1.2H15v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5H5.2A1.2 1.2 0 0 1 4 19z';
const PLAY = 'M8 5.9v12.2a1.1 1.1 0 0 0 1.7.95l9.7-6.1a1.1 1.1 0 0 0 0-1.9L9.7 4.95A1.1 1.1 0 0 0 8 5.9z';
const SPEAKER = `<path d="M4 9.7v4.6a1 1 0 0 0 1 1h2.6l3.9 3.4c.5.4 1.3.1 1.3-.6V5.9c0-.7-.8-1-1.3-.6L7.6 8.7H5a1 1 0 0 0-1 1z" fill="#000"/>`;
const SCREEN = '<rect x="3" y="4.5" width="18" height="12.5" rx="2.5"/>';
const CIRCLE = '<circle cx="12" cy="12" r="8.8"/>';
const PERSON = '<circle cx="12" cy="8" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>';
const PERSON_L = '<circle cx="9.5" cy="8" r="3.6"/><path d="M2.8 20a6.7 6.7 0 0 1 13.4 0"/>';
const LIST = '<path d="M4 6.5h12M4 11.5h12M4 16.5h7"/>';
const EYE = '<path d="M2.8 12S6.2 5.5 12 5.5 21.2 12 21.2 12 17.8 18.5 12 18.5 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>';
const REWIND = '<path d="M4.2 12A7.8 7.8 0 1 0 12 4.2"/><path d="M14.6 1.7 12 4.2l2.6 2.6"/>'
    + `<path d="M14.4 9.4v5.2a.6.6 0 0 1-.92.5l-3.9-2.6a.6.6 0 0 1 0-1l3.9-2.6a.6.6 0 0 1 .92.5z" ${F}/>`;
const CLOCK = `${CIRCLE}<path d="M12 7.5V12l3 2"/>`;
const PHOTO = '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.6" r="1.6"/><path d="m4 17.6 4.6-4.6 3 3 3.4-3.4 5.5 5.2"/>';
const SPIN = '<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.8 3.4v3.7h-3.7M6.2 20.6v-3.7h3.7"/>';

// --- the set ----------------------------------------------------------------------------------

const icons = {
    // navigation
    home: `<path d="${HOUSE}"/>`,
    home_filled: `<path d="${HOUSE}" fill="#000"/>`,
    search: '<circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.4 4.4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    more_vert: `<circle cx="12" cy="5.5" r="1.7" ${F}/><circle cx="12" cy="12" r="1.7" ${F}/><circle cx="12" cy="18.5" r="1.7" ${F}/>`,
    more_horiz: `<circle cx="5.5" cy="12" r="1.7" ${F}/><circle cx="12" cy="12" r="1.7" ${F}/><circle cx="18.5" cy="12" r="1.7" ${F}/>`,
    apps: '<rect x="4" y="4" width="6.8" height="6.8" rx="2"/><rect x="13.2" y="4" width="6.8" height="6.8" rx="2"/><rect x="4" y="13.2" width="6.8" height="6.8" rx="2"/><rect x="13.2" y="13.2" width="6.8" height="6.8" rx="2"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    check: '<path d="m5 12.6 4.4 4.4L19 7.4"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    remove: '<path d="M5 12h14"/>',
    arrow_back: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    arrow_forward: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    arrow_upward: '<path d="M12 19.5v-15M6 10.5l6-6 6 6"/>',
    arrow_downward: '<path d="M12 4.5v15M6 13.5l6 6 6-6"/>',
    chevron_left: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    chevron_right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    expand_less: '<path d="m5.5 14.5 6.5-6.5 6.5 6.5"/>',
    expand_more: '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>',
    first_page: '<path d="m16.5 6-6 6 6 6M7 6v12"/>',
    last_page: '<path d="m7.5 6 6 6-6 6M17 6v12"/>',
    arrow_drop_down: '<path d="m7.5 10 4.5 4.5 4.5-4.5z" fill="#000"/>',
    arrow_drop_up: '<path d="m7.5 14 4.5-4.5 4.5 4.5z" fill="#000"/>',
    arrow_right: '<path d="m10 7.5 4.5 4.5-4.5 4.5z" fill="#000"/>',
    open_in_new: '<path d="M13.5 4.5h6v6M19.5 4.5 11 13M17.5 14v4a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8A1.5 1.5 0 0 1 6 6.5h4"/>',
    keyboard_return: '<path d="M19 5v6a3 3 0 0 1-3 3H5M9 10l-4 4 4 4"/>',
    logout: '<path d="M10 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h4M14.5 8l4 4-4 4M18.5 12H9.5"/>',
    meeting_room: '<path d="M4 20h16M6.5 20V5a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 17.5 5v15"/><circle cx="14" cy="12" r="1" ' + F + '/>',

    // status
    info: `${CIRCLE}<path d="M12 11v5.5"/><circle cx="12" cy="7.9" r="1.15" ${F}/>`,
    help: `${CIRCLE}<path d="M9.6 9.5a2.5 2.5 0 0 1 4.9.6c0 1.7-2.5 2.1-2.5 3.6"/><circle cx="12" cy="17" r="1.1" ${F}/>`,
    warning: `<path d="M10.3 4.5 3.3 17.1A2 2 0 0 0 5 20h14a2 2 0 0 0 1.7-2.9L13.7 4.5a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r="1.1" ${F}/>`,
    cancel: `${CIRCLE}<path d="m9 9 6 6M15 9l-6 6"/>`,
    add_circle: `${CIRCLE}<path d="M12 8v8M8 12h8"/>`,
    remove_circle: `${CIRCLE}<path d="M8 12h8"/>`,
    check_circle: `${CIRCLE}<path d="m8.2 12.3 2.7 2.7 5-5.4"/>`,
    check_box: cut('<rect x="4" y="4" width="16" height="16" rx="3.5"/>', '<path d="m8 12.2 2.9 2.9L16.2 9.5" fill="none" stroke-width="2"/>'),
    check_box_outline_blank: '<rect x="4" y="4" width="16" height="16" rx="3.5"/>',
    radio_button_checked: `${CIRCLE}<circle cx="12" cy="12" r="4.4" ${F}/>`,
    radio_button_unchecked: CIRCLE,
    notifications: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h8.5M17.5 12v3M20.5 12v2.5"/>',
    visibility: EYE,
    visibility_off: `${EYE}<path d="M4 4l16 16"/>`,
    star: `<path d="${starPath()}" fill="#000" stroke-width="1.4"/>`,
    star_border: `<path d="${starPath()}" stroke-width="1.6"/>`,
    star_half: `<clipPath id="h"><rect width="12" height="24"/></clipPath><path d="${starPath()}" stroke-width="1.6"/><path d="${starPath()}" fill="#000" stroke-width="1.4" clip-path="url(#h)"/>`,
    favorite: `<path d="${HEART}"/>`,
    favorite_filled: `<path d="${HEART}" fill="#000"/>`,
    thumb_up: `<path d="${THUMB}"/>`,
    thumb_up_filled: `<path d="${THUMB}" fill="#000"/>`,
    thumb_down: `<path d="${THUMB}" transform="rotate(180 12 12)"/>`,
    thumb_down_filled: `<path d="${THUMB}" transform="rotate(180 12 12)" fill="#000"/>`,
    thumbs_love: doubleThumb(false),
    thumbs_love_filled: doubleThumb(true),
    lock_open: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7M12 14.5v2"/>',
    episodes: '<rect x="3" y="8.5" width="14" height="11" rx="2.2"/><path d="M7 5.2h11.3a2.7 2.7 0 0 1 2.7 2.7v8.3"/><path d="M8.6 11.6v4.8l3.8-2.4z" fill="#000" stroke-width="1.1"/>',
    layout: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 14.5h18M8 17h8M9.5 9.5l2.5-2 2.5 2"/>',
    watched: `${CIRCLE}<path d="m8.2 12.3 2.7 2.7 5-5.4"/>`,

    // playback (solid)
    play: `<path d="${PLAY}" fill="#000"/>`,
    pause: `<rect x="6" y="5" width="4.3" height="14" rx="1.5" ${F}/><rect x="13.7" y="5" width="4.3" height="14" rx="1.5" ${F}/>`,
    stop: `<rect x="6" y="6" width="12" height="12" rx="2.6" ${F}/>`,
    skip_next: '<path d="M5.8 6.7v10.6a1 1 0 0 0 1.6.8l7.4-5.3a1 1 0 0 0 0-1.6L7.4 5.9a1 1 0 0 0-1.6.8z" fill="#000"/><path d="M18.6 6v12" stroke-width="2.3"/>',
    skip_previous: flip('<path d="M5.8 6.7v10.6a1 1 0 0 0 1.6.8l7.4-5.3a1 1 0 0 0 0-1.6L7.4 5.9a1 1 0 0 0-1.6.8z" fill="#000"/><path d="M18.6 6v12" stroke-width="2.3"/>'),
    rewind: REWIND,
    forward: flip(REWIND),
    play_circle: cut('<circle cx="12" cy="12" r="9.5"/>', `<path d="M10 8.4v7.2a.7.7 0 0 0 1.07.6l5.6-3.6a.7.7 0 0 0 0-1.2l-5.6-3.6a.7.7 0 0 0-1.07.6z"/>`),
    play_circle_outline: `${CIRCLE}<path d="M10 8.4v7.2a.7.7 0 0 0 1.07.6l5.6-3.6a.7.7 0 0 0 0-1.2l-5.6-3.6a.7.7 0 0 0-1.07.6z" ${F}/>`,
    pause_circle: cut('<circle cx="12" cy="12" r="9.5"/>', '<rect x="8.6" y="8" width="2.4" height="8" rx=".8" stroke="none"/><rect x="13" y="8" width="2.4" height="8" rx=".8" stroke="none"/>'),
    pause_circle_outline: `${CIRCLE}<rect x="8.6" y="8" width="2.4" height="8" rx=".8" ${F}/><rect x="13" y="8" width="2.4" height="8" rx=".8" ${F}/>`,
    stop_circle: `${CIRCLE}<rect x="8.5" y="8.5" width="7" height="7" rx="1.5" ${F}/>`,
    record: `<circle cx="12" cy="12" r="6.2" ${F}/>`,
    smart_record: `<circle cx="10" cy="12" r="5.5" ${F}/><path d="M17 6.8a6.5 6.5 0 0 1 0 10.4"/>`,
    chapter_prev: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5h10a5 5 0 0 1 0 10H11"/>',
    chapter_next: flip('<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5h10a5 5 0 0 1 0 10H11"/>'),
    replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/>',
    seek_back: '<path d="M4.3 12A7.7 7.7 0 1 0 12 4.3H9.8"/><path d="M12.2 1.8 9.6 4.3l2.6 2.5"/>',
    seek_fwd: flip('<path d="M4.3 12A7.7 7.7 0 1 0 12 4.3H9.8"/><path d="M12.2 1.8 9.6 4.3l2.6 2.5"/>'),
    shuffle: '<path d="M4 7h2.8a4 4 0 0 1 3.3 1.8l3.8 6.4a4 4 0 0 0 3.3 1.8H20M4 17h2.8a4 4 0 0 0 3.3-1.8l.4-.6M13.5 9.4l.4-.6A4 4 0 0 1 17.2 7H20"/><path d="m17.5 4.5 2.5 2.5-2.5 2.5M17.5 14.5l2.5 2.5-2.5 2.5"/>',
    repeat: '<path d="M4.5 11V9.5A2.5 2.5 0 0 1 7 7h12.5M19.5 13v1.5A2.5 2.5 0 0 1 17 17H4.5"/><path d="m16.5 4 3 3-3 3M7.5 20l-3-3 3-3"/>',
    repeat_one: '<path d="M4.5 11V9.5A2.5 2.5 0 0 1 7 7h12.5M19.5 13v1.5A2.5 2.5 0 0 1 17 17H4.5"/><path d="m16.5 4 3 3-3 3M7.5 20l-3-3 3-3M11 11l1.4-1v4.4" stroke-width="1.6"/>',
    volume_up: `${SPEAKER}<path d="M16 9.2a4 4 0 0 1 0 5.6M18.6 6.6a7.7 7.7 0 0 1 0 10.8"/>`,
    volume_down: `${SPEAKER}<path d="M16 9.2a4 4 0 0 1 0 5.6"/>`,
    volume_mute: SPEAKER,
    volume_off: `${SPEAKER}<path d="m16 9.5 5 5M21 9.5l-5 5"/>`,
    fullscreen: '<path d="M4.5 9V6A1.5 1.5 0 0 1 6 4.5h3M15 4.5h3A1.5 1.5 0 0 1 19.5 6v3M19.5 15v3a1.5 1.5 0 0 1-1.5 1.5h-3M9 19.5H6A1.5 1.5 0 0 1 4.5 18v-3"/>',
    fullscreen_exit: '<path d="M9 4.5V8a1 1 0 0 1-1 1H4.5M15 4.5V8a1 1 0 0 0 1 1h3.5M15 19.5V16a1 1 0 0 1 1-1h3.5M9 19.5V16a1 1 0 0 0-1-1H4.5"/>',
    subtitles: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15h4M14 15h3M7 11.5h2.5M12.5 11.5H17"/>',
    audiotrack: '<path d="M4 10v4M8 7v10M12 4.5v15M16 8v8M20 10.5v3"/>',
    music_note: '<path d="M9 17.5V6.3a1 1 0 0 1 .8-1l8-1.6a1 1 0 0 1 1.2 1v10.4"/><circle cx="6.5" cy="17.5" r="2.5" fill="#000"/><circle cx="16.5" cy="15.1" r="2.5" fill="#000"/>',
    lyrics: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/><path d="M7.5 9h9M7.5 12.5h6"/>',
    pip: `<rect x="3" y="5" width="18" height="14" rx="2.5"/><rect x="12.3" y="11.8" width="6.2" height="4.7" rx="1.1" ${F}/>`,
    cast: '<path d="M3.5 8V6.5A1.5 1.5 0 0 1 5 5h14a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 19 19h-6"/><path d="M3.5 12.5a6.5 6.5 0 0 1 6.5 6.5M3.5 16a3 3 0 0 1 3 3"/><circle cx="3.9" cy="19" r=".8" ' + F + '/>',
    cast_connected: '<path d="M3.5 8V6.5A1.5 1.5 0 0 1 5 5h14a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 19 19h-6"/><path d="M3.5 12.5a6.5 6.5 0 0 1 6.5 6.5M3.5 16a3 3 0 0 1 3 3"/><circle cx="3.9" cy="19" r=".8" ' + F + '/><path d="M7 8.5h10v7h-3.2" stroke-width="2.4"/>',
    airplay: '<path d="M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-2"/><path d="m12 14.5 4.3 5.3H7.7z" fill="#000"/>',
    tune: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
    settings: gear(),
    speed: '<path d="M4.6 17.5a8.5 8.5 0 1 1 14.8 0"/><path d="m12 13.5 4-5"/><circle cx="12" cy="13.5" r="1.5" ' + F + '/>',
    autorenew: SPIN,
    hd: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 9v6M10.5 9v6M7 12h3.5M13.5 9v6h1.5a3 3 0 0 0 0-6z"/>',

    // queue & lists
    playlist_add: `${LIST}<path d="M17.5 13.5v7M14 17h7"/>`,
    playlist_remove: `${LIST}<path d="m15 14.5 4.5 4.5M19.5 14.5 15 19"/>`,
    playlist_play: `${LIST}<path d="M15 13.6v6.3a.5.5 0 0 0 .8.4l4.4-3.1a.5.5 0 0 0 0-.8l-4.4-3.2a.5.5 0 0 0-.8.4z" fill="#000" stroke-width="1"/>`,
    queue_music: `${LIST}<path d="M18 17.5V11l2.5-.8"/><circle cx="16" cy="17.6" r="2" fill="#000"/>`,
    library_add_check: `${LIST}<path d="m14 17 2.2 2.2 4.3-4.6"/>`,
    queue: '<rect x="7.5" y="7.5" width="13" height="13" rx="2.5"/><path d="M4 16.5V6a2.5 2.5 0 0 1 2.5-2.5H17M14 11v6M11 14h6"/>',
    clear_all: '<path d="M5 7h14M7 12h12M9 17h10"/>',
    toc: '<path d="M8.5 6.5h11.5M8.5 12h11.5M8.5 17.5h11.5"/>' + `<circle cx="4.8" cy="6.5" r="1.2" ${F}/><circle cx="4.8" cy="12" r="1.2" ${F}/><circle cx="4.8" cy="17.5" r="1.2" ${F}/>`,
    view_list: '<rect x="4" y="4.5" width="16" height="6" rx="2"/><rect x="4" y="13.5" width="16" height="6" rx="2"/>',
    view_column: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.2 4.5v15M14.8 4.5v15"/>',
    filter: '<path d="M4.5 5h15l-5.8 7v5.5l-3.4 2V12z"/>',
    filter_list: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    sort: '<path d="M8 5v14M4.5 8.5 8 5l3.5 3.5M16 19V5M12.5 15.5 16 19l3.5-3.5"/>',
    swap: '<path d="M4.5 8h15M15.5 4l4 4-4 4M19.5 16h-15M8.5 12l-4 4 4 4"/>',
    drag_handle: '<path d="M5 10h14M5 14h14"/>',
    select_all: '<rect x="4" y="4" width="16" height="16" rx="3.5" stroke-dasharray="3 3"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" ' + F + '/>',
    merge: '<path d="M7 4v4.5a4 4 0 0 0 1.6 3.2L12 14.2V20M17 4v4.5a4 4 0 0 1-1.6 3.2L13.8 13"/>',
    text_increase: '<path d="M3.5 18 8 6l4.5 12M5.2 14h5.6M17.5 9v6M14.5 12h6"/>',
    text_decrease: '<path d="M3.5 18 8 6l4.5 12M5.2 14h5.6M14.5 12h6"/>',
    sort_by_alpha: '<path d="M3.5 17 7 7l3.5 10M4.7 13.5h4.6M13.5 7h6l-6 10h6"/>',

    // edit & files
    edit: '<path d="M4.5 19.5l.9-4.1L15.6 5.2a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.6 18.6zM14.2 6.6l3.2 3.2"/>',
    delete: '<path d="M4.5 7h15M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7M6.5 7l.8 11.6A1.6 1.6 0 0 0 8.9 20h6.2a1.6 1.6 0 0 0 1.6-1.4L17.5 7M10.2 11v5M13.8 11v5"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    download_done: '<path d="m6.5 10.5 4 4 7.5-8M5 19.5h14"/>',
    upload: '<path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9M5 19.5h14"/>',
    cloud_upload: '<path d="M7 18.5h-.5a4 4 0 0 1-.5-7.97A6 6 0 0 1 17.6 9.2 4.7 4.7 0 0 1 17.5 18.5H17M12 19.5v-7M9 15l3-3 3 3"/>',
    share: '<circle cx="17.5" cy="5.5" r="2.4"/><circle cx="6.5" cy="12" r="2.4"/><circle cx="17.5" cy="18.5" r="2.4"/><path d="m8.6 10.8 6.8-4M8.6 13.2l6.8 4"/>',
    content_copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H6.2A2.2 2.2 0 0 0 4 6.2v7.1a2.2 2.2 0 0 0 2.2 2.2h2.3"/>',
    save: '<path d="M5 4h11.2L20 7.8V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 4v4h7V4M7.5 20v-6h9v6"/>',
    folder: '<path d="M3.5 6.5A1.5 1.5 0 0 1 5 5h4.2l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5v9.3A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
    article: '<path d="M6.5 3.5h7.6l4.4 4.4V19a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5.5 19V5a1.5 1.5 0 0 1 1-1.5z"/><path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16h5"/>',
    comment: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/>',
    push_pin: '<path d="M9 4.5h6M10 4.5v5L7 13h10l-3-3.5v-5M12 13v7"/>',
    refresh: SPIN,
    restore: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9M12 8.5V12l2.5 1.8"/>',
    power: '<path d="M12 3.5v8M7.2 6.4a7.5 7.5 0 1 0 9.6 0"/>',
    schedule: CLOCK,
    moon: '<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z"/><path d="M16.5 3.5v2.6M15.2 4.8h2.6" stroke-width="1.5"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3.5h4M18 6.5l1.2-1.2"/>',

    // media & libraries
    movie: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M7.5 4v16M16.5 4v16M3.5 8.5h4M3.5 15.5h4M16.5 8.5h4M16.5 15.5h4M7.5 12h9"/>',
    clapper: '<rect x="3.5" y="9" width="17" height="11" rx="1.8"/><path d="m3.6 8.6 15.6-4 .9 3.3-15.6 4zM8.2 7.4l2.6 3.1M12.9 6.2l2.6 3.1"/>',
    tv: `${SCREEN}<path d="M8 20.5h8"/>`,
    live_tv: `<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="m8.5 3 3.5 4 3.5-4"/><circle cx="12" cy="13.5" r="2" ${F}/>`,
    dvr: `${SCREEN}<path d="M8 20.5h8"/><circle cx="12" cy="10.75" r="2.4" ${F}/>`,
    ondemand_video: `${SCREEN}<path d="M8 20.5h8"/><path d="M10.4 8v5.5l4.3-2.75z" fill="#000" stroke-width="1.2"/>`,
    music_video: `${SCREEN}<path d="M8 20.5h8M12.5 13V7.8l2.5-.6"/><circle cx="11" cy="13.1" r="1.6" fill="#000" stroke-width="1"/>`,
    video_library: '<rect x="7" y="3.5" width="13.5" height="13.5" rx="2.5"/><path d="M4 7v10.5A3 3 0 0 0 7 20.5h10.5"/><path d="M12.2 7.8v5.4l4.2-2.7z" fill="#000" stroke-width="1.2"/>',
    videocam: '<rect x="3" y="6.5" width="13" height="11" rx="2.2"/><path d="m16 10.5 5-3v9l-5-3"/>',
    book: '<path d="M12 6.5C10.4 5.2 8 4.5 4.5 4.5v13c3.5 0 5.9.7 7.5 2 1.6-1.3 4-2 7.5-2v-13c-3.5 0-5.9.7-7.5 2zM12 6.5v13"/>',
    photo: PHOTO,
    photo_library: '<rect x="7" y="3.5" width="13.5" height="13.5" rx="2.5"/><path d="M4 7v10.5A3 3 0 0 0 7 20.5h10.5M7.5 14.5l3.5-3.5 2.5 2.5 2.5-2.5 4 4"/><circle cx="11.5" cy="7.8" r="1.2"/>',
    image_off: `${PHOTO}<path d="M4 4l16 16"/>`,
    album: '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="2.4"/><path d="M12 6.2A5.8 5.8 0 0 1 17.8 12"/>',
    collections: '<rect x="3" y="8" width="13" height="12" rx="2"/><path d="M6.5 5h11A1.5 1.5 0 0 1 19 6.5V17M10 2.5h9.5A1.5 1.5 0 0 1 21 4v10"/>',
    slideshow: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M10 9v6l5-3z" fill="#000" stroke-width="1.2"/>',
    explore: `${CIRCLE}<path d="m15.5 8.5-2 5-5 2 2-5z" fill="#000" stroke-width="1.2"/>`,
    brightness: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>',
    sparkle: '<path d="M12 3.5c.7 4.6 2.9 6.8 7.5 7.5v.4c-4.6.7-6.8 2.9-7.5 7.5h-.4c-.7-4.6-2.9-6.8-7.5-7.5V11c4.6-.7 6.8-2.9 7.5-7.5z" fill="#000" stroke-width="1"/>',

    // people
    person: PERSON,
    account_circle: `${CIRCLE}<circle cx="12" cy="10" r="3.2"/><path d="M6.3 18.4a6.5 6.5 0 0 1 11.4 0"/>`,
    person_add: `${PERSON_L}<path d="M19 8v6M16 11h6"/>`,
    person_remove: `${PERSON_L}<path d="M16 11h6"/>`,
    person_off: `${PERSON}<path d="M4 4l16 16"/>`,
    group: `${PERSON_L}<path d="M15.5 4.6a3.6 3.6 0 0 1 0 6.8M18 13.6a6.7 6.7 0 0 1 3.2 6.4"/>`,

    // system & admin
    dashboard: '<rect x="3.5" y="3.5" width="7.5" height="9" rx="2"/><rect x="13" y="3.5" width="7.5" height="5.5" rx="2"/><rect x="13" y="11" width="7.5" height="9.5" rx="2"/><rect x="3.5" y="14.5" width="7.5" height="6" rx="2"/>',
    analytics: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V4"/>',
    storage: `<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><circle cx="7.6" cy="7.5" r="1" ${F}/><circle cx="7.6" cy="16.5" r="1" ${F}/>`,
    memory: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    lan: '<rect x="9" y="3.5" width="6" height="5" rx="1.2"/><rect x="3.5" y="15.5" width="6" height="5" rx="1.2"/><rect x="14.5" y="15.5" width="6" height="5" rx="1.2"/><path d="M12 8.5V12M6.5 15.5V12h11v3.5"/>',
    extension: '<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0zM12 16v4.5"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.2 0 1.8-.9 1.4-2l-.3-.9a1.6 1.6 0 0 1 1.5-2.1h1.9a4 4 0 0 0 4-4c0-4.5-3.8-8-8.5-8z"/>' + `<circle cx="7.8" cy="11" r="1.2" ${F}/><circle cx="10" cy="7.3" r="1.2" ${F}/><circle cx="14.4" cy="7.3" r="1.2" ${F}/>`,
    computer: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/>',
    smartphone: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.5"/><path d="M11 18h2"/>',
    tablet: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M11 18h2"/>',
    devices: '<path d="M14 18H5a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 5 5h12a1.5 1.5 0 0 1 1.5 1.5V8M6.5 21h7.5"/><rect x="15.5" y="10" width="5.5" height="11" rx="1.5"/>',
    remote: `<rect x="8" y="2.8" width="8" height="18.4" rx="3"/><circle cx="12" cy="8" r="1.8"/><circle cx="12" cy="13" r="1" ${F}/><circle cx="12" cy="16.5" r="1" ${F}/>`,
    usb: '<path d="M12 21V4M9.5 6.5 12 4l2.5 2.5M12 16.5l-4.5-2.5V11M12 14l4.5-2.5V9.5"/><circle cx="7.5" cy="10" r="1.2" ' + F + '/><rect x="15.5" y="7.3" width="2.2" height="2.2" ' + F + '/>',
    crosshair: `<circle cx="12" cy="12" r="7"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/>`,
};

// --- what Jellyfin calls them -----------------------------------------------------------------
// Legacy pages use the Material Icons font: <span class="material-icons play_arrow">.

const material = {
    home: 'home', search: 'search', menu: 'menu', more_vert: 'more_vert', more_horiz: 'more_horiz',
    apps: 'apps', view_comfy: 'apps', view_module: 'apps', grid_view: 'apps',
    close: 'close', clear: 'close', check: 'check', done: 'check', add: 'add', remove: 'remove',
    arrow_back: 'arrow_back', arrow_forward: 'arrow_forward', arrow_upward: 'arrow_upward', arrow_downward: 'arrow_downward',
    chevron_left: 'chevron_left', chevron_right: 'chevron_right', navigate_before: 'chevron_left', navigate_next: 'chevron_right',
    keyboard_arrow_left: 'chevron_left', keyboard_arrow_right: 'chevron_right',
    keyboard_arrow_up: 'expand_less', keyboard_arrow_down: 'expand_more', expand_less: 'expand_less', expand_more: 'expand_more',
    arrow_circle_left: 'chevron_left', arrow_circle_right: 'chevron_right', arrow_back_ios: 'chevron_left', arrow_forward_ios: 'chevron_right',
    first_page: 'first_page', last_page: 'last_page', arrow_drop_down: 'arrow_drop_down', arrow_drop_up: 'arrow_drop_up', arrow_right: 'arrow_right',
    open_in_new: 'open_in_new', keyboard_return: 'keyboard_return', logout: 'logout', exit_to_app: 'logout', meeting_room: 'meeting_room',
    info: 'info', info_outline: 'info', help: 'help', help_outline: 'help', warning: 'warning', error: 'warning', error_outline: 'warning',
    cancel: 'cancel', highlight_off: 'cancel', add_circle: 'add_circle', add_circle_outline: 'add_circle',
    remove_circle: 'remove_circle', remove_circle_outline: 'remove_circle', check_circle: 'check_circle', check_circle_outline: 'check_circle',
    check_box: 'check_box', check_box_outline_blank: 'check_box_outline_blank',
    radio_button_checked: 'radio_button_checked', radio_button_unchecked: 'radio_button_unchecked',
    notifications: 'notifications', lock: 'lock', vpn_key: 'key', visibility: 'visibility', remove_red_eye: 'visibility', preview: 'visibility',
    visibility_off: 'visibility_off', star: 'star', star_rate: 'star', star_border: 'star_border', star_half: 'star_half',
    favorite: 'favorite', favorite_border: 'favorite', thumb_up: 'thumb_up',
    play_arrow: 'play', pause: 'pause', stop: 'stop', skip_next: 'skip_next', skip_previous: 'skip_previous',
    fast_rewind: 'rewind', fast_forward: 'forward', replay_10: 'rewind', replay_30: 'rewind', replay_5: 'rewind',
    forward_10: 'forward', forward_30: 'forward', forward_5: 'forward', replay: 'replay',
    play_circle_filled: 'play_circle', play_circle_outline: 'play_circle_outline', play_circle: 'play_circle',
    pause_circle_filled: 'pause_circle', pause_circle_outline: 'pause_circle_outline', stop_circle: 'stop_circle',
    fiber_manual_record: 'record', fiber_smart_record: 'smart_record', undo: 'chapter_prev', redo: 'chapter_next',
    shuffle: 'shuffle', repeat: 'repeat', repeat_one: 'repeat_one',
    volume_up: 'volume_up', volume_down: 'volume_down', volume_mute: 'volume_mute', volume_off: 'volume_off',
    fullscreen: 'fullscreen', fullscreen_exit: 'fullscreen_exit',
    closed_caption: 'subtitles', subtitles: 'subtitles', audiotrack: 'audiotrack', music_note: 'music_note', lyrics: 'lyrics',
    picture_in_picture_alt: 'pip', picture_in_picture: 'pip', cast: 'cast', cast_connected: 'cast_connected', airplay: 'airplay',
    settings: 'settings', tune: 'tune', video_settings: 'tune', speed: 'speed', autorenew: 'autorenew', sync: 'autorenew', hd: 'hd',
    playlist_add: 'playlist_add', playlist_remove: 'playlist_remove', playlist_play: 'playlist_play', queue_music: 'queue_music',
    library_add_check: 'library_add_check', library_add: 'queue', queue: 'queue', add_to_queue: 'queue',
    clear_all: 'clear_all', toc: 'toc', list: 'toc', view_list: 'view_list', view_column: 'view_column',
    filter_alt: 'filter', filter_list: 'filter_list', sort: 'sort', sort_by_alpha: 'sort_by_alpha', swap_vert: 'sort', sync_alt: 'swap',
    drag_handle: 'drag_handle', select_all: 'select_all', call_merge: 'merge', text_increase: 'text_increase', text_decrease: 'text_decrease',
    edit: 'edit', mode_edit: 'edit', create: 'edit', delete: 'delete', delete_outline: 'delete',
    file_download: 'download', cloud_download: 'download', get_app: 'download', vertical_align_bottom: 'download', download: 'download',
    download_done: 'download_done', file_upload: 'upload', vertical_align_top: 'upload', upload: 'upload', backup: 'cloud_upload',
    share: 'share', content_copy: 'content_copy', save: 'save', folder: 'folder', folder_open: 'folder', article: 'article',
    description: 'article', comment: 'comment', push_pin: 'push_pin', refresh: 'refresh', restore: 'restore', history: 'restore',
    power_settings_new: 'power', schedule: 'schedule', access_time: 'schedule', timer: 'timer', bedtime: 'moon', nightlight: 'moon', dark_mode: 'moon',
    movie: 'movie', theaters: 'movie', local_movies: 'movie', tv: 'tv', live_tv: 'live_tv', dvr: 'dvr', ondemand_video: 'ondemand_video',
    music_video: 'music_video', video_library: 'video_library', videocam: 'videocam', book: 'book', menu_book: 'book', library_books: 'book',
    photo: 'photo', image: 'photo', insert_photo: 'photo', photo_library: 'photo_library', photo_album: 'photo_library',
    image_not_supported: 'image_off', album: 'album', slideshow: 'slideshow', explore: 'explore', brightness_high: 'brightness',
    person: 'person', account_circle: 'account_circle', person_add: 'person_add', person_remove: 'person_remove',
    groups: 'group', people: 'group', group: 'group', supervisor_account: 'group',
    dashboard: 'dashboard', analytics: 'analytics', storage: 'storage', memory: 'memory', lan: 'lan', extension: 'extension',
    palette: 'palette', computer: 'computer', desktop_windows: 'computer', smartphone: 'smartphone', tablet: 'tablet', devices: 'devices',
    settings_remote: 'remote', usb: 'usb', location_searching: 'crosshair', my_location: 'crosshair',
};

// The new React pages (header, drawer, dashboard) use MUI SVG icons: <svg data-testid="HomeIcon">.

const mui = {
    Home: 'home', Search: 'search', SearchOff: 'search', Menu: 'menu', MoreVert: 'more_vert', MoreHoriz: 'more_horiz',
    ViewModule: 'apps', Close: 'close', Check: 'check', Add: 'add', ArrowBack: 'arrow_back', ArrowUpward: 'arrow_upward',
    ArrowDownward: 'arrow_downward', ChevronLeft: 'chevron_left', ChevronRight: 'chevron_right', NavigateBefore: 'chevron_left',
    NavigateNext: 'chevron_right', ExpandLess: 'expand_less', ExpandMore: 'expand_more', ArrowForwardIosSharp: 'chevron_right',
    FirstPage: 'first_page', LastPage: 'last_page', ArrowDropDown: 'arrow_drop_down', ArrowRight: 'arrow_right',
    KeyboardDoubleArrowDown: 'expand_more', OpenInNew: 'open_in_new', Logout: 'logout',
    Info: 'info', HelpOutline: 'help', Warning: 'warning', Cancel: 'cancel', RemoveCircle: 'remove_circle',
    Notifications: 'notifications', VpnKey: 'key', PhonelinkLock: 'lock', Visibility: 'visibility', VisibilityOff: 'visibility_off',
    Star: 'star', Favorite: 'favorite_filled', PlayArrow: 'play', Pause: 'pause', Stop: 'stop', PlayCircle: 'play_circle',
    StopCircle: 'stop_circle', FiberManualRecord: 'record', FiberSmartRecord: 'smart_record', Shuffle: 'shuffle',
    Fullscreen: 'fullscreen', FullscreenExit: 'fullscreen_exit', ClosedCaption: 'subtitles', MusicNote: 'music_note',
    Cast: 'cast', CastConnected: 'cast_connected', Settings: 'settings', Tune: 'tune', AppSettingsAlt: 'tune', Refresh: 'refresh',
    RestartAlt: 'refresh', Restore: 'restore', SyncAlt: 'swap', PlaylistAdd: 'playlist_add', Queue: 'queue', LibraryAdd: 'queue',
    ClearAll: 'clear_all', ViewList: 'view_list', ViewColumn: 'view_column', FilterAlt: 'filter', FilterAltOff: 'filter',
    FilterList: 'filter_list', FilterListOff: 'filter_list', Sort: 'sort', SortByAlpha: 'sort_by_alpha', DragHandle: 'drag_handle',
    DensityLarge: 'drag_handle', DensityMedium: 'filter_list', DensitySmall: 'clear_all', DynamicFeed: 'queue',
    Edit: 'edit', Delete: 'delete', Download: 'download', FileDownload: 'download', DownloadDone: 'download_done', Upload: 'upload',
    Backup: 'cloud_upload', ContentCopy: 'content_copy', Save: 'save', Folder: 'folder', Article: 'article', Comment: 'comment',
    PushPin: 'push_pin', PowerSettingsNew: 'power', Schedule: 'schedule', AccessTime: 'schedule',
    Movie: 'movie', Theaters: 'movie', Tv: 'tv', LiveTv: 'live_tv', Dvr: 'dvr', OndemandVideo: 'ondemand_video', MusicVideo: 'music_video',
    VideoLibrary: 'video_library', Videocam: 'videocam', Book: 'book', Photo: 'photo', Image: 'photo', PhotoAlbum: 'photo_library',
    PermMedia: 'photo_library', ImageNotSupported: 'image_off', Album: 'album',
    AccountCircle: 'account_circle', People: 'group', Groups: 'group', GroupAdd: 'person_add', PersonAdd: 'person_add',
    PersonRemove: 'person_remove', PersonOff: 'person_off',
    Dashboard: 'dashboard', Analytics: 'analytics', Storage: 'storage', Memory: 'memory', Lan: 'lan', Extension: 'extension',
    Palette: 'palette', Computer: 'computer', Smartphone: 'smartphone', Tablet: 'tablet', Devices: 'devices',
    SettingsRemote: 'remote', Usb: 'usb', LocationSearching: 'crosshair',
};

module.exports = { icons, material, mui };
