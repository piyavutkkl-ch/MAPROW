/* ==========================================================================
   Nokia N9 (MeeGo 1.2 Harmattan) Web OS — Core Application Logic
   Dependency-free ES6, safeStorage fallback for sandboxed previews.
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'meego_hospital_portal_v1';

  const PANE_NAMES = ['Events (กิจกรรม)', 'แอปพลิเคชัน', 'Open Apps'];

  const COLOR_SWATCHES = [
    { id: 'cyan', label: 'Harmattan Cyan', grad: 'linear-gradient(145deg, #00a3f5 0%, #005b96 100%)' },
    { id: 'teal', label: 'Deep Teal', grad: 'linear-gradient(145deg, #14b8a6 0%, #0f5a57 100%)' },
    { id: 'indigo', label: 'Nordic Cobalt', grad: 'linear-gradient(145deg, #3b82f6 0%, #1d4ed8 100%)' },
    { id: 'emerald', label: 'Emerald', grad: 'linear-gradient(145deg, #2ec27e 0%, #157347 100%)' },
    { id: 'amber', label: 'Amber Gold', grad: 'linear-gradient(145deg, #f59e0b 0%, #b45309 100%)' },
    { id: 'coral', label: 'N9 Magenta', grad: 'linear-gradient(145deg, #ec4899 0%, #9d174d 100%)' },
    { id: 'crimson', label: 'Ruby Red', grad: 'linear-gradient(145deg, #ef4444 0%, #991b1b 100%)' },
    { id: 'obsidian', label: 'Carbon Dark', grad: 'linear-gradient(145deg, #334155 0%, #0f172a 100%)' }
  ];

  const BLOCKED_IFRAME_DOMAINS = [
    'youtube.com',
    'youtu.be',
    'google.com',
    'facebook.com',
    'instagram.com',
    'x.com',
    'twitter.com',
    'github.com',
    'notion.so',
    'chatgpt.com',
    'openai.com',
    'claude.ai',
    'line.me',
    'tiktok.com',
    'reddit.com',
    'linkedin.com'
  ];

  /* Crisp inline SVG icons so built-in & starter icons stay razor sharp offline */
  const SVG_ICONS = {
    pharmacy: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="28" height="28" rx="7" fill="#fff" fill-opacity="0.96"/><path d="M24 16v16M16 24h16" stroke="#059669" stroke-width="4.2" stroke-linecap="round"/></svg>`,
    notes: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="9" y="7" width="30" height="34" rx="5" fill="#fff" fill-opacity="0.94"/><path d="M15 16h18M15 23h18M15 30h11" stroke="#b45309" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    clock: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="24" cy="24" r="15" stroke="#fff" stroke-width="2.8"/><path d="M24 14v10l7 4" stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    calc: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="11" y="7" width="26" height="34" rx="5" stroke="#fff" stroke-width="2.5"/><rect x="15" y="12" width="18" height="7" rx="2" fill="#38bdf8"/><circle cx="17" cy="25" r="2" fill="#fff"/><circle cx="24" cy="25" r="2" fill="#fff"/><circle cx="31" cy="25" r="2" fill="#fff"/><circle cx="17" cy="32" r="2" fill="#fff"/><circle cx="24" cy="32" r="2" fill="#fff"/><circle cx="31" cy="32" r="2" fill="#38bdf8"/></svg>`,
    wiki: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 14h6l4.5 14L24 17l3.5 11L32 14h6l-7.5 21h-4L24 26l-2.5 9h-4L10 14Z" fill="#fff"/></svg>`,
    map: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 8c-6.1 0-11 4.9-11 11 0 8.2 11 21 11 21s11-12.8 11-21c0-6.1-4.9-11-11-11Z" fill="#fff" fill-opacity="0.95"/><circle cx="24" cy="19" r="4.2" fill="#0f766e"/></svg>`,
    youtube: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="7" y="13" width="34" height="22" rx="6" fill="#fff"/><path d="M21 19l10 5-10 5V19Z" fill="#dc2626"/></svg>`,
    github: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M24 8C15.16 8 8 15.16 8 24c0 7.08 4.58 13.06 10.94 15.18.8.15 1.1-.35 1.1-.77 0-.38-.02-1.64-.02-2.98-4.02.74-5.06-.98-5.38-1.88-.18-.46-.96-1.88-1.64-2.26-.56-.3-1.36-1.04-.02-1.06 1.26-.02 2.16 1.16 2.46 1.64 1.44 2.42 3.74 1.74 4.66 1.32.14-1.04.56-1.74 1.02-2.14-3.56-.4-7.28-1.78-7.28-7.9 0-1.74.62-3.18 1.64-4.3-.16-.4-.72-2.04.16-4.24 0 0 1.34-.42 4.4 1.64a15.2 15.2 0 0 1 8 0c3.06-2.08 4.4-1.64 4.4-1.64.88 2.2.32 3.84.16 4.24 1.02 1.12 1.64 2.54 1.64 4.3 0 6.14-3.74 7.5-7.3 7.9.58.5 1.08 1.46 1.08 2.96 0 2.14-.02 3.86-.02 4.4 0 .42.3.94 1.1.78A16.01 16.01 0 0 0 40 24c0-8.84-7.16-16-16-16Z" fill="#fff"/></svg>`,
    google: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M38.4 24.4c0-1.1-.1-2.1-.3-3.1H24v6h8.1c-.4 1.9-1.4 3.5-3 4.6v3.8h4.8c2.8-2.6 4.5-6.4 4.5-11.3Z" fill="#fff"/><path d="M24 39c4.1 0 7.5-1.4 10-3.7l-4.8-3.8c-1.3.9-3.1 1.5-5.2 1.5-4 0-7.4-2.7-8.6-6.3h-5v3.9C12.9 35.6 18 39 24 39Z" fill="#e2e8f0"/><path d="M15.4 26.7a9.2 9.2 0 0 1 0-5.4v-3.9h-5a15 15 0 0 0 0 13.2l5-3.9Z" fill="#cbd5e1"/><path d="M24 15c2.2 0 4.2.8 5.8 2.3l4.3-4.3C31.5 10.6 28.1 9 24 9c-6 0-11.1 3.4-13.6 8.4l5 3.9c1.2-3.6 4.6-6.3 8.6-6.3Z" fill="#fff"/></svg>`,
    chatgpt: `<svg class="squircle-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="24" cy="24" r="13" stroke="#fff" stroke-width="2.6" stroke-dasharray="6 3"/><circle cx="24" cy="24" r="5" fill="#fff"/></svg>`
  };

  function createStarterApps() {
    return [
      {
        id: 'web-pharmacy',
        kind: 'web',
        name: 'ห้องยา (Pharmacy)',
        category: 'เภสัชกรรม',
        url: 'https://piyavutkkl-ch.github.io/pharmacy/#/',
        launchMode: 'iframe',
        iconType: 'svg',
        svgKey: 'pharmacy',
        color: 'linear-gradient(145deg, #10b981 0%, #047857 100%)',
        monogram: 'Rx',
        imageDataUrl: ''
      },
      {
        id: 'builtin-notes',
        kind: 'builtin',
        builtinKey: 'notes',
        name: 'โน้ต',
        category: 'ระบบ',
        url: '',
        launchMode: 'iframe',
        iconType: 'svg',
        svgKey: 'notes',
        color: 'linear-gradient(145deg, #f59e0b 0%, #b45309 100%)',
        monogram: 'N',
        imageDataUrl: ''
      },
      {
        id: 'builtin-clock',
        kind: 'builtin',
        builtinKey: 'clock',
        name: 'นาฬิกา',
        category: 'ระบบ',
        url: '',
        launchMode: 'iframe',
        iconType: 'svg',
        svgKey: 'clock',
        color: 'linear-gradient(145deg, #1e293b 0%, #090d14 100%)',
        monogram: 'C',
        imageDataUrl: ''
      },
      {
        id: 'builtin-calc',
        kind: 'builtin',
        builtinKey: 'calc',
        name: 'เครื่องคิดเลข',
        category: 'ระบบ',
        url: '',
        launchMode: 'iframe',
        iconType: 'svg',
        svgKey: 'calc',
        color: 'linear-gradient(145deg, #0095df 0%, #004e7a 100%)',
        monogram: '=',
        imageDataUrl: ''
      },
      {
        id: 'web-wikipedia',
        kind: 'web',
        name: 'Wikipedia',
        category: 'ทำงาน',
        url: 'https://th.wikipedia.org',
        launchMode: 'iframe',
        iconType: 'svg',
        svgKey: 'wiki',
        color: 'linear-gradient(145deg, #475569 0%, #1e293b 100%)',
        monogram: 'W',
        imageDataUrl: ''
      },
      {
        id: 'web-osm',
        kind: 'web',
        name: 'แผนที่ OSM',
        category: 'เครื่องมือ',
        url: 'https://www.openstreetmap.org/export/embed.html?bbox=100.45,13.68,100.62,13.82&layer=mapnik',
        launchMode: 'iframe',
        iconType: 'svg',
        svgKey: 'map',
        color: 'linear-gradient(145deg, #14b8a6 0%, #0f5a57 100%)',
        monogram: 'M',
        imageDataUrl: ''
      },
      {
        id: 'web-youtube',
        kind: 'web',
        name: 'YouTube',
        category: 'บันเทิง',
        url: 'https://www.youtube.com',
        launchMode: 'tab',
        iconType: 'svg',
        svgKey: 'youtube',
        color: 'linear-gradient(145deg, #ef4444 0%, #991b1b 100%)',
        monogram: 'Y',
        imageDataUrl: ''
      },
      {
        id: 'web-github',
        kind: 'web',
        name: 'GitHub',
        category: 'ทำงาน',
        url: 'https://github.com',
        launchMode: 'tab',
        iconType: 'svg',
        svgKey: 'github',
        color: 'linear-gradient(145deg, #334155 0%, #0f172a 100%)',
        monogram: 'G',
        imageDataUrl: ''
      },
      {
        id: 'web-google',
        kind: 'web',
        name: 'Google',
        category: 'เครื่องมือ',
        url: 'https://www.google.com',
        launchMode: 'tab',
        iconType: 'svg',
        svgKey: 'google',
        color: 'linear-gradient(145deg, #2563eb 0%, #1d4ed8 100%)',
        monogram: 'G',
        imageDataUrl: ''
      },
      {
        id: 'web-chatgpt',
        kind: 'web',
        name: 'ChatGPT',
        category: 'ทำงาน',
        url: 'https://chatgpt.com',
        launchMode: 'tab',
        iconType: 'svg',
        svgKey: 'chatgpt',
        color: 'linear-gradient(145deg, #10a37f 0%, #065f46 100%)',
        monogram: 'AI',
        imageDataUrl: ''
      }
    ];
  }

  /* Safe Storage wrapper (survives sandboxed iframes without throwing) */
  const memoryFallback = {};
  const safeStorage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (_err) {
        return Object.prototype.hasOwnProperty.call(memoryFallback, key) ? memoryFallback[key] : null;
      }
    },
    set(key, val) {
      memoryFallback[key] = val;
      try {
        window.localStorage.setItem(key, val);
      } catch (_err) {
        // Ignore storage quota/sandbox denial safely
      }
    }
  };

  const WALLPAPER_PRESETS = [
    {
      id: 'harmattan-silk',
      name: 'Harmattan ClearBlack',
      bg: 'radial-gradient(120% 65% at 22% 18%, rgba(0, 149, 223, 0.14) 0%, rgba(0, 92, 148, 0.06) 42%, transparent 72%), radial-gradient(95% 70% at 86% 84%, rgba(12, 74, 110, 0.16) 0%, rgba(4, 24, 40, 0.05) 48%, transparent 76%), linear-gradient(180deg, #05070a 0%, #030406 55%, #070b10 100%)'
    },
    {
      id: 'n9-cyan-wave',
      name: 'N9 Cyan Silk',
      bg: 'radial-gradient(110% 80% at 15% 20%, rgba(40, 176, 246, 0.42) 0%, rgba(0, 118, 189, 0.16) 45%, transparent 76%), radial-gradient(90% 80% at 88% 78%, rgba(0, 149, 223, 0.34) 0%, rgba(4, 34, 58, 0.22) 50%, transparent 80%), linear-gradient(155deg, #031320 0%, #050910 55%, #02080f 100%)'
    },
    {
      id: 'nordic-aurora',
      name: 'Nordic Aurora',
      bg: 'radial-gradient(115% 65% at 28% 22%, rgba(20, 184, 166, 0.34) 0%, rgba(15, 118, 110, 0.14) 46%, transparent 76%), radial-gradient(95% 70% at 78% 76%, rgba(59, 130, 246, 0.28) 0%, rgba(15, 42, 82, 0.16) 50%, transparent 78%), linear-gradient(175deg, #031014 0%, #05090e 58%, #04111a 100%)'
    },
    {
      id: 'clearblack-pure',
      name: 'AMOLED Pure Black',
      bg: 'linear-gradient(180deg, #000000 0%, #000000 100%)'
    },
    {
      id: 'sunset-copper',
      name: 'Helsinki Sunset',
      bg: 'radial-gradient(105% 70% at 76% 24%, rgba(245, 158, 11, 0.32) 0%, rgba(180, 83, 9, 0.16) 44%, transparent 74%), radial-gradient(95% 75% at 18% 82%, rgba(220, 38, 38, 0.22) 0%, rgba(92, 22, 16, 0.12) 48%, transparent 78%), linear-gradient(170deg, #120906 0%, #080506 58%, #050507 100%)'
    },
    {
      id: 'n9-magenta-silk',
      name: 'N9 Magenta Edition',
      bg: 'radial-gradient(110% 75% at 22% 22%, rgba(236, 72, 153, 0.34) 0%, rgba(157, 23, 77, 0.16) 45%, transparent 75%), radial-gradient(90% 70% at 84% 78%, rgba(190, 24, 93, 0.28) 0%, rgba(76, 5, 25, 0.18) 50%, transparent 78%), linear-gradient(165deg, #17050e 0%, #090407 58%, #0f050a 100%)'
    },
    {
      id: 'emerald-forest',
      name: 'Pine & Mist',
      bg: 'radial-gradient(110% 75% at 75% 22%, rgba(46, 194, 126, 0.28) 0%, rgba(21, 115, 71, 0.14) 44%, transparent 74%), radial-gradient(100% 75% at 20% 82%, rgba(16, 185, 129, 0.2) 0%, rgba(6, 78, 59, 0.14) 48%, transparent 78%), linear-gradient(180deg, #04120c 0%, #040907 58%, #030b08 100%)'
    },
    {
      id: 'graphite-slate',
      name: 'Carbon Titanium',
      bg: 'radial-gradient(120% 70% at 50% 12%, rgba(148, 163, 184, 0.18) 0%, rgba(71, 85, 105, 0.09) 45%, transparent 76%), radial-gradient(95% 75% at 50% 92%, rgba(51, 65, 85, 0.22) 0%, transparent 75%), linear-gradient(180deg, #0f141b 0%, #07090d 55%, #0c1016 100%)'
    }
  ];

  function createDefaultWallpaper() {
    return {
      type: 'preset',
      presetId: 'harmattan-silk',
      customImage: '',
      dim: 15,
      blur: 0
    };
  }

  function createDefaultState() {
    return {
      apps: createStarterApps(),
      notes: [
        {
          id: 'note-1',
          title: 'โน้ตด่วน',
          content: 'ยินดีต้อนรับสู่ Nokia N9 (MeeGo Harmattan) Web OS\n• กด "+ ปักลิงก์" เพื่อเพิ่มเว็บโปรดเป็นไอคอนหน้าโฮม\n• ปัดซ้าย-ขวาเพื่อสลับ Events / แอป / Open Apps'
        },
        {
          id: 'note-2',
          title: 'รายการลิงก์',
          content: 'ตัวอย่างเว็บที่เปิด In-OS iframe ได้ดี:\n- Wikipedia (th.wikipedia.org)\n- OpenStreetMap Embed\n- ลิงก์ YouTube แบบ Embed'
        }
      ],
      activeNoteId: 'note-1',
      eventsFeed: [
        {
          id: 'evt-welcome',
          appId: 'web-wikipedia',
          title: 'Wikipedia พร้อมเปิดใช้งานในหน้าจอ N9',
          subtitle: 'แตะเพื่อเปิดในหน้าต่าง In-OS iframe',
          timestamp: Date.now()
        }
      ],
      switcherDensity: 2,
      wallpaper: createDefaultWallpaper(),
      weatherCity: 'bangkok',
      todos: [
        { id: 'todo-1', text: 'ปักลิงก์เว็บที่ใช้บ่อยไว้หน้าแอป', done: false },
        { id: 'todo-2', text: 'ลองจัดเรียงไอคอนด้วย Drag & Drop', done: true }
      ]
    };
  }

  function sanitizeWallpaper(rawWp) {
    const def = createDefaultWallpaper();
    if (!rawWp || typeof rawWp !== 'object') return def;
    const validPreset = WALLPAPER_PRESETS.some((p) => p.id === rawWp.presetId)
      ? rawWp.presetId
      : def.presetId;
    const customImage = typeof rawWp.customImage === 'string' ? rawWp.customImage : '';
    const type = rawWp.type === 'upload' && customImage ? 'upload' : 'preset';
    const dimNum = Number(rawWp.dim);
    const blurNum = Number(rawWp.blur);
    return {
      type,
      presetId: validPreset,
      customImage,
      dim: Number.isFinite(dimNum) ? Math.max(0, Math.min(75, Math.round(dimNum))) : def.dim,
      blur: Number.isFinite(blurNum) ? Math.max(0, Math.min(16, Math.round(blurNum))) : def.blur
    };
  }

  function loadState() {
    const raw = safeStorage.get(STORAGE_KEY);
    if (!raw) return createDefaultState();
    try {
      const parsed = JSON.parse(raw);
      const defaults = createDefaultState();
      return {
        apps: Array.isArray(parsed.apps) && parsed.apps.length ? parsed.apps : defaults.apps,
        notes: Array.isArray(parsed.notes) && parsed.notes.length ? parsed.notes : defaults.notes,
        activeNoteId: parsed.activeNoteId || defaults.activeNoteId,
        eventsFeed: Array.isArray(parsed.eventsFeed) ? parsed.eventsFeed : defaults.eventsFeed,
        switcherDensity: parsed.switcherDensity === 3 ? 3 : 2,
        wallpaper: sanitizeWallpaper(parsed.wallpaper),
        weatherCity: typeof parsed.weatherCity === 'string' ? parsed.weatherCity : defaults.weatherCity,
        todos: Array.isArray(parsed.todos) ? parsed.todos : defaults.todos
      };
    } catch (_err) {
      return createDefaultState();
    }
  }

  let state = loadState();
  let activePane = 1; // 0 = Events, 1 = Applications, 2 = Open Apps
  let isEditMode = false;
  let activeCategory = 'ทั้งหมด';
  let searchQuery = '';
  let openAppIds = []; // In-OS mounted app IDs
  let currentWindowAppId = null;
  let justMinimizedViaPill = false;
  let isWindowMorphing = false;
  let pendingIconDrag = null;
  let activeIconDrag = null;
  let lastSwapAt = 0;
  const mountedApps = new Map(); // appId -> { el, iframe, onShow }

  function saveState() {
    safeStorage.set(STORAGE_KEY, JSON.stringify(state));
  }

  /* ========================================================================
     DOM References
     ======================================================================== */
  const el = {
    osStage: document.getElementById('os-stage'),
    meegoShell: document.getElementById('meego-shell'),
    meegoWallpaper: document.getElementById('meego-wallpaper'),
    meegoWallpaperLayer: document.getElementById('meego-wallpaper-layer'),
    meegoWallpaperVeil: document.getElementById('meego-wallpaper-veil'),
    statusBar: document.getElementById('status-bar'),
    paneDots: document.getElementById('pane-dots'),

    carouselViewport: document.getElementById('carousel-viewport'),
    carouselTrack: document.getElementById('carousel-track'),
    paneEvents: document.getElementById('pane-events'),
    paneApps: document.getElementById('pane-apps'),
    paneSwitcher: document.getElementById('pane-switcher'),

    eventsClock: document.getElementById('events-clock'),
    eventsDate: document.getElementById('events-date'),
    eventsWebSearchForm: document.getElementById('events-web-search-form'),
    eventsWebSearchInput: document.getElementById('events-web-search-input'),
    weatherCitySelect: document.getElementById('weather-city-select'),
    weatherRefreshBtn: document.getElementById('weather-refresh-btn'),
    weatherIcon: document.getElementById('weather-icon'),
    weatherTemp: document.getElementById('weather-temp'),
    weatherDesc: document.getElementById('weather-desc'),
    todoForm: document.getElementById('todo-form'),
    todoInput: document.getElementById('todo-input'),
    todoList: document.getElementById('todo-list'),
    todoCount: document.getElementById('todo-count'),
    eventsQuickNote: document.getElementById('events-quick-note'),
    eventsNoteStatus: document.getElementById('events-note-status'),
    eventsFeed: document.getElementById('events-feed'),
    eventsClearFeedBtn: document.getElementById('events-clear-feed-btn'),

    openWallpaperBtn: document.getElementById('open-wallpaper-btn'),
    toggleEditBtn: document.getElementById('toggle-edit-btn'),
    openPinBtn: document.getElementById('open-pin-btn'),
    appSearchInput: document.getElementById('app-search-input'),
    appSearchClear: document.getElementById('app-search-clear'),
    categoryBar: document.getElementById('category-bar'),
    editModeBanner: document.getElementById('edit-mode-banner'),
    resetAppsBtn: document.getElementById('reset-apps-btn'),
    appGrid: document.getElementById('app-grid'),

    openAppsCount: document.getElementById('open-apps-count'),
    switcherDensityBtn: document.getElementById('switcher-density-btn'),
    closeAllAppsBtn: document.getElementById('close-all-apps-btn'),
    switcherGrid: document.getElementById('switcher-grid'),

    appWindowLayer: document.getElementById('app-window-layer'),
    appWindowBar: document.querySelector('#app-window-layer .app-window-bar'),
    windowIcon: document.getElementById('window-icon'),
    windowTitle: document.getElementById('window-title'),
    windowHost: document.getElementById('window-host'),
    windowReloadBtn: document.getElementById('window-reload-btn'),
    windowExternalBtn: document.getElementById('window-external-btn'),
    windowMinimizeBtn: document.getElementById('window-minimize-btn'),
    windowCloseBtn: document.getElementById('window-close-btn'),
    mountedAppsHost: document.getElementById('mounted-apps-host'),
    windowSwipeHandle: document.getElementById('window-swipe-handle'),
    windowDragShield: document.getElementById('window-drag-shield'),

    pinModalBackdrop: document.getElementById('pin-modal-backdrop'),
    pinModal: document.getElementById('pin-modal'),
    pinModalTitle: document.getElementById('pin-modal-title'),
    pinCancelBtn: document.getElementById('pin-cancel-btn'),
    pinForm: document.getElementById('pin-form'),
    pinPreviewIcon: document.getElementById('pin-preview-icon'),
    pinPreviewLabel: document.getElementById('pin-preview-label'),
    pinPreviewBadge: document.getElementById('pin-preview-badge'),
    pinUrl: document.getElementById('pin-url'),
    pinDomainHint: document.getElementById('pin-domain-hint'),
    pinYtEmbedBtn: document.getElementById('pin-yt-embed-btn'),
    pinName: document.getElementById('pin-name'),
    pinCategory: document.getElementById('pin-category'),
    pinLaunchMode: document.getElementById('pin-launch-mode'),
    pinIconType: document.getElementById('pin-icon-type'),
    pinMonogramGroup: document.getElementById('pin-monogram-group'),
    pinMonogram: document.getElementById('pin-monogram'),
    pinColorGroup: document.getElementById('pin-color-group'),
    pinColorSwatches: document.getElementById('pin-color-swatches'),
    pinUploadGroup: document.getElementById('pin-upload-group'),
    pinImageFile: document.getElementById('pin-image-file'),
    pinUploadStatus: document.getElementById('pin-upload-status'),
    pinDeleteBtn: document.getElementById('pin-delete-btn'),
    pinSaveBtn: document.getElementById('pin-save-btn'),

    wallpaperModalBackdrop: document.getElementById('wallpaper-modal-backdrop'),
    wallpaperModal: document.getElementById('wallpaper-modal'),
    wallpaperModalTitle: document.getElementById('wallpaper-modal-title'),
    wallpaperCloseBtn: document.getElementById('wallpaper-close-btn'),
    wallpaperPresetsGrid: document.getElementById('wallpaper-presets-grid'),
    wallpaperFileInput: document.getElementById('wallpaper-file-input'),
    wallpaperClearUploadBtn: document.getElementById('wallpaper-clear-upload-btn'),
    wallpaperUploadStatus: document.getElementById('wallpaper-upload-status'),
    wallpaperDimRange: document.getElementById('wallpaper-dim-range'),
    wallpaperDimValue: document.getElementById('wallpaper-dim-value'),
    wallpaperBlurRange: document.getElementById('wallpaper-blur-range'),
    wallpaperBlurValue: document.getElementById('wallpaper-blur-value'),
    wallpaperResetBtn: document.getElementById('wallpaper-reset-btn'),
    wallpaperDoneBtn: document.getElementById('wallpaper-done-btn'),

    toast: document.getElementById('toast')
  };

  /* ========================================================================
     Utilities
     ======================================================================== */
  let toastTimer = null;
  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  function normalizeUrl(raw) {
    let str = (raw || '').trim();
    if (!str) return '';
    if (!/^https?:\/\//i.test(str)) {
      str = 'https://' + str;
    }
    try {
      const parsed = new URL(str);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return '';
      }
      return parsed.href;
    } catch (_err) {
      return '';
    }
  }

  function extractHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, '');
    } catch (_err) {
      return '';
    }
  }

  function suggestNameFromHost(host) {
    if (!host) return 'Web App';
    const root = host.split('.')[0] || host;
    return root.charAt(0).toUpperCase() + root.slice(1);
  }

  function isLikelyBlockedDomain(host) {
    if (!host) return false;
    return BLOCKED_IFRAME_DOMAINS.some((d) => host === d || host.endsWith('.' + d));
  }

  function extractYouTubeEmbedUrl(rawUrl) {
    try {
      const u = new URL(normalizeUrl(rawUrl));
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = u.pathname.split('/').filter(Boolean)[0] || '';
      } else if (host === 'youtube.com' || host === 'm.youtube.com') {
        if (u.pathname === '/watch') {
          videoId = u.searchParams.get('v') || '';
        } else if (u.pathname.startsWith('/shorts/')) {
          videoId = u.pathname.split('/')[2] || '';
        }
      }
      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    } catch (_err) {
      return '';
    }
    return '';
  }

  function formatShortTime(ts) {
    try {
      return new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
    } catch (_err) {
      return '';
    }
  }

  function getFaviconUrl(url) {
    const host = extractHost(url);
    if (!host) return '';
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
  }

  /* Build Squircle visual element safely without broken images */
  function renderSquircleVisual(app, targetNode) {
    targetNode.innerHTML = '';
    targetNode.className = 'squircle-icon';
    if (targetNode === el.pinPreviewIcon) {
      targetNode.classList.add('is-preview');
    }
    targetNode.style.background = app.color || COLOR_SWATCHES[0].grad;

    if (app.iconType === 'svg' && app.svgKey && SVG_ICONS[app.svgKey]) {
      targetNode.innerHTML = SVG_ICONS[app.svgKey];
      return;
    }

    if (app.iconType === 'upload' && app.imageDataUrl) {
      const img = document.createElement('img');
      img.src = app.imageDataUrl;
      img.alt = app.name || 'App icon';
      targetNode.appendChild(img);
      return;
    }

    const monogramText = ((app.monogram || '').trim() || suggestNameFromHost(extractHost(app.url)).slice(0, 2) || 'W').slice(0, 2);
    const monoSpan = document.createElement('span');
    monoSpan.className = 'squircle-monogram';
    monoSpan.textContent = monogramText.toUpperCase();

    if (app.iconType === 'favicon' && app.url) {
      const favUrl = getFaviconUrl(app.url);
      if (favUrl) {
        targetNode.classList.add('has-favicon');
        const img = document.createElement('img');
        img.src = favUrl;
        img.alt = '';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
          targetNode.classList.remove('has-favicon');
          img.remove();
          if (!monoSpan.parentNode) {
            targetNode.appendChild(monoSpan);
          }
        };
        targetNode.appendChild(img);
        return;
      }
    }

    targetNode.appendChild(monoSpan);
  }

  /* ========================================================================
     Clock & Minimalist 3-Dot Morph Controller
     ======================================================================== */
  function updateClockAndDates() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hh}:${mm}`;

    el.eventsClock.textContent = timeStr;

    try {
      const thaiDate = new Intl.DateTimeFormat('th-TH', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);
      el.eventsDate.textContent = thaiDate;
    } catch (_err) {
      el.eventsDate.textContent = now.toDateString();
    }
  }

  /* ========================================================================
     3-Pane Infinite Circular Swipe Carousel Controller
     ======================================================================== */
  function getCircularSlot(paneIdx, centerPane) {
    const diff = (((paneIdx - centerPane) % 3) + 3) % 3;
    return diff === 2 ? -1 : diff;
  }

  function applyCarouselDragOffset(dx, viewportWidth) {
    const w = viewportWidth || el.carouselViewport.clientWidth || 360;
    const ratio = dx / w;
    const panes = [el.paneEvents, el.paneApps, el.paneSwitcher];
    panes.forEach((paneEl, idx) => {
      if (!paneEl) return;
      const baseSlot = getCircularSlot(idx, activePane);
      const offsetPercent = baseSlot * 100 + ratio * 100;
      const distNorm = Math.min(1, Math.abs(baseSlot + ratio));
      const scale = 1 - 0.035 * distNorm;
      const opacity = 1 - 0.28 * distNorm;
      paneEl.style.transform = `translate3d(${offsetPercent.toFixed(2)}%, 0, 0) scale(${scale.toFixed(4)})`;
      paneEl.style.opacity = opacity.toFixed(3);
    });
  }

  function setActivePane(index, immediate) {
    const prevActive = activePane;
    const nextActive = ((index % 3) + 3) % 3;
    activePane = nextActive;
    if (nextActive !== 2) {
      justMinimizedViaPill = false;
    }
    el.meegoShell.setAttribute('data-active-pane', String(nextActive));
    el.carouselTrack.classList.remove('is-dragging');

    const panes = [el.paneEvents, el.paneApps, el.paneSwitcher];
    const instantPanes = [];
    panes.forEach((paneEl, idx) => {
      if (!paneEl) return;
      const prevSlot = getCircularSlot(idx, prevActive);
      const nextSlot = getCircularSlot(idx, nextActive);
      const isInstant = Boolean(immediate) || (prevActive !== nextActive && Math.abs(nextSlot - prevSlot) === 2);
      if (isInstant) {
        paneEl.classList.add('is-pane-instant');
        instantPanes.push(paneEl);
      } else {
        paneEl.classList.remove('is-pane-instant');
      }
      const isActive = idx === nextActive;
      paneEl.classList.toggle('is-pane-active', isActive);
      paneEl.style.transform = `translate3d(${nextSlot * 100}%, 0, 0) scale(${isActive ? 1 : 0.965})`;
      paneEl.style.opacity = isActive ? '1' : '0.72';
    });

    if (instantPanes.length) {
      void el.carouselTrack.offsetWidth;
      requestAnimationFrame(() => {
        instantPanes.forEach((pEl) => pEl.classList.remove('is-pane-instant'));
      });
    }

    const dotBtns = el.paneDots.querySelectorAll('.pane-dot-btn');
    dotBtns.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.pane) === nextActive);
    });

    if (nextActive === 2) {
      requestAnimationFrame(syncSwitcherThumbnailScales);
    }
  }

  let dragSession = null;
  let suppressTileClickUntil = 0;
  let suppressTopBarClickUntil = 0;

  function initCarouselSwipe() {
    const viewport = el.carouselViewport;

    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('input, textarea, select')) return;
      if (activeIconDrag || pendingIconDrag) return;
      if (!el.appWindowLayer.hidden || !el.pinModal.hidden || !el.wallpaperModal.hidden) return;
      if (isEditMode && e.target.closest('.app-tile[data-app-id]')) return;

      dragSession = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastTime: performance.now(),
        vx: 0,
        dx: 0,
        locked: null,
        width: viewport.clientWidth || 360
      };
    });

    viewport.addEventListener('pointermove', (e) => {
      if (activeIconDrag || pendingIconDrag) {
        dragSession = null;
        return;
      }
      if (!dragSession || e.pointerId !== dragSession.pointerId) return;
      const dx = e.clientX - dragSession.startX;
      const dy = e.clientY - dragSession.startY;
      const now = performance.now();
      const dt = Math.max(4, now - dragSession.lastTime);
      const instVx = (e.clientX - dragSession.lastX) / dt;
      dragSession.vx = dragSession.vx * 0.6 + instVx * 0.4;
      dragSession.lastX = e.clientX;
      dragSession.lastTime = now;
      dragSession.dx = dx;

      if (!dragSession.locked) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          dragSession.locked = 'x';
          el.carouselTrack.classList.add('is-dragging');
        } else if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
          dragSession.locked = 'y';
          dragSession = null;
          return;
        }
      }

      if (dragSession.locked === 'x') {
        applyCarouselDragOffset(dx, dragSession.width);
      }
    });

    const endDrag = (e) => {
      if (!dragSession || e.pointerId !== dragSession.pointerId) return;
      const session = dragSession;
      dragSession = null;

      if (session.locked === 'x') {
        suppressTileClickUntil = Date.now() + 260;
        const threshold = Math.min(90, session.width * 0.2);
        if (session.dx < -threshold || (session.dx < -28 && session.vx < -0.35)) {
          setActivePane((activePane + 1) % 3);
        } else if (session.dx > threshold || (session.dx > 28 && session.vx > 0.35)) {
          setActivePane((activePane + 2) % 3);
        } else {
          setActivePane(activePane);
        }
      }
    };

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    el.paneDots.addEventListener('click', (e) => {
      if (isWindowMorphing || Date.now() < suppressTopBarClickUntil) return;

      // 1st click while an app window is open: morph-minimize to Open Apps
      if (!el.appWindowLayer.hidden) {
        minimizeActiveWindow();
        justMinimizedViaPill = true;
        return;
      }

      // 2nd click right after minimizing via top pill: smoothly return to Home
      if (justMinimizedViaPill && activePane === 2) {
        justMinimizedViaPill = false;
        setActivePane(1);
        return;
      }

      const dotBtn = e.target.closest('.pane-dot-btn');
      if (dotBtn) {
        const targetPane = Number(dotBtn.dataset.pane);
        if (targetPane === activePane && activePane !== 1) {
          setActivePane(1);
        } else {
          setActivePane(targetPane);
        }
        return;
      }

      if (activePane !== 1) {
        setActivePane(1);
      }
    });
  }

  /* ========================================================================
     Events Pane (Quick Note + Feed)
     ======================================================================== */
  function syncQuickNoteFromState() {
    const firstNote = state.notes[0];
    if (firstNote && el.eventsQuickNote.value !== firstNote.content) {
      el.eventsQuickNote.value = firstNote.content;
    }
  }

  function pushActivity(app, detail) {
    state.eventsFeed.unshift({
      id: 'evt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      appId: app.id,
      title: app.name,
      subtitle: detail,
      timestamp: Date.now()
    });
    if (state.eventsFeed.length > 15) {
      state.eventsFeed = state.eventsFeed.slice(0, 15);
    }
    saveState();
    renderEventsFeed();
  }

  function renderEventsFeed() {
    el.eventsFeed.innerHTML = '';
    if (!state.eventsFeed.length) {
      const empty = document.createElement('div');
      empty.className = 'feed-empty';
      empty.textContent = 'ยังไม่มีประวัติการเปิดแอปหรือปักลิงก์ล่าสุด';
      el.eventsFeed.appendChild(empty);
      return;
    }

    state.eventsFeed.forEach((item) => {
      const app = state.apps.find((a) => a.id === item.appId);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'feed-item';

      const iconWrap = document.createElement('div');
      iconWrap.className = 'feed-item-icon';
      const squircle = document.createElement('div');
      renderSquircleVisual(
        app || { name: item.title, monogram: item.title.slice(0, 2), color: COLOR_SWATCHES[0].grad },
        squircle
      );
      iconWrap.appendChild(squircle);

      const body = document.createElement('div');
      body.className = 'feed-item-body';
      const title = document.createElement('div');
      title.className = 'feed-item-title';
      title.textContent = item.title;
      const sub = document.createElement('div');
      sub.className = 'feed-item-sub';
      sub.textContent = item.subtitle;
      body.appendChild(title);
      body.appendChild(sub);

      const time = document.createElement('div');
      time.className = 'feed-item-time';
      time.textContent = formatShortTime(item.timestamp);

      row.appendChild(iconWrap);
      row.appendChild(body);
      row.appendChild(time);

      row.addEventListener('click', () => {
        if (app) {
          launchApp(app, row);
        } else {
          showToast('ไอคอนนี้ถูกลบออกจากหน้าโฮมแล้ว');
        }
      });

      el.eventsFeed.appendChild(row);
    });
  }

  /* ========================================================================
     Applications Grid, Edit Mode & Free Drag & Drop Reorder
     ======================================================================== */
  function setEditMode(enabled) {
    isEditMode = Boolean(enabled);
    el.appGrid.classList.toggle('is-editing', isEditMode);
    el.toggleEditBtn.classList.toggle('is-active', isEditMode);
    el.toggleEditBtn.textContent = isEditMode ? 'เสร็จสิ้น' : 'แก้ไข';
    el.editModeBanner.hidden = !isEditMode;
    renderAppGrid();
  }

  function deleteAppById(appId) {
    const idx = state.apps.findIndex((a) => a.id === appId);
    if (idx === -1) return;
    const target = state.apps[idx];
    if (target.kind === 'builtin') return;
    closeAppWindow(appId);
    state.apps.splice(idx, 1);
    saveState();
    renderAppGrid();
    renderEventsFeed();
    showToast(`ลบ "${target.name}" แล้ว`);
  }

  function startIconDrag(appId, tile, pointerId, clientX, clientY, opts) {
    if (!tile) return;
    dragSession = null;

    const rect = tile.getBoundingClientRect();
    const ghost = tile.cloneNode(true);
    ghost.removeAttribute('tabindex');
    ghost.classList.add('drag-ghost');
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;

    const offsetX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const offsetY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    ghost.style.transform = `translate3d(${clientX - offsetX}px, ${clientY - offsetY}px, 0) scale(1.12)`;
    document.body.appendChild(ghost);

    tile.classList.add('is-drag-placeholder');
    el.appGrid.classList.add('is-dragging-icon');

    try {
      tile.setPointerCapture(pointerId);
    } catch (_err) {
      // Ignore synthetic/touch pointer capture edge cases
    }

    activeIconDrag = {
      appId,
      tile,
      ghost,
      pointerId,
      offsetX,
      offsetY,
      didReorder: false,
      fromHold: Boolean(opts && opts.fromHold)
    };
  }

  function reorderAppsLive(dragAppId, targetAppId) {
    if (dragAppId === targetAppId) return;
    const fromIndex = state.apps.findIndex((a) => a.id === dragAppId);
    const toIndex = state.apps.findIndex((a) => a.id === targetAppId);
    if (fromIndex === -1 || toIndex === -1) return;

    const tileNodes = Array.from(el.appGrid.querySelectorAll('.app-tile[data-app-id]'));
    const beforeRects = new Map();
    tileNodes.forEach((node) => {
      beforeRects.set(node.dataset.appId, node.getBoundingClientRect());
    });

    const [moved] = state.apps.splice(fromIndex, 1);
    state.apps.splice(toIndex, 0, moved);

    const dragNode = tileNodes.find((n) => n.dataset.appId === dragAppId);
    const targetNode = tileNodes.find((n) => n.dataset.appId === targetAppId);
    if (dragNode && targetNode) {
      if (fromIndex < toIndex) {
        el.appGrid.insertBefore(dragNode, targetNode.nextSibling);
      } else {
        el.appGrid.insertBefore(dragNode, targetNode);
      }
    }

    const updatedNodes = Array.from(el.appGrid.querySelectorAll('.app-tile[data-app-id]'));
    updatedNodes.forEach((node) => {
      const oldRect = beforeRects.get(node.dataset.appId);
      if (!oldRect) return;
      const newRect = node.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      node.style.transition = 'none';
      node.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });

    // Force layout flush before FLIP transition
    void el.appGrid.offsetWidth;

    updatedNodes.forEach((node) => {
      if (!node.style.transform) return;
      node.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      node.style.transform = '';
      setTimeout(() => {
        node.style.transition = '';
      }, 240);
    });

    if (activeIconDrag) {
      activeIconDrag.didReorder = true;
    }
    lastSwapAt = Date.now();
  }

  function handleIconDragMove(e) {
    if (pendingIconDrag && e.pointerId === pendingIconDrag.pointerId) {
      const dist = Math.hypot(e.clientX - pendingIconDrag.startX, e.clientY - pendingIconDrag.startY);
      if (dist > 6) {
        const p = pendingIconDrag;
        pendingIconDrag = null;
        startIconDrag(p.appId, p.tile, e.pointerId, e.clientX, e.clientY);
      }
    }

    if (!activeIconDrag || e.pointerId !== activeIconDrag.pointerId) return;

    const gx = e.clientX - activeIconDrag.offsetX;
    const gy = e.clientY - activeIconDrag.offsetY;
    activeIconDrag.ghost.style.transform = `translate3d(${gx}px, ${gy}px, 0) scale(1.12)`;

    const scrollArea = el.paneApps.querySelector('.pane-scroll');
    if (scrollArea) {
      const sRect = scrollArea.getBoundingClientRect();
      if (e.clientY < sRect.top + 48) {
        scrollArea.scrollTop -= 8;
      } else if (e.clientY > sRect.bottom - 48) {
        scrollArea.scrollTop += 8;
      }
    }

    if (Date.now() - lastSwapAt < 85) return;

    const candidates = Array.from(el.appGrid.querySelectorAll('.app-tile[data-app-id]'));
    for (let i = 0; i < candidates.length; i += 1) {
      const node = candidates[i];
      const targetId = node.dataset.appId;
      if (!targetId || targetId === activeIconDrag.appId) continue;
      const r = node.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        reorderAppsLive(activeIconDrag.appId, targetId);
        break;
      }
    }
  }

  function finishIconDrag(e) {
    if (pendingIconDrag && (!e || e.pointerId === pendingIconDrag.pointerId)) {
      pendingIconDrag = null;
    }
    if (!activeIconDrag || (e && e.pointerId !== activeIconDrag.pointerId)) return;

    const session = activeIconDrag;
    activeIconDrag = null;

    if (session.ghost && session.ghost.parentNode) {
      session.ghost.remove();
    }
    if (session.tile) {
      session.tile.classList.remove('is-drag-placeholder');
      try {
        session.tile.releasePointerCapture(session.pointerId);
      } catch (_err) {
        // Ignore if not captured
      }
    }
    el.appGrid.classList.remove('is-dragging-icon');
    suppressTileClickUntil = Date.now() + 260;

    if (session.didReorder) {
      saveState();
      showToast('บันทึกตำแหน่งไอคอนแล้ว');
    }
  }

  function initDragAndDropGlobalListeners() {
    window.addEventListener('pointermove', handleIconDragMove);
    window.addEventListener('pointerup', finishIconDrag);
    window.addEventListener('pointercancel', finishIconDrag);
  }

  function renderCategoryBar() {
    if (!el.categoryBar) return;
    const baseCats = ['ทั้งหมด'];
    state.apps.forEach((a) => {
      const cat = a.category || (a.kind === 'builtin' ? 'ระบบ' : 'ทั่วไป');
      if (!baseCats.includes(cat)) baseCats.push(cat);
    });
    if (!baseCats.includes(activeCategory)) {
      activeCategory = 'ทั้งหมด';
    }
    el.categoryBar.innerHTML = '';
    baseCats.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-chip' + (activeCategory === cat ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeCategory === cat));
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderCategoryBar();
        renderAppGrid();
      });
      el.categoryBar.appendChild(btn);
    });
  }

  function renderAppGrid() {
    renderCategoryBar();
    el.appGrid.innerHTML = '';

    const q = searchQuery.trim().toLowerCase();
    const visibleApps = state.apps.filter((app) => {
      const cat = app.category || (app.kind === 'builtin' ? 'ระบบ' : 'ทั่วไป');
      if (activeCategory !== 'ทั้งหมด' && cat !== activeCategory) return false;
      if (q) {
        const matchName = (app.name || '').toLowerCase().includes(q);
        const matchUrl = (app.url || '').toLowerCase().includes(q);
        const matchCat = cat.toLowerCase().includes(q);
        return matchName || matchUrl || matchCat;
      }
      return true;
    });

    if (!visibleApps.length) {
      const empty = document.createElement('div');
      empty.className = 'app-empty-search';
      empty.textContent = q
        ? `ไม่พบแอปหรือลิงก์ที่ตรงกับ "${searchQuery.trim()}"`
        : `ยังไม่มีไอคอนในหมวด "${activeCategory}"`;
      el.appGrid.appendChild(empty);
    }

    visibleApps.forEach((app) => {
      const tile = document.createElement('div');
      tile.className = 'app-tile';
      tile.dataset.appId = app.id;
      tile.setAttribute('role', 'listitem');
      tile.tabIndex = 0;

      const shadowBox = document.createElement('div');
      shadowBox.className = 'app-tile-shadow';

      const squircle = document.createElement('div');
      renderSquircleVisual(app, squircle);
      shadowBox.appendChild(squircle);

      if (app.kind === 'web' && (app.launchMode === 'tab' || app.launchMode === 'popup')) {
        const modePill = document.createElement('span');
        modePill.className = 'app-mode-pill';
        modePill.textContent = app.launchMode === 'popup' ? '❐' : '↗';
        modePill.title = app.launchMode === 'popup' ? 'เปิดแบบหน้าต่างแยก' : 'เปิดในแท็บใหม่';
        shadowBox.appendChild(modePill);
      }

      if (openAppIds.includes(app.id)) {
        const dot = document.createElement('span');
        dot.className = 'app-running-dot';
        dot.title = 'กำลังเปิดทำงานอยู่';
        shadowBox.appendChild(dot);
      }

      if (isEditMode) {
        if (app.kind === 'web') {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'tile-badge-btn is-delete';
          delBtn.textContent = '×';
          delBtn.title = `ลบ ${app.name}`;
          delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteAppById(app.id);
          });

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'tile-badge-btn is-edit';
          editBtn.textContent = '✎';
          editBtn.title = `แก้ไข ${app.name}`;
          editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openPinModal(app);
          });

          shadowBox.appendChild(delBtn);
          shadowBox.appendChild(editBtn);
        } else {
          const lock = document.createElement('span');
          lock.className = 'tile-lock-badge';
          lock.textContent = '•';
          lock.title = 'แอประบบเริ่มต้น (ลากสลับตำแหน่งได้)';
          shadowBox.appendChild(lock);
        }
      }

      const label = document.createElement('span');
      label.className = 'app-tile-label';
      label.textContent = app.name;

      tile.appendChild(shadowBox);
      tile.appendChild(label);

      /* Edit Mode Drag & Drop + Normal Mode Seamless Long-Press -> Drag */
      let holdTimer = null;
      let triggeredHold = false;
      let holdStartX = 0;
      let holdStartY = 0;
      let lastX = 0;
      let lastY = 0;

      tile.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.target.closest('.tile-badge-btn')) return;

        if (isEditMode) {
          pendingIconDrag = {
            appId: app.id,
            tile,
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY
          };
          return;
        }

        triggeredHold = false;
        holdStartX = e.clientX;
        holdStartY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        const holdPointerId = e.pointerId;

        holdTimer = setTimeout(() => {
          triggeredHold = true;
          dragSession = null;
          setEditMode(true);
          const freshTile = Array.from(el.appGrid.children).find(
            (n) => n.dataset && n.dataset.appId === app.id
          );
          startIconDrag(app.id, freshTile, holdPointerId, lastX, lastY, { fromHold: true });
          showToast('โหมดจัดเรียง: ลากเพื่อย้ายตำแหน่งไอคอน');
        }, 420);
      });

      const cancelHold = () => clearTimeout(holdTimer);
      tile.addEventListener('pointerup', cancelHold);
      tile.addEventListener('pointercancel', cancelHold);
      tile.addEventListener('pointermove', (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (holdTimer && Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 8) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
      });

      const handleActivate = () => {
        if (Date.now() < suppressTileClickUntil || triggeredHold) return;
        if (isEditMode) {
          if (app.kind === 'web') {
            openPinModal(app);
          } else {
            showToast('แอประบบเริ่มต้น: ลากเพื่อสลับตำแหน่งได้');
          }
          return;
        }
        launchApp(app, tile);
      };

      tile.addEventListener('click', handleActivate);
      tile.addEventListener('keydown', (e) => {
        if (isEditMode && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          e.stopPropagation();
          const idx = state.apps.findIndex((a) => a.id === app.id);
          const nextIdx = e.key === 'ArrowLeft' ? idx - 1 : idx + 1;
          if (idx !== -1 && nextIdx >= 0 && nextIdx < state.apps.length) {
            const [moved] = state.apps.splice(idx, 1);
            state.apps.splice(nextIdx, 0, moved);
            saveState();
            renderAppGrid();
            const movedNode = Array.from(el.appGrid.children).find(
              (n) => n.dataset && n.dataset.appId === app.id
            );
            if (movedNode) movedNode.focus();
            showToast('บันทึกตำแหน่งไอคอนแล้ว');
          }
          return;
        }

        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate();
        }
      });

      el.appGrid.appendChild(tile);
    });

    /* Final "+ ปักลิงก์" Squircle Tile */
    const addTile = document.createElement('button');
    addTile.type = 'button';
    addTile.className = 'app-tile is-add-tile';
    addTile.innerHTML = `
      <div class="app-tile-shadow">
        <div class="squircle-icon"><span class="add-plus">+</span></div>
      </div>
      <span class="app-tile-label">ปักลิงก์</span>
    `;
    addTile.addEventListener('click', () => {
      if (Date.now() < suppressTileClickUntil) return;
      openPinModal(null);
    });
    el.appGrid.appendChild(addTile);
  }

  /* ========================================================================
     Harmattan Wallpaper Studio Controller
     ======================================================================== */
  function applyWallpaper() {
    const wp = state.wallpaper || createDefaultWallpaper();
    const layer = el.meegoWallpaperLayer;
    const veil = el.meegoWallpaperVeil;

    if (wp.type === 'upload' && wp.customImage) {
      layer.style.background = 'none';
      layer.style.backgroundImage = `url("${wp.customImage}")`;
      layer.style.backgroundSize = 'cover';
      layer.style.backgroundPosition = 'center';
      layer.style.backgroundRepeat = 'no-repeat';
    } else {
      const preset = WALLPAPER_PRESETS.find((p) => p.id === wp.presetId) || WALLPAPER_PRESETS[0];
      layer.style.backgroundImage = '';
      layer.style.background = preset.bg;
      layer.style.backgroundSize = 'cover';
      layer.style.backgroundPosition = 'center';
      layer.style.backgroundRepeat = 'no-repeat';
    }

    const blurVal = Math.max(0, Math.min(16, Number(wp.blur) || 0));
    const dimVal = Math.max(0, Math.min(75, Number(wp.dim) || 0));

    layer.style.filter = blurVal > 0 ? `blur(${blurVal}px)` : 'none';
    layer.style.transform = blurVal > 0 ? 'scale(1.04)' : 'scale(1)';
    veil.style.background = `rgba(0, 0, 0, ${dimVal / 100})`;
  }

  function renderWallpaperPresets() {
    el.wallpaperPresetsGrid.innerHTML = '';
    const wp = state.wallpaper;

    WALLPAPER_PRESETS.forEach((preset) => {
      const card = document.createElement('button');
      card.type = 'button';
      const isSelected = wp.type === 'preset' && wp.presetId === preset.id;
      card.className = 'wallpaper-preset-card' + (isSelected ? ' is-selected' : '');
      card.style.background = preset.bg;

      const label = document.createElement('span');
      label.className = 'wallpaper-preset-label';
      label.textContent = preset.name;

      const check = document.createElement('span');
      check.className = 'wallpaper-preset-check';
      check.textContent = '✓';

      card.appendChild(label);
      card.appendChild(check);

      card.addEventListener('click', () => {
        state.wallpaper.type = 'preset';
        state.wallpaper.presetId = preset.id;
        saveState();
        applyWallpaper();
        syncWallpaperModalControls();
        showToast(`เปลี่ยนพื้นหลังเป็น ${preset.name}`);
      });

      el.wallpaperPresetsGrid.appendChild(card);
    });
  }

  function syncWallpaperModalControls() {
    const wp = state.wallpaper;
    renderWallpaperPresets();
    el.wallpaperDimRange.value = String(wp.dim);
    el.wallpaperDimValue.textContent = `${wp.dim}%`;
    el.wallpaperBlurRange.value = String(wp.blur);
    el.wallpaperBlurValue.textContent = `${wp.blur} px`;
    const hasCustom = Boolean(wp.customImage);
    el.wallpaperClearUploadBtn.hidden = !hasCustom;
    el.wallpaperUploadStatus.textContent = wp.type === 'upload' && hasCustom
      ? 'กำลังใช้รูปภาพที่อัปโหลด (เลือกไฟล์ใหม่เพื่อเปลี่ยน)'
      : hasCustom
        ? 'มีรูปที่อัปโหลดเก็บไว้แล้ว (แตะ "ลบรูปที่อัปโหลด" หรือเลือกไฟล์ใหม่)'
        : 'รองรับ JPG / PNG / WebP ระบบจะปรับขนาดให้เหมาะกับหน้าจออัตโนมัติ';
  }

  function resizeWallpaperImageToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const encode = (maxSide, quality) => {
            const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * ratio));
            const h = Math.max(1, Math.round(img.height * ratio));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            return canvas.toDataURL('image/jpeg', quality);
          };

          let dataUrl = encode(1280, 0.8);
          if (dataUrl.length > 900000) {
            dataUrl = encode(900, 0.7);
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function openWallpaperModal() {
    syncWallpaperModalControls();
    el.wallpaperFileInput.value = '';
    el.wallpaperModalBackdrop.hidden = false;
    el.wallpaperModal.hidden = false;
  }

  function closeWallpaperModal() {
    el.wallpaperModal.hidden = true;
    el.wallpaperModalBackdrop.hidden = true;
  }

  function initWallpaperModalEvents() {
    el.wallpaperCloseBtn.addEventListener('click', closeWallpaperModal);
    el.wallpaperDoneBtn.addEventListener('click', closeWallpaperModal);
    el.wallpaperModalBackdrop.addEventListener('click', closeWallpaperModal);

    el.wallpaperDimRange.addEventListener('input', () => {
      state.wallpaper.dim = Number(el.wallpaperDimRange.value) || 0;
      el.wallpaperDimValue.textContent = `${state.wallpaper.dim}%`;
      applyWallpaper();
      saveState();
    });

    el.wallpaperBlurRange.addEventListener('input', () => {
      state.wallpaper.blur = Number(el.wallpaperBlurRange.value) || 0;
      el.wallpaperBlurValue.textContent = `${state.wallpaper.blur} px`;
      applyWallpaper();
      saveState();
    });

    el.wallpaperFileInput.addEventListener('change', async () => {
      const file = el.wallpaperFileInput.files && el.wallpaperFileInput.files[0];
      if (!file) return;
      try {
        const dataUrl = await resizeWallpaperImageToDataUrl(file);
        state.wallpaper.customImage = dataUrl;
        state.wallpaper.type = 'upload';
        saveState();
        applyWallpaper();
        syncWallpaperModalControls();
        showToast(`ตั้งค่ารูป "${file.name}" เป็นพื้นหลังแล้ว`);
      } catch (_err) {
        showToast('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้');
      }
    });

    el.wallpaperClearUploadBtn.addEventListener('click', () => {
      state.wallpaper.customImage = '';
      state.wallpaper.type = 'preset';
      saveState();
      applyWallpaper();
      syncWallpaperModalControls();
      showToast('ลบรูปพื้นหลังที่อัปโหลดแล้ว');
    });

    el.wallpaperResetBtn.addEventListener('click', () => {
      state.wallpaper = createDefaultWallpaper();
      saveState();
      applyWallpaper();
      syncWallpaperModalControls();
      showToast('คืนค่าภาพพื้นหลังเริ่มต้นแล้ว');
    });
  }

  /* ========================================================================
     Built-in Harmattan Apps (Notes, Clock, Calculator)
     ======================================================================== */
  function buildBuiltinNotesApp() {
    const root = document.createElement('div');
    root.className = 'builtin-app';

    const layout = document.createElement('div');
    layout.className = 'notes-layout';

    const toolbar = document.createElement('div');
    toolbar.className = 'notes-toolbar';

    const tabs = document.createElement('div');
    tabs.className = 'notes-tabs';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'harmattan-chip-btn is-accent';
    addBtn.textContent = '+ โน้ตใหม่';

    toolbar.appendChild(tabs);
    toolbar.appendChild(addBtn);

    const editor = document.createElement('textarea');
    editor.className = 'notes-editor';
    editor.placeholder = 'พิมพ์ข้อความโน้ตของคุณที่นี่...';

    const renderTabs = () => {
      tabs.innerHTML = '';
      state.notes.forEach((n, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'note-tab-btn' + (n.id === state.activeNoteId ? ' is-active' : '');
        btn.textContent = n.title || `โน้ต ${i + 1}`;
        btn.addEventListener('click', () => {
          state.activeNoteId = n.id;
          saveState();
          renderTabs();
          editor.value = n.content;
        });
        tabs.appendChild(btn);
      });
    };

    const syncFromState = () => {
      const current = state.notes.find((n) => n.id === state.activeNoteId) || state.notes[0];
      if (current && editor.value !== current.content) {
        editor.value = current.content;
      }
      renderTabs();
    };

    editor.addEventListener('input', () => {
      const current = state.notes.find((n) => n.id === state.activeNoteId) || state.notes[0];
      if (!current) return;
      current.content = editor.value;
      saveState();
      if (state.notes[0] && current.id === state.notes[0].id) {
        syncQuickNoteFromState();
      }
      renderSwitcher();
    });

    addBtn.addEventListener('click', () => {
      const newNote = {
        id: 'note-' + Date.now(),
        title: `โน้ต ${state.notes.length + 1}`,
        content: ''
      };
      state.notes.push(newNote);
      state.activeNoteId = newNote.id;
      saveState();
      syncFromState();
      editor.focus();
    });

    syncFromState();
    layout.appendChild(toolbar);
    layout.appendChild(editor);
    root.appendChild(layout);

    return { el: root, onShow: syncFromState };
  }

  function buildBuiltinClockApp() {
    const root = document.createElement('div');
    root.className = 'builtin-app clock-app';

    const bigTime = document.createElement('div');
    bigTime.className = 'clock-big-time';
    const bigDate = document.createElement('div');
    bigDate.className = 'clock-big-date';

    const swCard = document.createElement('div');
    swCard.className = 'stopwatch-card';
    swCard.innerHTML = `
      <div style="font-size:12px;color:#8b96a6;">นาฬิกาจับเวลา (Stopwatch)</div>
      <div class="stopwatch-readout">00:00.00</div>
      <div class="stopwatch-controls">
        <button type="button" class="harmattan-btn is-primary" data-sw="toggle">เริ่ม</button>
        <button type="button" class="harmattan-btn" data-sw="lap">รอบ (Lap)</button>
        <button type="button" class="harmattan-btn" data-sw="reset">รีเซ็ต</button>
      </div>
      <div class="stopwatch-laps"></div>
    `;

    const readout = swCard.querySelector('.stopwatch-readout');
    const toggleBtn = swCard.querySelector('[data-sw="toggle"]');
    const lapBtn = swCard.querySelector('[data-sw="lap"]');
    const resetBtn = swCard.querySelector('[data-sw="reset"]');
    const lapsEl = swCard.querySelector('.stopwatch-laps');

    let running = false;
    let elapsedMs = 0;
    let lastTick = 0;
    let laps = [];
    let rafId = null;

    const formatMs = (ms) => {
      const totalCentis = Math.floor(ms / 10);
      const centis = String(totalCentis % 100).padStart(2, '0');
      const totalSec = Math.floor(totalCentis / 100);
      const secs = String(totalSec % 60).padStart(2, '0');
      const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
      return `${mins}:${secs}.${centis}`;
    };

    const syncClock = () => {
      const now = new Date();
      bigTime.textContent = now.toTimeString().slice(0, 8);
      try {
        bigDate.textContent = new Intl.DateTimeFormat('th-TH', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(now);
      } catch (_err) {
        bigDate.textContent = now.toDateString();
      }
    };

    const tickStopwatch = () => {
      if (!running) return;
      const now = performance.now();
      elapsedMs += now - lastTick;
      lastTick = now;
      readout.textContent = formatMs(elapsedMs);
      rafId = requestAnimationFrame(tickStopwatch);
    };

    toggleBtn.addEventListener('click', () => {
      running = !running;
      if (running) {
        lastTick = performance.now();
        toggleBtn.textContent = 'หยุด';
        tickStopwatch();
      } else {
        toggleBtn.textContent = 'เริ่มต่อ';
        cancelAnimationFrame(rafId);
      }
    });

    lapBtn.addEventListener('click', () => {
      if (elapsedMs === 0) return;
      laps.unshift(formatMs(elapsedMs));
      lapsEl.innerHTML = laps
        .map((val, i) => `<div class="lap-row"><span>รอบที่ ${laps.length - i}</span><span>${val}</span></div>`)
        .join('');
    });

    resetBtn.addEventListener('click', () => {
      running = false;
      cancelAnimationFrame(rafId);
      elapsedMs = 0;
      laps = [];
      readout.textContent = '00:00.00';
      toggleBtn.textContent = 'เริ่ม';
      lapsEl.innerHTML = '';
    });

    syncClock();
    const clockInterval = setInterval(() => {
      if (!document.body.contains(root)) {
        clearInterval(clockInterval);
        cancelAnimationFrame(rafId);
        return;
      }
      syncClock();
    }, 1000);

    root.appendChild(bigTime);
    root.appendChild(bigDate);
    root.appendChild(swCard);

    return { el: root, onShow: syncClock };
  }

  function buildBuiltinCalcApp() {
    const root = document.createElement('div');
    root.className = 'builtin-app';

    const wrap = document.createElement('div');
    wrap.className = 'calc-app';

    wrap.innerHTML = `
      <div class="calc-display">
        <div class="calc-expr"></div>
        <div class="calc-val">0</div>
      </div>
      <div class="calc-grid">
        <button type="button" class="calc-key is-muted" data-k="C">C</button>
        <button type="button" class="calc-key is-muted" data-k="DEL">⌫</button>
        <button type="button" class="calc-key is-muted" data-k="%">%</button>
        <button type="button" class="calc-key is-op" data-k="/">÷</button>
        <button type="button" class="calc-key" data-k="7">7</button>
        <button type="button" class="calc-key" data-k="8">8</button>
        <button type="button" class="calc-key" data-k="9">9</button>
        <button type="button" class="calc-key is-op" data-k="*">×</button>
        <button type="button" class="calc-key" data-k="4">4</button>
        <button type="button" class="calc-key" data-k="5">5</button>
        <button type="button" class="calc-key" data-k="6">6</button>
        <button type="button" class="calc-key is-op" data-k="-">−</button>
        <button type="button" class="calc-key" data-k="1">1</button>
        <button type="button" class="calc-key" data-k="2">2</button>
        <button type="button" class="calc-key" data-k="3">3</button>
        <button type="button" class="calc-key is-op" data-k="+">+</button>
        <button type="button" class="calc-key is-wide" data-k="0">0</button>
        <button type="button" class="calc-key" data-k=".">.</button>
        <button type="button" class="calc-key is-eq" data-k="=">=</button>
      </div>
    `;

    const exprEl = wrap.querySelector('.calc-expr');
    const valEl = wrap.querySelector('.calc-val');

    let current = '0';
    let previous = null;
    let operator = null;
    let resetNext = false;

    const compute = (a, b, op) => {
      if (op === '+') return a + b;
      if (op === '-') return a - b;
      if (op === '*') return a * b;
      if (op === '/') return b === 0 ? NaN : a / b;
      return b;
    };

    const formatNum = (num) => {
      if (!Number.isFinite(num)) return 'Error';
      return String(Math.round(num * 1e10) / 1e10);
    };

    const updateUI = () => {
      valEl.textContent = current;
      exprEl.textContent = previous !== null && operator ? `${previous} ${operator}` : '';
    };

    wrap.querySelectorAll('.calc-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.k;
        if (k === 'C') {
          current = '0';
          previous = null;
          operator = null;
          resetNext = false;
        } else if (k === 'DEL') {
          if (resetNext) {
            current = '0';
            resetNext = false;
          } else {
            current = current.length > 1 ? current.slice(0, -1) : '0';
          }
        } else if (k === '%') {
          current = formatNum((parseFloat(current) || 0) / 100);
        } else if (['+', '-', '*', '/'].includes(k)) {
          const num = parseFloat(current);
          if (previous !== null && operator && !resetNext) {
            const res = compute(previous, num, operator);
            previous = Number.isFinite(res) ? res : 0;
            current = formatNum(res);
          } else {
            previous = Number.isFinite(num) ? num : 0;
          }
          operator = k;
          resetNext = true;
        } else if (k === '=') {
          if (previous !== null && operator) {
            const res = compute(previous, parseFloat(current) || 0, operator);
            current = formatNum(res);
            previous = null;
            operator = null;
            resetNext = true;
          }
        } else if (k === '.') {
          if (resetNext) {
            current = '0.';
            resetNext = false;
          } else if (!current.includes('.')) {
            current += '.';
          }
        } else {
          if (resetNext || current === '0') {
            current = k;
            resetNext = false;
          } else if (current.length < 14) {
            current += k;
          }
        }
        updateUI();
      });
    });

    root.appendChild(wrap);
    return { el: root };
  }

  /* ========================================================================
     App Window & Multitasking Switcher Manager
     ======================================================================== */
  function createIframeAppInstance(app) {
    const wrapper = document.createElement('div');
    wrapper.className = 'iframe-wrapper';

    const stage = document.createElement('div');
    stage.className = 'iframe-stage';

    const loader = document.createElement('div');
    loader.className = 'iframe-loader';
    loader.innerHTML = `<div class="harmattan-spinner"></div><span>กำลังโหลด ${app.name}...</span>`;

    const iframe = document.createElement('iframe');
    iframe.src = app.url;
    iframe.title = app.name;
    iframe.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms allow-popups allow-presentation');
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen');
    iframe.addEventListener('load', () => {
      loader.hidden = true;
    });
    setTimeout(() => {
      loader.hidden = true;
    }, 3500);

    stage.appendChild(loader);
    stage.appendChild(iframe);
    wrapper.appendChild(stage);

    return {
      el: wrapper,
      reload() {
        loader.hidden = false;
        iframe.src = app.url;
      }
    };
  }

  function mountAppInstance(app) {
    if (mountedApps.has(app.id)) {
      return mountedApps.get(app.id);
    }

    let instance;
    if (app.kind === 'builtin') {
      if (app.builtinKey === 'notes') instance = buildBuiltinNotesApp();
      else if (app.builtinKey === 'clock') instance = buildBuiltinClockApp();
      else instance = buildBuiltinCalcApp();
    } else {
      instance = createIframeAppInstance(app);
    }

    instance.el.classList.add('mounted-app-instance');
    el.mountedAppsHost.appendChild(instance.el);
    mountedApps.set(app.id, instance);
    return instance;
  }

  function safeMoveNode(parent, node) {
    if (!parent || !node) return;
    if (node.parentNode === parent) return;
    if (typeof parent.moveBefore === 'function' && parent.isConnected && node.isConnected) {
      try {
        parent.moveBefore(node, null);
        return;
      } catch (_err) {
        // Fallback to appendChild
      }
    }
    parent.appendChild(node);
  }

  function syncSwitcherThumbnailScales() {
    const vw = Math.max(390, Math.round(el.meegoShell.clientWidth || 1024));
    const vh = Math.max(480, Math.round((el.meegoShell.clientHeight || 640) - 112));
    el.switcherGrid.querySelectorAll('.switcher-card-live-stage').forEach((stage) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 20) {
        const scale = rect.width / vw;
        stage.style.setProperty('--live-vw', `${vw}px`);
        stage.style.setProperty('--live-vh', `${vh}px`);
        stage.style.setProperty('--live-scale', scale.toFixed(5));
      }
    });
  }

  function dockAppToSwitcherCard(appId) {
    if (!appId) return;
    const inst = mountedApps.get(appId);
    if (!inst) return;
    let card = el.switcherGrid.querySelector(`.switcher-card[data-app-id="${appId}"]`);
    if (!card) {
      renderSwitcher();
      card = el.switcherGrid.querySelector(`.switcher-card[data-app-id="${appId}"]`);
    }
    if (!card) return;
    const stage = card.querySelector('.switcher-card-live-stage');
    if (!stage) return;
    inst.el.classList.add('is-active');
    safeMoveNode(stage, inst.el);
    if (typeof inst.onShow === 'function') {
      inst.onShow();
    }
    syncSwitcherThumbnailScales();
  }

  function undockAppToWindowHost(appId) {
    if (!appId) return;
    const inst = mountedApps.get(appId);
    if (!inst) return;
    safeMoveNode(el.mountedAppsHost, inst.el);
  }

  let activeWindowAnim = null;
  let windowSwipeSession = null;
  let topBarPaneDragSession = null;
  let activeViewportBounceAnim = null;
  let pendingMinimizeDockAppId = null;

  function cancelActiveViewportBounceAnim() {
    if (activeViewportBounceAnim) {
      try {
        activeViewportBounceAnim.cancel();
      } catch (_err) {
        // Ignore cancel errors
      }
      activeViewportBounceAnim = null;
    }
    el.meegoShell.classList.remove('is-topbar-dragging');
    el.carouselViewport.style.transition = '';
    el.carouselViewport.style.transform = '';
    el.carouselViewport.style.borderRadius = '';
    el.carouselViewport.style.opacity = '';
    el.carouselViewport.style.transformOrigin = '';
  }

  function computeTopBarPaneRubberBand(originPane, dx, dy) {
    const dist = Math.hypot(dx, dy);
    const isHome = originPane === 1;
    const damp = isHome ? 180 : 160;
    const pull = 1 - 1 / (1 + dist / damp);
    const scale = isHome ? 1 - 0.085 * pull : 1 - 0.115 * pull;
    const maxX = isHome ? 26 : 42;
    const tx = Math.sign(dx) * maxX * (1 - 1 / (1 + Math.abs(dx) / 140));
    const maxYDown = isHome ? 44 : 54;
    const maxYUp = isHome ? -14 : -12;
    const baseDip = isHome ? 14 : 16;
    const rawTy = (dy >= 0 ? maxYDown : maxYUp) * (1 - 1 / (1 + Math.abs(dy) / 140)) + baseDip * pull;
    const ty = Math.max(0, rawTy);
    const borderRadius = (isHome ? 18 : 22) * pull;
    const opacity = 1 - (isHome ? 0.08 : 0.14) * pull;

    return {
      pull,
      scale,
      tx,
      ty,
      borderRadius,
      opacity
    };
  }

  function animateTopBarViewportBounceBack(fromState) {
    if (activeViewportBounceAnim) {
      try {
        activeViewportBounceAnim.cancel();
      } catch (_err) {
        // Ignore cancel errors
      }
      activeViewportBounceAnim = null;
    }
    const vp = el.carouselViewport;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    vp.style.transition = 'none';
    vp.style.transform = '';
    vp.style.borderRadius = '';
    vp.style.opacity = '';
    void vp.offsetWidth;

    if (prefersReduced || typeof vp.animate !== 'function') {
      vp.style.transition = '';
      vp.style.transformOrigin = '';
      el.meegoShell.classList.remove('is-topbar-dragging');
      return;
    }

    vp.style.transformOrigin = 'center 28%';
    const keyframes = [
      {
        transform: `translate3d(${fromState.tx.toFixed(1)}px, ${fromState.ty.toFixed(1)}px, 0) scale(${fromState.scale.toFixed(4)})`,
        borderRadius: `${fromState.borderRadius.toFixed(1)}px`,
        opacity: fromState.opacity
      },
      {
        transform: 'translate3d(0, -4px, 0) scale(1.012)',
        borderRadius: '0px',
        opacity: 1,
        offset: 0.62
      },
      {
        transform: 'translate3d(0, 0, 0) scale(1)',
        borderRadius: '0px',
        opacity: 1
      }
    ];

    const anim = vp.animate(keyframes, {
      duration: 380,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'none'
    });
    activeViewportBounceAnim = anim;

    const cleanup = () => {
      if (activeViewportBounceAnim === anim) {
        activeViewportBounceAnim = null;
        vp.style.transformOrigin = '';
        vp.style.transition = '';
        vp.style.transform = '';
        vp.style.borderRadius = '';
        vp.style.opacity = '';
        el.meegoShell.classList.remove('is-topbar-dragging');
      }
    };
    if (anim.finished && typeof anim.finished.then === 'function') {
      anim.finished.then(cleanup, cleanup);
    } else {
      setTimeout(cleanup, 400);
    }
  }

  function resetWindowSwipeVisuals() {
    el.appWindowLayer.style.transform = '';
    el.appWindowLayer.style.borderRadius = '';
    el.appWindowLayer.style.opacity = '';
    el.appWindowLayer.classList.remove('is-window-swiping', 'is-pointer-tracking');
    el.meegoShell.classList.remove('is-window-swiping', 'is-pointer-tracking');
    el.carouselViewport.style.transition = '';
    el.carouselViewport.style.transform = '';
    el.carouselViewport.style.opacity = '';
    el.carouselViewport.style.filter = '';
    el.switcherGrid.querySelectorAll('.switcher-card.is-morph-target-hidden').forEach((node) => {
      node.classList.remove('is-morph-target-hidden');
    });
  }

  function cancelActiveWindowAnim(preserveSwipeVisuals) {
    if (activeWindowAnim) {
      try {
        activeWindowAnim.cancel();
      } catch (_err) {
        // Ignore cancel errors
      }
      activeWindowAnim = null;
    }
    isWindowMorphing = false;
    if (!preserveSwipeVisuals) {
      windowSwipeSession = null;
      resetWindowSwipeVisuals();
      cancelActiveViewportBounceAnim();
    }
  }

  function computeSwipeMorphTransform(session, dx, dy = 0) {
    const isAny = session.locked === 'any';
    const dist = isAny ? Math.hypot(dx, dy) : Math.max(0, dx);
    const dragDistance = session.dragDistance || 280;
    const p = Math.max(0, Math.min(1, dist / dragDistance));
    const width = session.fromRect && session.fromRect.width ? session.fromRect.width : 360;
    const height = session.fromRect && session.fromRect.height ? session.fromRect.height : 560;
    const sx = 1 - p + session.targetSx * p;
    const sy = 1 - p + session.targetSy * p;
    const minTy = -((1 - sy) * height) / 2;

    let tx;
    let ty;
    if (isAny) {
      const followX = Math.max(-160, Math.min(160, dx * 0.55)) * (1 - p);
      const followY = Math.max(-24, Math.min(110, dy * 0.45)) * (1 - p);
      tx = session.targetDx * (p * p) + followX;
      ty = Math.max(minTy, session.targetDy * (p * p) + followY);
    } else {
      const p1x = Math.max(Math.min(width * 0.22, 160), session.targetDx * 0.65);
      tx = 2 * (1 - p) * p * p1x + p * p * session.targetDx;
      const easeY = p;
      const dyDrift = Math.max(-24, Math.min(24, dy * 0.12)) * (1 - p);
      ty = Math.max(minTy, session.targetDy * easeY + dyDrift);
    }

    const radius = Math.min(18, p * 24);
    const opacity = p > 0.72 ? 1 - ((p - 0.72) / 0.28) * 0.16 : 1;
    const vpScale = 0.95 + 0.05 * p;
    const vpOpacity = 0.45 + 0.55 * p;
    const vpBrightness = 0.75 + 0.25 * p;

    return {
      progress: p,
      tx,
      ty,
      sx,
      sy,
      radius,
      opacity,
      vpScale,
      vpOpacity,
      vpBrightness
    };
  }

  function animateWindowMorphFromState(fromState, session, onFinish) {
    cancelActiveWindowAnim(true);
    const layer = el.appWindowLayer;
    const targetCard = session && session.targetCard;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Trigger smooth CSS background glide from scrubbed scale/opacity to resting 100%
    void el.carouselViewport.offsetWidth;
    el.meegoShell.classList.remove('has-open-window');
    requestAnimationFrame(() => {
      el.carouselViewport.style.transition = '';
      el.carouselViewport.style.transform = '';
      el.carouselViewport.style.opacity = '';
      el.carouselViewport.style.filter = '';
    });

    if (prefersReduced || typeof layer.animate !== 'function') {
      resetWindowSwipeVisuals();
      isWindowMorphing = false;
      onFinish();
      return;
    }

    layer.style.transform = '';
    layer.style.borderRadius = '';
    layer.style.opacity = '';

    const keyframes = [
      {
        transform: `translate3d(${fromState.tx.toFixed(1)}px, ${fromState.ty.toFixed(1)}px, 0) scale(${fromState.sx.toFixed(4)}, ${fromState.sy.toFixed(4)})`,
        borderRadius: `${fromState.radius.toFixed(1)}px`,
        opacity: fromState.opacity
      },
      {
        transform: `translate3d(${session.targetDx.toFixed(1)}px, ${session.targetDy.toFixed(1)}px, 0) scale(${session.targetSx.toFixed(4)}, ${session.targetSy.toFixed(4)})`,
        borderRadius: '18px',
        opacity: 0.12
      }
    ];

    const duration = Math.max(150, Math.min(280, Math.round(280 * (1 - fromState.progress * 0.55))));
    isWindowMorphing = true;
    const anim = layer.animate(keyframes, {
      duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards'
    });
    activeWindowAnim = anim;

    let completed = false;
    const finalize = () => {
      if (completed) return;
      completed = true;
      if (activeWindowAnim === anim) {
        activeWindowAnim = null;
      }
      onFinish();
      try {
        anim.cancel();
      } catch (_err) {
        // Ignore cancel errors
      }
      resetWindowSwipeVisuals();
      isWindowMorphing = false;
      if (targetCard && targetCard.isConnected) {
        targetCard.classList.add('is-morph-landing');
        setTimeout(() => {
          targetCard.classList.remove('is-morph-landing');
        }, 380);
      }
    };

    if (anim.finished && typeof anim.finished.then === 'function') {
      anim.finished.then(finalize, finalize);
    } else {
      setTimeout(finalize, duration + 20);
    }
  }

  function animateWindowSnapBack(fromState, session) {
    cancelActiveWindowAnim(true);
    const layer = el.appWindowLayer;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    void el.carouselViewport.offsetWidth;
    requestAnimationFrame(() => {
      el.carouselViewport.style.transition = '';
      el.carouselViewport.style.transform = '';
      el.carouselViewport.style.opacity = '';
      el.carouselViewport.style.filter = '';
    });

    const restorePane = () => {
      if (session && typeof session.prevPane === 'number' && !el.appWindowLayer.hidden) {
        setActivePane(session.prevPane, true);
      }
    };

    if (prefersReduced || typeof layer.animate !== 'function') {
      resetWindowSwipeVisuals();
      restorePane();
      isWindowMorphing = false;
      return;
    }

    layer.style.transform = '';
    layer.style.borderRadius = '';
    layer.style.opacity = '';

    const keyframes = [
      {
        transform: `translate3d(${fromState.tx.toFixed(1)}px, ${fromState.ty.toFixed(1)}px, 0) scale(${fromState.sx.toFixed(4)}, ${fromState.sy.toFixed(4)})`,
        borderRadius: `${fromState.radius.toFixed(1)}px`,
        opacity: fromState.opacity
      },
      {
        transform: 'translate3d(0, 0, 0) scale(1, 1)',
        borderRadius: '0px',
        opacity: 1
      }
    ];

    isWindowMorphing = true;
    const anim = layer.animate(keyframes, {
      duration: 240,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards'
    });
    activeWindowAnim = anim;

    let completed = false;
    const finalize = () => {
      if (completed) return;
      completed = true;
      if (activeWindowAnim === anim) {
        activeWindowAnim = null;
      }
      try {
        anim.cancel();
      } catch (_err) {
        // Ignore cancel errors
      }
      resetWindowSwipeVisuals();
      restorePane();
      isWindowMorphing = false;
    };

    if (anim.finished && typeof anim.finished.then === 'function') {
      anim.finished.then(finalize, finalize);
    } else {
      setTimeout(finalize, 260);
    }
  }

  function animateWindowMorphOpen(originRect) {
    cancelActiveWindowAnim();
    const layer = el.appWindowLayer;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof layer.animate !== 'function') return;

    const targetRect = layer.getBoundingClientRect();
    if (!targetRect.width || !targetRect.height) return;

    let keyframes;
    if (originRect && originRect.width > 4 && originRect.height > 4) {
      const ox = originRect.left + originRect.width / 2;
      const oy = originRect.top + originRect.height / 2;
      const tx = targetRect.left + targetRect.width / 2;
      const ty = targetRect.top + targetRect.height / 2;
      const dx = ox - tx;
      const dy = oy - ty;
      const sx = Math.max(0.14, Math.min(0.92, originRect.width / targetRect.width));
      const sy = Math.max(0.12, Math.min(0.92, originRect.height / targetRect.height));

      keyframes = [
        {
          transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
          opacity: 0.35,
          borderRadius: '28px'
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1.008, 1.008)',
          opacity: 1,
          borderRadius: '8px',
          offset: 0.78
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          opacity: 1,
          borderRadius: '0px'
        }
      ];
    } else {
      keyframes = [
        {
          transform: 'translate3d(0, 22px, 0) scale(0.9)',
          opacity: 0,
          borderRadius: '20px'
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1)',
          opacity: 1,
          borderRadius: '0px'
        }
      ];
    }

    isWindowMorphing = true;
    const anim = layer.animate(keyframes, {
      duration: 340,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'none'
    });
    activeWindowAnim = anim;

    const cleanup = () => {
      if (activeWindowAnim === anim) {
        activeWindowAnim = null;
        isWindowMorphing = false;
      }
    };
    if (anim.finished && typeof anim.finished.then === 'function') {
      anim.finished.then(cleanup, cleanup);
    } else {
      setTimeout(cleanup, 360);
    }
  }

  function animateWindowMorphClose(targetCard, onFinish) {
    cancelActiveWindowAnim();
    const layer = el.appWindowLayer;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof layer.animate !== 'function') {
      onFinish();
      return;
    }

    const fromRect = layer.getBoundingClientRect();
    const cardRect =
      targetCard && typeof targetCard.getBoundingClientRect === 'function'
        ? targetCard.getBoundingClientRect()
        : null;

    if (!fromRect.width || !fromRect.height) {
      onFinish();
      return;
    }

    let keyframes;
    if (cardRect && cardRect.width > 4 && cardRect.height > 4) {
      const fx = fromRect.left + fromRect.width / 2;
      const fy = fromRect.top + fromRect.height / 2;
      const cx = cardRect.left + cardRect.width / 2;
      const cy = cardRect.top + cardRect.height / 2;
      const dx = cx - fx;
      const dy = cy - fy;
      const sx = Math.max(0.14, Math.min(0.92, cardRect.width / fromRect.width));
      const sy = Math.max(0.12, Math.min(0.92, cardRect.height / fromRect.height));

      keyframes = [
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          opacity: 1,
          borderRadius: '0px'
        },
        {
          transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
          opacity: 0.14,
          borderRadius: '20px'
        }
      ];
    } else {
      keyframes = [
        {
          transform: 'translate3d(0, 0, 0) scale(1)',
          opacity: 1,
          borderRadius: '0px'
        },
        {
          transform: 'translate3d(0, 26px, 0) scale(0.86)',
          opacity: 0,
          borderRadius: '22px'
        }
      ];
    }

    isWindowMorphing = true;
    const anim = layer.animate(keyframes, {
      duration: 300,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards'
    });
    activeWindowAnim = anim;

    let completed = false;
    const finalize = () => {
      if (completed) return;
      completed = true;
      if (activeWindowAnim === anim) {
        activeWindowAnim = null;
      }
      isWindowMorphing = false;
      onFinish();
      try {
        anim.cancel();
      } catch (_err) {
        // Ignore cancel errors
      }
      if (targetCard && targetCard.isConnected) {
        targetCard.classList.add('is-morph-landing');
        setTimeout(() => {
          targetCard.classList.remove('is-morph-landing');
        }, 380);
      }
    };

    if (anim.finished && typeof anim.finished.then === 'function') {
      anim.finished.then(finalize, finalize);
    } else {
      setTimeout(finalize, 320);
    }
  }

  function launchApp(app, originEl) {
    if (!app) return;

    if (app.kind === 'web' && app.launchMode === 'tab') {
      window.open(app.url, '_blank', 'noopener,noreferrer');
      pushActivity(app, `เปิดในแท็บใหม่ (${extractHost(app.url)})`);
      showToast(`เปิด ${app.name} ในแท็บใหม่แล้ว`);
      return;
    }

    if (app.kind === 'web' && app.launchMode === 'popup') {
      window.open(app.url, 'meego_popup_' + app.id, 'width=440,height=760,resizable=yes,scrollbars=yes');
      pushActivity(app, `เปิดแบบ Popup (${extractHost(app.url)})`);
      showToast(`เปิด ${app.name} ในหน้าต่าง Popup แล้ว`);
      return;
    }

    // Capture origin coordinates before re-rendering grids
    let originRect = null;
    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      const candidate = originEl.getBoundingClientRect();
      if (candidate.width > 4 && candidate.height > 4) {
        originRect = candidate;
      }
    }

    justMinimizedViaPill = false;

    if (pendingMinimizeDockAppId) {
      const stalePendingId = pendingMinimizeDockAppId;
      pendingMinimizeDockAppId = null;
      if (stalePendingId !== app.id) {
        dockAppToSwitcherCard(stalePendingId);
      }
    }
    if (currentWindowAppId && currentWindowAppId !== app.id) {
      dockAppToSwitcherCard(currentWindowAppId);
    }

    cancelActiveViewportBounceAnim();
    el.meegoShell.classList.add('has-open-window');
    el.appWindowLayer.hidden = false;

    // In-OS Window (Built-in or Iframe)
    const instance = mountAppInstance(app);
    undockAppToWindowHost(app.id);
    if (!openAppIds.includes(app.id)) {
      openAppIds.push(app.id);
      pushActivity(app, app.kind === 'builtin' ? 'เปิดแอปในเครื่อง' : `เปิดในหน้าต่าง (${extractHost(app.url)})`);
    }

    el.mountedAppsHost.querySelectorAll('.mounted-app-instance').forEach((node) => {
      node.classList.toggle('is-active', node === instance.el);
    });
    if (typeof instance.onShow === 'function') {
      instance.onShow();
    }

    currentWindowAppId = app.id;
    const winSq = document.createElement('div');
    renderSquircleVisual(app, winSq);
    el.windowIcon.replaceChildren(winSq);
    el.windowTitle.textContent = app.name;
    el.windowHost.textContent = app.kind === 'builtin' ? 'Harmattan System App' : extractHost(app.url) || app.url;

    const isWeb = app.kind === 'web';
    el.windowReloadBtn.hidden = !isWeb;
    el.windowExternalBtn.hidden = !isWeb;

    animateWindowMorphOpen(originRect);

    renderAppGrid();
    renderSwitcher();
  }

  function minimizeActiveWindow() {
    if (el.appWindowLayer.hidden) return;
    const closingAppId = currentWindowAppId;
    pendingMinimizeDockAppId = closingAppId;
    currentWindowAppId = null;

    el.meegoShell.classList.remove('has-open-window');
    setActivePane(2, true);
    renderSwitcher();

    const targetCard = closingAppId
      ? el.switcherGrid.querySelector(`.switcher-card[data-app-id="${closingAppId}"]`)
      : null;

    animateWindowMorphClose(targetCard, () => {
      if (pendingMinimizeDockAppId === closingAppId) {
        pendingMinimizeDockAppId = null;
      }
      dockAppToSwitcherCard(closingAppId);
      el.appWindowLayer.hidden = true;
    });
  }

  function closeAppWindow(appId) {
    if (pendingMinimizeDockAppId === appId) {
      pendingMinimizeDockAppId = null;
    }
    const inst = mountedApps.get(appId);
    if (inst) {
      inst.el.remove();
      mountedApps.delete(appId);
    }
    openAppIds = openAppIds.filter((id) => id !== appId);
    if (currentWindowAppId === appId) {
      cancelActiveWindowAnim();
      el.appWindowLayer.hidden = true;
      el.meegoShell.classList.remove('has-open-window');
      currentWindowAppId = null;
    }
    renderAppGrid();
    renderSwitcher();
  }

  function closeAllApps() {
    pendingMinimizeDockAppId = null;
    cancelActiveWindowAnim();
    [...openAppIds].forEach((id) => {
      const inst = mountedApps.get(id);
      if (inst) {
        inst.el.remove();
        mountedApps.delete(id);
      }
    });
    openAppIds = [];
    currentWindowAppId = null;
    justMinimizedViaPill = false;
    el.appWindowLayer.hidden = true;
    el.meegoShell.classList.remove('has-open-window');
    renderAppGrid();
    renderSwitcher();
    showToast('ปิดแอปที่เปิดอยู่ทั้งหมดแล้ว');
  }

  function getSwitcherSummary(app) {
    if (app.builtinKey === 'notes') {
      const note = state.notes.find((n) => n.id === state.activeNoteId) || state.notes[0];
      return note && note.content.trim() ? note.content.trim() : 'สมุดโน้ต Harmattan (ว่าง)';
    }
    if (app.builtinKey === 'clock') {
      return `เวลาปัจจุบัน ${formatShortTime(Date.now())} • นาฬิกาจับเวลาพร้อมใช้งาน`;
    }
    if (app.builtinKey === 'calc') {
      return 'เครื่องคิดเลข Harmattan พร้อมใช้งาน';
    }
    return app.url;
  }

  function renderSwitcher() {
    el.openAppsCount.textContent = String(openAppIds.length);
    el.switcherGrid.setAttribute('data-density', String(state.switcherDensity));
    el.switcherDensityBtn.textContent = state.switcherDensity === 2 ? '2×2' : '3×3';
    el.closeAllAppsBtn.hidden = openAppIds.length === 0;

    if (!openAppIds.length) {
      Array.from(el.switcherGrid.children).forEach((child) => child.remove());
      el.switcherGrid.innerHTML = `
        <div class="switcher-empty">
          <div class="switcher-empty-title">ยังไม่มีแอปเปิดค้างไว้ในขณะนี้</div>
          <div class="switcher-empty-desc">
            ปัดไปหน้าแอปพลิเคชัน แล้วแตะเปิดแอปในเครื่อง (โน้ต, นาฬิกา, เครื่องคิดเลข) หรือเว็บที่เปิดแบบ In-OS (iframe) จากนั้นพับหน้าต่างเพื่อดู Multitasking ที่นี่
          </div>
        </div>
      `;
      return;
    }

    const emptyNode = el.switcherGrid.querySelector('.switcher-empty');
    if (emptyNode) emptyNode.remove();

    el.switcherGrid.querySelectorAll('.switcher-card').forEach((cardNode) => {
      const cid = cardNode.dataset && cardNode.dataset.appId;
      if (!cid || !openAppIds.includes(cid)) {
        cardNode.remove();
      }
    });

    openAppIds.forEach((appId) => {
      const app = state.apps.find((a) => a.id === appId);
      if (!app) return;

      let card = el.switcherGrid.querySelector(`.switcher-card[data-app-id="${app.id}"]`);
      if (!card) {
        card = document.createElement('div');
        card.className = 'switcher-card';
        card.dataset.appId = app.id;
        card.tabIndex = 0;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'switcher-close-btn';
        closeBtn.textContent = '✕';
        closeBtn.title = `ปิด ${app.name}`;
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeAppWindow(app.id);
        });

        const preview = document.createElement('div');
        preview.className = 'switcher-card-preview';

        const liveStage = document.createElement('div');
        liveStage.className = 'switcher-card-live-stage';

        const fallback = document.createElement('div');
        fallback.className = 'switcher-card-fallback';
        const tag = document.createElement('span');
        tag.className = 'switcher-preview-tag';
        const snippet = document.createElement('div');
        snippet.className = 'switcher-preview-snippet';
        fallback.appendChild(tag);
        fallback.appendChild(snippet);

        const hitShield = document.createElement('div');
        hitShield.className = 'switcher-card-hit-shield';

        const liveBadge = document.createElement('div');
        liveBadge.className = 'switcher-card-live-badge';
        liveBadge.innerHTML = '<span class="live-pulse-dot" aria-hidden="true"></span><span>LIVE</span>';

        preview.appendChild(liveStage);
        preview.appendChild(fallback);
        preview.appendChild(hitShield);
        preview.appendChild(liveBadge);

        const footer = document.createElement('div');
        footer.className = 'switcher-card-footer';
        const miniIcon = document.createElement('div');
        miniIcon.className = 'switcher-card-icon';
        const sq = document.createElement('div');
        renderSquircleVisual(app, sq);
        miniIcon.appendChild(sq);

        const title = document.createElement('span');
        title.className = 'switcher-card-title';

        footer.appendChild(miniIcon);
        footer.appendChild(title);

        card.appendChild(closeBtn);
        card.appendChild(preview);
        card.appendChild(footer);

        const resume = () => {
          if (Date.now() < suppressTileClickUntil) return;
          launchApp(app, card);
        };
        card.addEventListener('click', resume);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            resume();
          }
        });

        el.switcherGrid.appendChild(card);
      } else {
        safeMoveNode(el.switcherGrid, card);
      }

      const tagEl = card.querySelector('.switcher-preview-tag');
      const snippetEl = card.querySelector('.switcher-preview-snippet');
      const titleEl = card.querySelector('.switcher-card-title');
      if (tagEl) tagEl.textContent = app.kind === 'builtin' ? 'Harmattan App' : extractHost(app.url) || 'Web View';
      if (snippetEl) snippetEl.textContent = getSwitcherSummary(app);
      if (titleEl) titleEl.textContent = app.name;

      if (app.id !== currentWindowAppId && app.id !== pendingMinimizeDockAppId) {
        const stage = card.querySelector('.switcher-card-live-stage');
        const inst = mountedApps.get(app.id);
        if (stage && inst && inst.el.parentNode !== stage) {
          inst.el.classList.add('is-active');
          safeMoveNode(stage, inst.el);
        }
      }
    });

    requestAnimationFrame(syncSwitcherThumbnailScales);
  }

  /* ========================================================================
     Pin / Edit Web Link Modal Controller
     ======================================================================== */
  let pinDraft = null;
  let editingAppId = null;
  let nameManuallyEdited = false;
  let modeManuallySelected = false;

  function renderColorSwatches() {
    el.pinColorSwatches.innerHTML = '';
    COLOR_SWATCHES.forEach((sw) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (pinDraft && pinDraft.color === sw.grad ? ' is-selected' : '');
      btn.style.background = sw.grad;
      btn.title = sw.label;
      btn.addEventListener('click', () => {
        if (!pinDraft) return;
        pinDraft.color = sw.grad;
        renderColorSwatches();
        updatePinPreview();
      });
      el.pinColorSwatches.appendChild(btn);
    });
  }

  function setSegmentedValue(container, val) {
    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.value === val);
    });
  }

  function updatePinPreview() {
    if (!pinDraft) return;
    renderSquircleVisual(pinDraft, el.pinPreviewIcon);
    el.pinPreviewLabel.textContent = (pinDraft.name || '').trim() || 'ชื่อแอป';
    const modeMap = {
      iframe: 'In-OS Window (iframe)',
      tab: 'เปิดในแท็บใหม่ ↗',
      popup: 'หน้าต่างแยก Popup ❐'
    };
    el.pinPreviewBadge.textContent = modeMap[pinDraft.launchMode] || modeMap.iframe;
  }

  function syncIconTypeVisibility() {
    if (!pinDraft) return;
    el.pinMonogramGroup.hidden = pinDraft.iconType !== 'monogram';
    el.pinUploadGroup.hidden = pinDraft.iconType !== 'upload';
    el.pinColorGroup.hidden = pinDraft.iconType === 'upload' && Boolean(pinDraft.imageDataUrl);
  }

  function inspectUrlHints(rawUrl) {
    const normalized = normalizeUrl(rawUrl);
    const host = extractHost(normalized);

    const ytEmbed = extractYouTubeEmbedUrl(rawUrl);
    el.pinYtEmbedBtn.hidden = !ytEmbed;
    el.pinYtEmbedBtn.dataset.embedUrl = ytEmbed;

    if (isLikelyBlockedDomain(host)) {
      el.pinDomainHint.hidden = false;
      el.pinDomainHint.textContent =
        `หมายเหตุ: "${host}" มักป้องกันการแสดงผลใน iframe เพื่อความปลอดภัย แนะนำให้เลือกเปิดแบบ "แท็บใหม่" หรือ "Popup"` +
        (ytEmbed ? ' (หรือกดปุ่มด้านล่างเพื่อแปลงเป็น YouTube Embed เล่นในกรอบ N9 ได้เลย)' : '');
      if (!editingAppId && !modeManuallySelected) {
        pinDraft.launchMode = 'tab';
        setSegmentedValue(el.pinLaunchMode, 'tab');
      }
    } else {
      el.pinDomainHint.hidden = true;
    }
  }

  function openPinModal(existingApp) {
    closeWallpaperModal();
    editingAppId = existingApp ? existingApp.id : null;
    nameManuallyEdited = Boolean(existingApp);
    modeManuallySelected = Boolean(existingApp);

    if (existingApp) {
      pinDraft = {
        name: existingApp.name,
        url: existingApp.url,
        category: existingApp.category || 'ทั่วไป',
        launchMode: existingApp.launchMode || 'iframe',
        iconType: existingApp.iconType === 'svg' ? 'favicon' : existingApp.iconType || 'favicon',
        color: existingApp.color || COLOR_SWATCHES[0].grad,
        monogram: existingApp.monogram || '',
        imageDataUrl: existingApp.imageDataUrl || ''
      };
      el.pinModalTitle.textContent = `แก้ไขไอคอน: ${existingApp.name}`;
      el.pinDeleteBtn.hidden = false;
    } else {
      pinDraft = {
        name: '',
        url: '',
        category: activeCategory !== 'ทั้งหมด' && activeCategory !== 'ระบบ' ? activeCategory : 'ทั่วไป',
        launchMode: 'iframe',
        iconType: 'favicon',
        color: COLOR_SWATCHES[0].grad,
        monogram: '',
        imageDataUrl: ''
      };
      el.pinModalTitle.textContent = 'ปักลิงก์เว็บเป็นไอคอนแอป';
      el.pinDeleteBtn.hidden = true;
    }

    el.pinUrl.value = pinDraft.url;
    el.pinName.value = pinDraft.name;
    el.pinCategory.value = pinDraft.category;
    el.pinMonogram.value = pinDraft.monogram;
    el.pinImageFile.value = '';
    el.pinUploadStatus.textContent = pinDraft.imageDataUrl
      ? 'มีรูปภาพไอคอนที่เลือกไว้แล้ว (เลือกไฟล์ใหม่เพื่อเปลี่ยน)'
      : 'ระบบจะย่อรูปเป็น 128×128 px เพื่อให้บันทึกเร็วและคมชัด';

    setSegmentedValue(el.pinLaunchMode, pinDraft.launchMode);
    setSegmentedValue(el.pinIconType, pinDraft.iconType);
    renderColorSwatches();
    syncIconTypeVisibility();
    inspectUrlHints(pinDraft.url);
    updatePinPreview();

    el.pinModalBackdrop.hidden = false;
    el.pinModal.hidden = false;
    setTimeout(() => el.pinUrl.focus(), 60);
  }

  function closePinModal() {
    el.pinModal.hidden = true;
    el.pinModalBackdrop.hidden = true;
    pinDraft = null;
    editingAppId = null;
  }

  function resizeImageToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const size = 128;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function initPinModalEvents() {
    el.pinCancelBtn.addEventListener('click', closePinModal);
    el.pinModalBackdrop.addEventListener('click', closePinModal);

    el.pinUrl.addEventListener('input', () => {
      if (!pinDraft) return;
      pinDraft.url = el.pinUrl.value;
      const normalized = normalizeUrl(pinDraft.url);
      if (normalized && !nameManuallyEdited) {
        const suggested = suggestNameFromHost(extractHost(normalized));
        pinDraft.name = suggested;
        el.pinName.value = suggested;
      }
      inspectUrlHints(pinDraft.url);
      updatePinPreview();
    });

    el.pinYtEmbedBtn.addEventListener('click', () => {
      const embedUrl = el.pinYtEmbedBtn.dataset.embedUrl;
      if (!embedUrl || !pinDraft) return;
      pinDraft.url = embedUrl;
      el.pinUrl.value = embedUrl;
      pinDraft.launchMode = 'iframe';
      modeManuallySelected = true;
      setSegmentedValue(el.pinLaunchMode, 'iframe');
      el.pinYtEmbedBtn.hidden = true;
      el.pinDomainHint.hidden = true;
      updatePinPreview();
      showToast('แปลงเป็นลิงก์ YouTube Embed แล้ว');
    });

    el.pinName.addEventListener('input', () => {
      if (!pinDraft) return;
      nameManuallyEdited = el.pinName.value.trim().length > 0;
      pinDraft.name = el.pinName.value;
      updatePinPreview();
    });

    el.pinMonogram.addEventListener('input', () => {
      if (!pinDraft) return;
      pinDraft.monogram = el.pinMonogram.value;
      updatePinPreview();
    });

    el.pinLaunchMode.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!pinDraft) return;
        modeManuallySelected = true;
        pinDraft.launchMode = btn.dataset.value;
        setSegmentedValue(el.pinLaunchMode, pinDraft.launchMode);
        updatePinPreview();
      });
    });

    el.pinIconType.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!pinDraft) return;
        pinDraft.iconType = btn.dataset.value;
        setSegmentedValue(el.pinIconType, pinDraft.iconType);
        syncIconTypeVisibility();
        updatePinPreview();
      });
    });

    el.pinImageFile.addEventListener('change', async () => {
      const file = el.pinImageFile.files && el.pinImageFile.files[0];
      if (!file || !pinDraft) return;
      try {
        const dataUrl = await resizeImageToDataUrl(file);
        pinDraft.imageDataUrl = dataUrl;
        pinDraft.iconType = 'upload';
        setSegmentedValue(el.pinIconType, 'upload');
        el.pinUploadStatus.textContent = `อัปโหลด "${file.name}" เรียบร้อย`;
        syncIconTypeVisibility();
        updatePinPreview();
      } catch (_err) {
        showToast('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้');
      }
    });

    el.pinDeleteBtn.addEventListener('click', () => {
      if (!editingAppId) return;
      const targetId = editingAppId;
      closePinModal();
      deleteAppById(targetId);
    });

    el.pinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pinDraft) return;

      const normalizedUrl = normalizeUrl(el.pinUrl.value);
      if (!normalizedUrl) {
        showToast('กรุณากรอก URL ให้ถูกต้อง (เช่น https://example.com)');
        el.pinUrl.focus();
        return;
      }

      const appName = (el.pinName.value || '').trim() || suggestNameFromHost(extractHost(normalizedUrl));
      const appCategory = el.pinCategory.value || 'ทั่วไป';

      if (editingAppId) {
        const existing = state.apps.find((a) => a.id === editingAppId);
        if (existing) {
          existing.name = appName;
          existing.url = normalizedUrl;
          existing.category = appCategory;
          existing.launchMode = pinDraft.launchMode;
          existing.iconType = pinDraft.iconType;
          existing.svgKey = '';
          existing.color = pinDraft.color;
          existing.monogram = (pinDraft.monogram || '').trim();
          existing.imageDataUrl = pinDraft.imageDataUrl || '';
          closeAppWindow(existing.id);
          pushActivity(existing, 'แก้ไขไอคอนและลิงก์เว็บ');
        }
        showToast(`อัปเดต "${appName}" เรียบร้อย`);
      } else {
        const newApp = {
          id: 'web-' + Date.now(),
          kind: 'web',
          name: appName,
          category: appCategory,
          url: normalizedUrl,
          launchMode: pinDraft.launchMode,
          iconType: pinDraft.iconType,
          svgKey: '',
          color: pinDraft.color,
          monogram: (pinDraft.monogram || '').trim(),
          imageDataUrl: pinDraft.imageDataUrl || ''
        };
        state.apps.push(newApp);
        pushActivity(newApp, `ปักลิงก์เว็บใหม่ (${extractHost(normalizedUrl)})`);
        showToast(`ปักลิงก์ "${appName}" ลงหน้าแอปแล้ว`);
      }

      saveState();
      renderAppGrid();
      closePinModal();
      setActivePane(1);
    });
  }

  /* ========================================================================
     Window Gesture & Controls + Keyboard Shortcuts
     ======================================================================== */
  function initWindowControls() {
    el.windowMinimizeBtn.addEventListener('click', minimizeActiveWindow);
    el.windowCloseBtn.addEventListener('click', () => {
      if (currentWindowAppId) closeAppWindow(currentWindowAppId);
    });
    el.windowReloadBtn.addEventListener('click', () => {
      if (!currentWindowAppId) return;
      const inst = mountedApps.get(currentWindowAppId);
      if (inst && typeof inst.reload === 'function') inst.reload();
    });
    el.windowExternalBtn.addEventListener('click', () => {
      if (!currentWindowAppId) return;
      const app = state.apps.find((a) => a.id === currentWindowAppId);
      if (app && app.url) {
        window.open(app.url, '_blank', 'noopener,noreferrer');
      }
    });

    const clearPointerTracking = (sessionOrId) => {
      el.meegoShell.classList.remove('is-pointer-tracking');
      el.appWindowLayer.classList.remove('is-pointer-tracking');
      const captureTarget =
        sessionOrId && typeof sessionOrId === 'object' ? sessionOrId.captureTarget : el.appWindowLayer;
      const pointerId =
        sessionOrId && typeof sessionOrId === 'object' ? sessionOrId.pointerId : sessionOrId;
      if (captureTarget && pointerId !== undefined && pointerId !== null) {
        try {
          if (typeof captureTarget.hasPointerCapture !== 'function' || captureTarget.hasPointerCapture(pointerId)) {
            captureTarget.releasePointerCapture(pointerId);
          }
        } catch (_err) {
          // Ignore if not captured
        }
      }
    };

    const startWindowDragSession = (e, options) => {
      const opts = options || {};
      windowSwipeSession = {
        pointerId: e.pointerId,
        captureTarget: opts.captureTarget || null,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastTime: performance.now(),
        dist: 0,
        speed: 0,
        dx: 0,
        dy: 0,
        locked: null,
        isTopBar: Boolean(opts.isTopBar),
        isBar: Boolean(opts.isBar),
        isHandle: Boolean(opts.isHandle),
        prevPane: activePane,
        fromRect: null,
        targetCard: null,
        targetDx: 0,
        targetDy: 0,
        targetSx: 0.45,
        targetSy: 0.32,
        dragDistance: 280,
        lastState: null
      };
    };

    /* Entire top black bar + 3-dot pill: drag open window to minimize OR bounce/pull between panes */
    el.statusBar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (isWindowMorphing) return;

      if (!el.appWindowLayer.hidden && currentWindowAppId) {
        el.meegoShell.classList.add('is-pointer-tracking');
        el.appWindowLayer.classList.add('is-pointer-tracking');
        startWindowDragSession(e, { isTopBar: true, captureTarget: el.statusBar });
        return;
      }

      if (el.appWindowLayer.hidden && el.pinModal.hidden && el.wallpaperModal.hidden) {
        cancelActiveViewportBounceAnim();
        topBarPaneDragSession = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastTime: performance.now(),
          dist: 0,
          speed: 0,
          vx: 0,
          dx: 0,
          dy: 0,
          locked: false,
          mode: null,
          originPane: activePane,
          lastState: null
        };
      }
    });

    /* Secondary drag zones on the window itself (.app-window-bar, bottom handle, built-in app body) */
    el.appWindowLayer.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (el.appWindowLayer.hidden || isWindowMorphing || !currentWindowAppId) return;
      if (e.target.closest('.window-ctrl-btn, .iframe-helper-btn, input, textarea, select, a')) return;

      const isBar = Boolean(e.target.closest('.app-window-bar'));
      const isHandle = Boolean(e.target.closest('#window-swipe-handle'));
      const isBuiltinArea = !isBar && !isHandle && Boolean(e.target.closest('.builtin-app'));
      if (!isBar && !isHandle && !isBuiltinArea) return;

      if (isBar || isHandle) {
        el.meegoShell.classList.add('is-pointer-tracking');
        el.appWindowLayer.classList.add('is-pointer-tracking');
      }
      startWindowDragSession(e, {
        isBar,
        isHandle,
        captureTarget: isBar || isHandle ? el.appWindowLayer : null
      });
    });

    window.addEventListener('pointermove', (e) => {
      if (topBarPaneDragSession && e.pointerId === topBarPaneDragSession.pointerId) {
        const s = topBarPaneDragSession;
        const dx = e.clientX - s.startX;
        const dy = e.clientY - s.startY;
        const dist = Math.hypot(dx, dy);
        const now = performance.now();
        const dt = Math.max(4, now - s.lastTime);
        const instSpeed = (dist - s.dist) / dt;
        const instVx = (e.clientX - s.lastX) / dt;
        s.speed = s.speed * 0.6 + instSpeed * 0.4;
        s.vx = s.vx * 0.6 + instVx * 0.4;
        s.lastX = e.clientX;
        s.lastTime = now;
        s.dist = dist;
        s.dx = dx;
        s.dy = dy;

        if (!s.locked && dist > 6) {
          s.locked = true;
          try {
            el.statusBar.setPointerCapture(e.pointerId);
          } catch (_err) {
            // Ignore environments without pointer capture
          }
          el.meegoShell.classList.add('is-topbar-dragging');
          if (Math.abs(dx) > Math.abs(dy) * 1.15) {
            s.mode = 'horizontal';
            el.carouselTrack.classList.add('is-dragging');
          } else {
            s.mode = 'vertical';
            el.carouselViewport.style.transition = 'none';
            el.carouselViewport.style.transformOrigin = 'center 28%';
          }
        }

        if (s.locked) {
          if (s.mode === 'horizontal') {
            applyCarouselDragOffset(dx, el.carouselViewport.clientWidth);
          } else {
            const st = computeTopBarPaneRubberBand(s.originPane, dx, dy);
            s.lastState = st;
            el.carouselViewport.style.transform = `translate3d(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px, 0) scale(${st.scale.toFixed(4)})`;
            el.carouselViewport.style.borderRadius = `${st.borderRadius.toFixed(1)}px`;
            el.carouselViewport.style.opacity = st.opacity.toFixed(3);
          }
        }
        return;
      }

      const s = windowSwipeSession;
      if (!s || e.pointerId !== s.pointerId) return;

      const dx = e.clientX - s.startX;
      const dy = e.clientY - s.startY;
      const dist = Math.hypot(dx, dy);
      const now = performance.now();
      const dt = Math.max(4, now - s.lastTime);
      const instSpeed = (dist - s.dist) / dt;
      s.speed = s.speed * 0.6 + instSpeed * 0.4;
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.lastTime = now;
      s.dist = dist;
      s.dx = dx;
      s.dy = dy;

      if (!s.locked) {
        if (s.isTopBar || s.isBar || s.isHandle) {
          const minDist = s.isTopBar ? 6 : 8;
          if (dist > minDist) {
            s.locked = 'any';
          }
        } else if (dx > 14 && dx > Math.abs(dy) * 1.15) {
          s.locked = 'right';
        } else if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
          windowSwipeSession = null;
          clearPointerTracking(s);
          return;
        } else if (dx < -14) {
          windowSwipeSession = null;
          clearPointerTracking(s);
          return;
        }

        if (s.locked) {
          if (s.captureTarget) {
            try {
              s.captureTarget.setPointerCapture(e.pointerId);
            } catch (_err) {
              // Ignore environments without pointer capture
            }
          }
          el.meegoShell.classList.add('is-window-swiping');
          el.appWindowLayer.classList.add('is-window-swiping');

          setActivePane(2, true);
          renderSwitcher();
          s.fromRect = el.appWindowLayer.getBoundingClientRect();

          // Measure exact unscaled switcher card rect without visual flash
          el.carouselViewport.style.transition = 'none';
          el.carouselViewport.style.transform = 'scale(1)';
          const targetCard = currentWindowAppId
            ? el.switcherGrid.querySelector(`.switcher-card[data-app-id="${currentWindowAppId}"]`)
            : null;
          const cardRect = targetCard ? targetCard.getBoundingClientRect() : null;
          el.carouselViewport.style.transform = 'scale(0.95)';
          el.carouselViewport.style.opacity = '0.45';
          el.carouselViewport.style.filter = 'brightness(0.75)';

          const winW = s.fromRect && s.fromRect.width ? s.fromRect.width : 360;
          const winH = s.fromRect && s.fromRect.height ? s.fromRect.height : 560;
          if (cardRect && cardRect.width > 4 && cardRect.height > 4 && s.fromRect.width && s.fromRect.height) {
            const fx = s.fromRect.left + s.fromRect.width / 2;
            const fy = s.fromRect.top + s.fromRect.height / 2;
            const cx = cardRect.left + cardRect.width / 2;
            const cy = cardRect.top + cardRect.height / 2;
            s.targetDx = cx - fx;
            s.targetDy = cy - fy;
            s.targetSx = Math.max(0.14, Math.min(0.92, cardRect.width / s.fromRect.width));
            s.targetSy = Math.max(0.12, Math.min(0.92, cardRect.height / s.fromRect.height));
          } else {
            s.targetDx = 0;
            s.targetDy = Math.round(winH * 0.08);
            s.targetSx = 0.45;
            s.targetSy = 0.32;
          }
          s.dragDistance =
            s.locked === 'any'
              ? Math.max(200, Math.min(360, Math.min(winW * 0.55, winH * 0.55)))
              : Math.max(220, Math.min(440, winW * 0.72));

          if (targetCard) {
            targetCard.classList.add('is-morph-target-hidden');
            s.targetCard = targetCard;
          }
        }
      }

      if (s.locked) {
        const st = computeSwipeMorphTransform(s, dx, dy);
        s.lastState = st;
        el.appWindowLayer.style.transform = `translate3d(${st.tx.toFixed(1)}px, ${st.ty.toFixed(1)}px, 0) scale(${st.sx.toFixed(4)}, ${st.sy.toFixed(4)})`;
        el.appWindowLayer.style.borderRadius = `${st.radius.toFixed(1)}px`;
        el.appWindowLayer.style.opacity = st.opacity.toFixed(3);
        el.carouselViewport.style.transform = `scale(${st.vpScale.toFixed(4)})`;
        el.carouselViewport.style.opacity = st.vpOpacity.toFixed(3);
        el.carouselViewport.style.filter = `brightness(${st.vpBrightness.toFixed(3)})`;
      }
    });

    const finishSwipe = (e) => {
      if (topBarPaneDragSession && e.pointerId === topBarPaneDragSession.pointerId) {
        const s = topBarPaneDragSession;
        topBarPaneDragSession = null;
        try {
          if (typeof el.statusBar.hasPointerCapture !== 'function' || el.statusBar.hasPointerCapture(e.pointerId)) {
            el.statusBar.releasePointerCapture(e.pointerId);
          }
        } catch (_err) {
          // Ignore if not captured
        }
        el.meegoShell.classList.remove('is-topbar-dragging');

        if (!s.locked) return;

        suppressTileClickUntil = Date.now() + 260;
        suppressTopBarClickUntil = Date.now() + 320;

        if (s.mode === 'horizontal') {
          el.carouselTrack.classList.remove('is-dragging');
          const threshold = Math.min(80, (el.carouselViewport.clientWidth || 360) * 0.16);
          if (e.type !== 'pointercancel' && (s.dx < -threshold || (s.dx < -24 && s.vx < -0.35))) {
            setActivePane((activePane + 1) % 3);
          } else if (e.type !== 'pointercancel' && (s.dx > threshold || (s.dx > 24 && s.vx > 0.35))) {
            setActivePane((activePane + 2) % 3);
          } else {
            setActivePane(activePane);
          }
          return;
        }

        const st = s.lastState || computeTopBarPaneRubberBand(s.originPane, s.dx, s.dy);

        if (s.originPane === 1) {
          animateTopBarViewportBounceBack(st);
          return;
        }

        const shouldReturnHome =
          e.type !== 'pointercancel' && (s.dist >= 56 || (s.dist >= 28 && s.speed > 0.34));
        if (shouldReturnHome) {
          setActivePane(1);
        }
        animateTopBarViewportBounceBack(st);
        return;
      }

      const s = windowSwipeSession;
      if (!s || e.pointerId !== s.pointerId) return;
      clearPointerTracking(s);
      windowSwipeSession = null;

      if (s.locked) {
        suppressTileClickUntil = Date.now() + 260;
        suppressTopBarClickUntil = Date.now() + 320;
        const isCancelled = e.type === 'pointercancel';
        const st = s.lastState || computeSwipeMorphTransform(s, s.dx, s.dy);
        const shouldMinimize = !isCancelled && (st.progress >= 0.24 || (s.dist > 34 && s.speed > 0.38));

        if (shouldMinimize) {
          const closingAppId = currentWindowAppId;
          pendingMinimizeDockAppId = closingAppId;
          currentWindowAppId = null;
          justMinimizedViaPill = true;
          animateWindowMorphFromState(st, s, () => {
            if (pendingMinimizeDockAppId === closingAppId) {
              pendingMinimizeDockAppId = null;
            }
            dockAppToSwitcherCard(closingAppId);
            el.appWindowLayer.hidden = true;
          });
        } else {
          animateWindowSnapBack(st, s);
        }
        return;
      }

      if (s.isHandle && e.type === 'pointerup') {
        if (Math.abs(s.dx) < 12 && (Math.abs(s.dy) < 12 || Math.abs(s.dy) >= 22)) {
          minimizeActiveWindow();
        }
      }
    };

    window.addEventListener('pointerup', finishSwipe);
    window.addEventListener('pointercancel', finishSwipe);
    window.addEventListener('blur', () => {
      if (topBarPaneDragSession) {
        const ps = topBarPaneDragSession;
        topBarPaneDragSession = null;
        try {
          if (typeof el.statusBar.hasPointerCapture !== 'function' || el.statusBar.hasPointerCapture(ps.pointerId)) {
            el.statusBar.releasePointerCapture(ps.pointerId);
          }
        } catch (_err) {
          // Ignore if not captured
        }
        el.meegoShell.classList.remove('is-topbar-dragging');
        if (ps.locked) {
          if (ps.mode === 'horizontal') {
            el.carouselTrack.classList.remove('is-dragging');
            setActivePane(activePane);
          } else {
            const st = ps.lastState || computeTopBarPaneRubberBand(ps.originPane, ps.dx, ps.dy);
            animateTopBarViewportBounceBack(st);
          }
        } else {
          cancelActiveViewportBounceAnim();
        }
      }

      const s = windowSwipeSession;
      if (!s) return;
      windowSwipeSession = null;
      clearPointerTracking(s);
      if (s.locked) {
        const st = s.lastState || computeSwipeMorphTransform(s, s.dx, s.dy);
        animateWindowSnapBack(st, s);
      } else {
        resetWindowSwipeVisuals();
      }
    });

    el.windowSwipeHandle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        minimizeActiveWindow();
      }
    });
  }

  function initGlobalBindings() {
    el.resetAppsBtn.addEventListener('click', () => {
      closeAllApps();
      const fresh = createDefaultState();
      fresh.wallpaper = state.wallpaper;
      state = fresh;
      saveState();
      setEditMode(false);
      syncQuickNoteFromState();
      renderTodos();
      renderEventsFeed();
      renderAppGrid();
      renderSwitcher();
      showToast('คืนค่าไอคอนเริ่มต้นเรียบร้อย');
    });

    el.openWallpaperBtn.addEventListener('click', openWallpaperModal);
    el.toggleEditBtn.addEventListener('click', () => setEditMode(!isEditMode));
    el.openPinBtn.addEventListener('click', () => openPinModal(null));

    el.switcherDensityBtn.addEventListener('click', () => {
      state.switcherDensity = state.switcherDensity === 2 ? 3 : 2;
      saveState();
      renderSwitcher();
    });
    el.closeAllAppsBtn.addEventListener('click', closeAllApps);

    el.eventsQuickNote.addEventListener('input', () => {
      if (!state.notes.length) {
        state.notes.push({ id: 'note-1', title: 'โน้ตด่วน', content: '' });
      }
      state.notes[0].content = el.eventsQuickNote.value;
      saveState();
      el.eventsNoteStatus.textContent = 'บันทึกแล้ว • ซิงค์กับแอปโน้ต';
      const notesInst = mountedApps.get('builtin-notes');
      if (notesInst && typeof notesInst.onShow === 'function') {
        notesInst.onShow();
      }
    });

    el.eventsClearFeedBtn.addEventListener('click', () => {
      state.eventsFeed = [];
      saveState();
      renderEventsFeed();
      showToast('ล้างประวัติกิจกรรมแล้ว');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (topBarPaneDragSession) {
          const ps = topBarPaneDragSession;
          topBarPaneDragSession = null;
          try {
            if (typeof el.statusBar.hasPointerCapture !== 'function' || el.statusBar.hasPointerCapture(ps.pointerId)) {
              el.statusBar.releasePointerCapture(ps.pointerId);
            }
          } catch (_err) {
            // Ignore if not captured
          }
          el.meegoShell.classList.remove('is-topbar-dragging');
          if (ps.locked) {
            if (ps.mode === 'horizontal') {
              el.carouselTrack.classList.remove('is-dragging');
              setActivePane(activePane);
            } else {
              const st = ps.lastState || computeTopBarPaneRubberBand(ps.originPane, ps.dx, ps.dy);
              animateTopBarViewportBounceBack(st);
            }
          } else {
            cancelActiveViewportBounceAnim();
          }
          return;
        }
        if (windowSwipeSession) {
          const s = windowSwipeSession;
          windowSwipeSession = null;
          if (s.locked) {
            const st = s.lastState || computeSwipeMorphTransform(s, s.dx, s.dy);
            animateWindowSnapBack(st, s);
            return;
          }
          resetWindowSwipeVisuals();
        }
        if (activeIconDrag || pendingIconDrag) {
          finishIconDrag(null);
        } else if (!el.wallpaperModal.hidden) {
          closeWallpaperModal();
        } else if (!el.pinModal.hidden) {
          closePinModal();
        } else if (!el.appWindowLayer.hidden) {
          minimizeActiveWindow();
        } else if (isEditMode) {
          setEditMode(false);
        }
        return;
      }

      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!el.appWindowLayer.hidden || !el.pinModal.hidden || !el.wallpaperModal.hidden) return;

      if (e.key === 'ArrowLeft') {
        setActivePane((activePane + 2) % 3);
      } else if (e.key === 'ArrowRight') {
        setActivePane((activePane + 1) % 3);
      }
    });

    window.addEventListener('resize', () => {
      requestAnimationFrame(syncSwitcherThumbnailScales);
    });
  }

  /* ========================================================================
     Step 3: Start Page Search, Weather Widget, To-do Widget, Quick Search
     ======================================================================== */
  const WEATHER_CITIES = {
    bangkok: { name: 'กรุงเทพฯ', lat: 13.7563, lon: 100.5018, fallbackTemp: 31, fallbackDesc: 'มีเมฆบางส่วน', fallbackIcon: '⛅' },
    chiangmai: { name: 'เชียงใหม่', lat: 18.7883, lon: 98.9853, fallbackTemp: 26, fallbackDesc: 'อากาศแจ่มใส', fallbackIcon: '☀️' },
    phuket: { name: 'ภูเก็ต', lat: 7.8804, lon: 98.3923, fallbackTemp: 30, fallbackDesc: 'ลมทะเลสดชื่น', fallbackIcon: '🌤️' },
    tokyo: { name: 'โตเกียว', lat: 35.6762, lon: 139.6503, fallbackTemp: 12, fallbackDesc: 'ท้องฟ้าโปร่ง', fallbackIcon: '☀️' },
    london: { name: 'ลอนดอน', lat: 51.5072, lon: -0.1276, fallbackTemp: 8, fallbackDesc: 'มีเมฆมาก', fallbackIcon: '☁️' }
  };

  function mapWmoCode(code) {
    if (code === 0) return { icon: '☀️', text: 'ท้องฟ้าแจ่มใส' };
    if (code <= 3) return { icon: '⛅', text: 'มีเมฆบางส่วน' };
    if (code <= 48) return { icon: '🌫️', text: 'มีหมอก' };
    if (code <= 67) return { icon: '🌧️', text: 'ฝนตก' };
    if (code <= 77) return { icon: '❄️', text: 'หิมะตก' };
    if (code <= 82) return { icon: '🌦️', text: 'ฝนโปรยปราย' };
    return { icon: '⛈️', text: 'พายุฝนฟ้าคะนอง' };
  }

  async function refreshWeather(showFeedback) {
    const cityKey = WEATHER_CITIES[state.weatherCity] ? state.weatherCity : 'bangkok';
    const city = WEATHER_CITIES[cityKey];
    el.weatherCitySelect.value = cityKey;
    el.weatherIcon.textContent = city.fallbackIcon;
    el.weatherTemp.textContent = `${city.fallbackTemp}°C`;
    el.weatherDesc.textContent = `${city.fallbackDesc} • ${city.name}`;

    if (navigator.onLine === false) return;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.current_weather) {
        const temp = Math.round(data.current_weather.temperature);
        const mapped = mapWmoCode(Number(data.current_weather.weathercode));
        el.weatherIcon.textContent = mapped.icon;
        el.weatherTemp.textContent = `${temp}°C`;
        el.weatherDesc.textContent = `${mapped.text} • ${city.name}`;
        if (showFeedback) showToast(`อัปเดตสภาพอากาศ ${city.name} แล้ว`);
      }
    } catch (_err) {
      // Keep offline fallback silently
    }
  }

  function renderTodos() {
    if (!el.todoList) return;
    el.todoList.innerHTML = '';
    const remaining = state.todos.filter((t) => !t.done).length;
    el.todoCount.textContent = `${remaining}/${state.todos.length} ค้างอยู่`;

    if (!state.todos.length) {
      const empty = document.createElement('div');
      empty.className = 'feed-empty';
      empty.textContent = 'ยังไม่มีรายการที่ต้องทำ';
      el.todoList.appendChild(empty);
      return;
    }

    state.todos.forEach((todo) => {
      const row = document.createElement('div');
      row.className = 'todo-item' + (todo.done ? ' is-done' : '');

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'todo-check';
      checkBtn.textContent = todo.done ? '✓' : '';
      checkBtn.setAttribute('aria-label', todo.done ? 'ทำเครื่องหมายว่ายังไม่เสร็จ' : 'ทำเครื่องหมายว่าเสร็จแล้ว');
      checkBtn.addEventListener('click', () => {
        todo.done = !todo.done;
        saveState();
        renderTodos();
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text';
      textSpan.textContent = todo.text;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'todo-del-btn';
      delBtn.textContent = '×';
      delBtn.title = 'ลบรายการ';
      delBtn.addEventListener('click', () => {
        state.todos = state.todos.filter((t) => t.id !== todo.id);
        saveState();
        renderTodos();
      });

      row.appendChild(checkBtn);
      row.appendChild(textSpan);
      row.appendChild(delBtn);
      el.todoList.appendChild(row);
    });
  }

  function initStep3Widgets() {
    if (el.eventsWebSearchForm) {
      el.eventsWebSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = (el.eventsWebSearchInput.value || '').trim();
        if (!q) return;
        const target = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
        window.open(target, '_blank', 'noopener,noreferrer');
        el.eventsWebSearchInput.value = '';
        showToast(`ค้นหา "${q}" ในแท็บใหม่แล้ว`);
      });
    }

    if (el.weatherCitySelect) {
      el.weatherCitySelect.addEventListener('change', () => {
        state.weatherCity = el.weatherCitySelect.value;
        saveState();
        refreshWeather(true);
      });
    }

    if (el.weatherRefreshBtn) {
      el.weatherRefreshBtn.addEventListener('click', () => refreshWeather(true));
    }

    if (el.todoForm) {
      el.todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = (el.todoInput.value || '').trim();
        if (!text) return;
        state.todos.unshift({
          id: 'todo-' + Date.now(),
          text,
          done: false
        });
        el.todoInput.value = '';
        saveState();
        renderTodos();
      });
    }

    if (el.appSearchInput) {
      el.appSearchInput.addEventListener('input', () => {
        searchQuery = el.appSearchInput.value || '';
        el.appSearchClear.hidden = searchQuery.length === 0;
        renderAppGrid();
      });
    }

    if (el.appSearchClear) {
      el.appSearchClear.addEventListener('click', () => {
        searchQuery = '';
        el.appSearchInput.value = '';
        el.appSearchClear.hidden = true;
        renderAppGrid();
        el.appSearchInput.focus();
      });
    }
  }

  function registerPwaServiceWorker() {
    try {
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
        navigator.serviceWorker
          .register('./sw.js', { updateViaCache: 'none' })
          .then((reg) => {
            if (reg && typeof reg.update === 'function') {
              reg.update().catch(() => {});
            }
          })
          .catch(() => {});
      }
    } catch (_err) {
      // Ignore in sandboxed contexts
    }
  }

  /* ========================================================================
     Boot MeeGo 1.2 Harmattan Web OS
     ======================================================================== */
  function init() {
    applyWallpaper();
    updateClockAndDates();
    setInterval(updateClockAndDates, 15000);

    initCarouselSwipe();
    initDragAndDropGlobalListeners();
    initWindowControls();
    initPinModalEvents();
    initWallpaperModalEvents();
    initStep3Widgets();
    initGlobalBindings();
    registerPwaServiceWorker();

    syncQuickNoteFromState();
    renderTodos();
    refreshWeather(false);
    renderEventsFeed();
    renderAppGrid();
    renderSwitcher();
    setActivePane(1, true);
  }

  init();
})();
