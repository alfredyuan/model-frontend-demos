// 《星樱回忆 · 三年之约》 Frontend UI Controller (`js/ui.js`)
// Pure browser ES Module — zero external dependencies.

import {
  TOTAL_WEEKS,
  createNewGame,
  getCalendarInfo,
  getAvailableActions,
  executeWeeklyAction,
  callKenta,
  callHeroineForDate,
  startScheduledDate,
  resolveSceneChoice,
  resolveGraduation,
  getGalleryStatus,
  unlockGalleryItem,
  saveGame,
  loadGame,
  exportSaveCode,
  importSaveCode,
} from './engine.js';

import {
  CHARACTERS,
  DATE_SPOTS,
  OPENING_SCENE,
  MEET_SCENES,
  PHONE_RESPONSES,
  DATE_SCENES,
  HARUKA_ACTS,
  KENTA_INTEL_LINES,
  ENDINGS,
  GALLERY_META,
} from './story_data.js';

import { audio } from './audio.js';

// ============================================================================
// CANONICAL ASSET MAPS (matching assets/manifest.json & docs/CONTRACTS.md)
// ============================================================================

const BG_PATHS = {
  bg_title_tree: 'assets/backgrounds/bg_title_tree.webp',
  bg_campus_spring: 'assets/backgrounds/bg_campus_spring.webp',
  bg_classroom: 'assets/backgrounds/bg_classroom.webp',
  bg_bedroom: 'assets/backgrounds/bg_bedroom.webp',
  bg_campus_autumn: 'assets/backgrounds/bg_campus_autumn.webp',
  bg_campus_winter: 'assets/backgrounds/bg_campus_winter.webp',
  bg_park_date: 'assets/backgrounds/bg_park_date.webp',
  bg_seaside_sunset: 'assets/backgrounds/bg_seaside_sunset.webp',
  bg_amusement_park: 'assets/backgrounds/bg_amusement_park.webp',
  bg_shrine_winter: 'assets/backgrounds/bg_shrine_winter.webp',
};

const CG_PATHS = {
  cg_haruka_hallway: 'assets/cg/cg_haruka_hallway.webp',
  cg_confession_tree: 'assets/cg/cg_confession_tree.webp',
};

const VALID_EXPRS = new Set(['normal', 'happy', 'blush', 'sad']);

const STAT_META = [
  { key: 'arts', label: '文科', max: 250, color: '#5c7cfa' },
  { key: 'science', label: '理科', max: 250, color: '#38a3a5' },
  { key: 'culture', label: '艺术', max: 250, color: '#c77dff' },
  { key: 'sports', label: '运动', max: 250, color: '#f4845f' },
  { key: 'misc', label: '杂学', max: 250, color: '#e9b44c' },
  { key: 'charm', label: '容姿', max: 250, color: '#e86f8c' },
  { key: 'guts', label: '根性', max: 250, color: '#4d908e' },
  { key: 'club', label: '社团', max: 200, color: '#7b8cde' },
];

const ALL_STAT_LABELS = {
  arts: '文科',
  science: '理科',
  culture: '艺术',
  sports: '运动',
  misc: '杂学',
  charm: '容姿',
  guts: '根性',
  club: '社团',
  stress: '压力',
  affection: '好感',
  heartbeat: '心跳',
};

const CLUB_LABELS = {
  literature: '文学社',
  science: '科学社',
  art: '美术社',
  track: '田径社',
};

const SEASON_META = {
  spring: { label: '🌸 春', cls: 'season-spring' },
  summer: { label: '🌻 夏', cls: 'season-summer' },
  autumn: { label: '🍁 秋', cls: 'season-autumn' },
  winter: { label: '❄️ 冬', cls: 'season-winter' },
};

const OUTCOME_LABELS = {
  great: { text: '大成功！', cls: 'outcome-great' },
  success: { text: '成功', cls: 'outcome-success' },
  fail: { text: '稍有失误', cls: 'outcome-fail' },
  sick: { text: '疲劳休养', cls: 'outcome-sick' },
};

const FALLBACK_COLORS = {
  shion: '#d95b7a',
  hina: '#e68a3e',
  kanade: '#5a6cb8',
  reina: '#d49a38',
  haruka: '#c96f85',
  kenta: '#3b6ea5',
};

// ============================================================================
// RUNTIME UI STATE
// ============================================================================

const uiState = {
  screen: 'title', // 'title' | 'setup' | 'hub' | 'stage' | 'ending'
  state: null,
  setupBlood: 'O',
  setupClub: 'literature',

  // Hub state
  hubBackdropMode: 'bedroom', // 'bedroom' | 'campus'
  hubBgSlot: 'a',
  currentHubBg: '',
  lastOutcome: null,
  bookedDate: null,
  dateReadyToday: null,

  // VN Stage state
  sceneQueue: [],
  activeScene: null,
  activeLines: [],
  lineIndex: 0,
  choiceResolved: false,
  onQueueComplete: null,
  stageBgSlot: 'a',
  currentStageBg: '',
  currentCharId: null,
  currentExpr: null,
  typingTimer: null,
  typingFullText: '',
  typingPos: 0,
  isTyping: false,
  fastForward: false,
  fastTimer: null,
  backlog: [],

  // Modals
  activeModal: null,
  dateModalHeroineId: null,
  dateModalSpotId: null,
  endingData: null,

  // Audio unlock
  audioUnlocked: false,
};

// ============================================================================
// DOM HELPERS
// ============================================================================

const $ = (id) => document.getElementById(id);

function resolveBgPath(bgKey) {
  if (!bgKey) return BG_PATHS.bg_campus_spring;
  if (BG_PATHS[bgKey]) return BG_PATHS[bgKey];
  if (CG_PATHS[bgKey]) return CG_PATHS[bgKey];
  if (bgKey.includes('/') || bgKey.endsWith('.webp')) return bgKey;
  return BG_PATHS.bg_campus_spring;
}

function resolveCgPath(cgKey) {
  if (!cgKey) return '';
  if (CG_PATHS[cgKey]) return CG_PATHS[cgKey];
  if (BG_PATHS[cgKey]) return BG_PATHS[cgKey];
  if (cgKey.includes('/') || cgKey.endsWith('.webp')) return cgKey;
  return '';
}

function getSpritePath(charId, expr = 'normal') {
  if (!charId) return '';
  if (charId === 'kenta') return 'assets/characters/kenta_normal.webp';
  const safeExpr = VALID_EXPRS.has(expr) ? expr : 'normal';
  return `assets/characters/${charId}_${safeExpr}.webp`;
}

function getCharColor(charId) {
  if (!charId) return '#e86f8c';
  return CHARACTERS?.[charId]?.themeColor || FALLBACK_COLORS[charId] || '#e86f8c';
}

function formatText(raw) {
  if (raw == null) return '';
  const name = uiState.state?.playerName || '林 悠真';
  return String(raw).replaceAll('{player}', name);
}

function getSpotById(spotId) {
  return (DATE_SPOTS || []).find((s) => s.id === spotId) || null;
}

function getScheduledDate(state) {
  if (!state) return null;
  return state.scheduledDate || state.pendingDate || uiState.bookedDate || null;
}

function getUnlockedGallerySet() {
  const unlocked = new Set();
  try {
    const raw = getGalleryStatus();
    if (!raw) return unlocked;
    if (raw instanceof Set) {
      raw.forEach((v) => unlocked.add(v));
    } else if (Array.isArray(raw)) {
      raw.forEach((item) => {
        if (typeof item === 'string') unlocked.add(item);
        else if (item && item.unlocked && item.id) unlocked.add(item.id);
      });
    } else if (typeof raw === 'object') {
      if (Array.isArray(raw.unlocked)) {
        raw.unlocked.forEach((id) => unlocked.add(id));
      } else if (Array.isArray(raw.items)) {
        raw.items.forEach((item) => {
          if (item?.unlocked && item?.id) unlocked.add(item.id);
        });
      } else {
        Object.entries(raw).forEach(([k, v]) => {
          if (v === true) unlocked.add(k);
        });
      }
    }
  } catch {
    // ignore storage errors
  }
  return unlocked;
}

function safeUnlockGallery(id) {
  if (!id) return;
  try {
    unlockGalleryItem(id);
  } catch {
    // ignore
  }
}

function safeSave(state) {
  if (!state) return;
  try {
    saveGame(state);
  } catch {
    // ignore
  }
}

function safeLoad() {
  try {
    return loadGame();
  } catch {
    return null;
  }
}

function safeCallKenta(state) {
  if (!state) return { intro: [], reports: [], harukaHint: null };
  try {
    return callKenta(state) || { intro: [], reports: [], harukaHint: null };
  } catch {
    return { intro: [], reports: [], harukaHint: null };
  }
}

function showToast(message, variant = 'default', duration = 2600) {
  const container = $('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${variant === 'sakura' ? 'toast-sakura' : variant === 'warn' ? 'toast-warn' : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

// ============================================================================
// AUDIO HELPERS
// ============================================================================

function ensureAudioUnlocked() {
  if (uiState.audioUnlocked) return;
  uiState.audioUnlocked = true;
  try {
    audio.unlock();
    syncAudioForScreen();
  } catch {
    // ignore
  }
}

function playSfx(id) {
  try {
    audio.playSFX(id);
  } catch {
    // ignore
  }
}

function playBgm(trackId) {
  if (!trackId) return;
  try {
    audio.playBGM(trackId);
  } catch {
    // ignore
  }
}

function syncAudioForScreen() {
  if (!uiState.audioUnlocked) return;
  if (uiState.screen === 'title' || uiState.screen === 'setup') {
    playBgm('title');
  } else if (uiState.screen === 'hub' && uiState.state) {
    const cal = getCalendarInfo(uiState.state.week || 0);
    playBgm(cal?.bgm || cal?.season || 'spring');
  } else if (uiState.screen === 'ending') {
    playBgm('confession');
  }
}

function updateMuteButtons() {
  let muted = false;
  try {
    muted = Boolean(audio.isMuted());
  } catch {
    muted = false;
  }
  document.querySelectorAll('.mute-icon').forEach((el) => {
    el.textContent = muted ? '🔇' : '🔊';
  });
  document.querySelectorAll('.mute-label').forEach((el) => {
    el.textContent = muted ? '已静音' : '音乐开';
  });
}

function handleToggleMute() {
  ensureAudioUnlocked();
  try {
    audio.toggleMute();
  } catch {
    // ignore
  }
  updateMuteButtons();
  playSfx('click');
}

// ============================================================================
// SAKURA PETAL CANVAS LAYER (Low-CPU rAF)
// ============================================================================

class SakuraPetalCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.petals = [];
    this.mode = 'sakura'; // 'sakura' | 'autumn' | 'snow' | 'none'
    this.running = false;
    this.width = 0;
    this.height = 0;
    this.lastTs = 0;

    if (this.canvas && this.ctx) {
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.running) {
          this.lastTs = performance.now();
        }
      });
      this.setMode('sakura');
      this.start();
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setMode(mode) {
    if (this.mode === mode && this.petals.length > 0) return;
    this.mode = mode;
    if (mode === 'none') {
      this.petals = [];
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }
    const isMobile = this.width <= 600;
    const count = mode === 'sakura' ? (isMobile ? 18 : 28) : isMobile ? 12 : 20;
    this.petals = Array.from({ length: count }, () => this.spawnPetal(true));
  }

  spawnPetal(randomY = false) {
    const size = this.mode === 'snow' ? 2.5 + Math.random() * 3.5 : 6 + Math.random() * 7;
    const sakuraColors = ['rgba(255, 214, 226, 0.85)', 'rgba(247, 168, 191, 0.78)', 'rgba(255, 238, 244, 0.88)'];
    const autumnColors = ['rgba(235, 174, 72, 0.78)', 'rgba(222, 130, 68, 0.72)', 'rgba(246, 206, 114, 0.8)'];
    const color =
      this.mode === 'snow'
        ? 'rgba(255, 255, 255, 0.82)'
        : this.mode === 'autumn'
          ? autumnColors[Math.floor(Math.random() * autumnColors.length)]
          : sakuraColors[Math.floor(Math.random() * sakuraColors.length)];

    return {
      x: Math.random() * (this.width + 80) - 40,
      y: randomY ? Math.random() * this.height : -20 - Math.random() * 60,
      size,
      vy: (this.mode === 'snow' ? 18 : 22) + Math.random() * 24,
      vx: -10 - Math.random() * 18,
      swayAmp: 12 + Math.random() * 24,
      swaySpeed: 0.7 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.6,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 1.2 + Math.random() * 1.4,
      color,
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      requestAnimationFrame(tick);
      if (document.hidden || this.mode === 'none') return;
      const dt = Math.min((now - this.lastTs) / 1000, 0.05);
      this.lastTs = now;
      this.updateAndDraw(dt);
    };
    requestAnimationFrame(tick);
  }

  updateAndDraw(dt) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.phase += p.swaySpeed * dt;
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.phase) * p.swayAmp) * dt;
      p.rot += p.rotSpeed * dt;
      p.flip += p.flipSpeed * dt;

      if (p.y > this.height + 24 || p.x < -60) {
        this.petals[i] = this.spawnPetal(false);
        this.petals[i].x = Math.random() * (this.width + 120);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (this.mode === 'snow') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.flip));
        ctx.scale(1, scaleY);
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.7);
        ctx.bezierCurveTo(s * 0.85, -s * 0.7, s * 0.9, s * 0.45, 0, s * 0.9);
        ctx.bezierCurveTo(-s * 0.9, s * 0.45, -s * 0.85, -s * 0.7, 0, -s * 0.7);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

let petalCanvas = null;

function updateParticleAtmosphere() {
  if (!petalCanvas) return;
  if (uiState.screen === 'title' || uiState.screen === 'setup' || uiState.screen === 'ending') {
    petalCanvas.setMode('sakura');
    return;
  }
  if (uiState.screen === 'hub' && uiState.state) {
    if (uiState.hubBackdropMode === 'bedroom') {
      petalCanvas.setMode('none');
      return;
    }
    const cal = getCalendarInfo(uiState.state.week || 0);
    if (cal.season === 'spring') petalCanvas.setMode('sakura');
    else if (cal.season === 'autumn') petalCanvas.setMode('autumn');
    else if (cal.season === 'winter') petalCanvas.setMode('snow');
    else petalCanvas.setMode('none');
    return;
  }
  if (uiState.screen === 'stage') {
    const bg = uiState.currentStageBg || '';
    const cg = uiState.activeScene?.cg || '';
    if (
      bg.includes('title_tree') ||
      bg.includes('campus_spring') ||
      cg.includes('confession_tree') ||
      uiState.activeScene?.bgm === 'confession'
    ) {
      petalCanvas.setMode('sakura');
    } else if (bg.includes('campus_autumn')) {
      petalCanvas.setMode('autumn');
    } else if (bg.includes('campus_winter') || bg.includes('shrine_winter')) {
      petalCanvas.setMode('snow');
    } else {
      petalCanvas.setMode('none');
    }
  }
}

// ============================================================================
// SCREEN NAVIGATION
// ============================================================================

const SCREEN_IDS = ['title', 'setup', 'hub', 'stage', 'ending'];

function switchScreen(screenName) {
  if (!SCREEN_IDS.includes(screenName)) return;
  closeModal();
  clearStageTimers();

  SCREEN_IDS.forEach((name) => {
    const el = $(`screen-${name}`);
    if (!el) return;
    if (name === screenName) {
      el.hidden = false;
      requestAnimationFrame(() => el.classList.add('active'));
    } else {
      el.classList.remove('active');
      el.hidden = true;
    }
  });

  uiState.screen = screenName;
  updateMuteButtons();

  if (screenName === 'title') renderTitleScreen();
  else if (screenName === 'hub') renderHub();

  updateParticleAtmosphere();
  syncAudioForScreen();
}

// ============================================================================
// SCREEN 1: TITLE SCREEN
// ============================================================================

function renderTitleScreen() {
  const saved = safeLoad();
  const btnContinue = $('btn-continue');
  const continueMeta = $('btn-continue-meta');

  if (saved && typeof saved.week === 'number') {
    btnContinue.disabled = false;
    const cal = getCalendarInfo(Math.min(saved.week, TOTAL_WEEKS - 1));
    continueMeta.textContent = `${saved.playerName || '林 悠真'} · ${cal.label}`;
  } else {
    btnContinue.disabled = true;
    continueMeta.textContent = '暂无存档';
  }

  const entries = GALLERY_META || [];
  const totalGallery = entries.length || 8;
  const unlockedSet = getUnlockedGallerySet();
  const unlockedCount = entries.length
    ? entries.filter(
        (e) =>
          unlockedSet.has(e.id) ||
          unlockedSet.has(e.id.replace(/^ending_/, '')) ||
          (!e.id.startsWith('ending_') && unlockedSet.has(`ending_${e.id}`)),
      ).length
    : unlockedSet.size;
  const countEl = $('title-gallery-count');
  if (countEl) countEl.textContent = `${unlockedCount}/${totalGallery}`;
}

// ============================================================================
// SCREEN 2: NEW GAME SETUP
// ============================================================================

function initSetupHandlers() {
  const bloodGroup = $('blood-type-group');
  if (bloodGroup) {
    bloodGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-blood]');
      if (!btn) return;
      ensureAudioUnlocked();
      playSfx('click');
      uiState.setupBlood = btn.dataset.blood;
      bloodGroup.querySelectorAll('[data-blood]').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('active', active);
        el.setAttribute('aria-pressed', String(active));
      });
    });
  }

  const clubGrid = $('club-grid');
  if (clubGrid) {
    clubGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-club]');
      if (!btn) return;
      ensureAudioUnlocked();
      playSfx('click');
      uiState.setupClub = btn.dataset.club;
      clubGrid.querySelectorAll('[data-club]').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('active', active);
        el.setAttribute('aria-pressed', String(active));
      });
    });
  }

  $('btn-setup-back')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    switchScreen('title');
  });

  $('setup-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ensureAudioUnlocked();
    playSfx('sakura_chime');

    const rawName = $('input-player-name')?.value?.trim() || '林 悠真';
    uiState.state = createNewGame({
      playerName: rawName,
      bloodType: uiState.setupBlood || 'O',
      club: uiState.setupClub || 'literature',
    });
    uiState.bookedDate = null;
    uiState.dateReadyToday = null;
    uiState.hubBackdropMode = 'campus';
    uiState.lastOutcome = {
      outcome: 'success',
      logText: '四月的樱花大道满目绯红，星樱学园的三年生活正式开启！',
      deltas: {},
    };
    safeSave(uiState.state);

    if (OPENING_SCENE) {
      playSceneQueue([OPENING_SCENE], () => {
        switchScreen('hub');
      });
    } else {
      switchScreen('hub');
    }
  });
}

// ============================================================================
// SCREEN 3: WEEKLY HUB
// ============================================================================

function crossfadeBackground(prefix, slotKey, currentKey, bgKey) {
  const path = resolveBgPath(bgKey);
  if (uiState[currentKey] === path) return;
  uiState[currentKey] = path;

  const nextSlot = uiState[slotKey] === 'a' ? 'b' : 'a';
  const prevEl = $(`${prefix}-bg-${uiState[slotKey]}`);
  const nextEl = $(`${prefix}-bg-${nextSlot}`);
  if (nextEl) {
    nextEl.style.backgroundImage = `url('./${path}')`;
    nextEl.classList.add('active');
  }
  if (prevEl) {
    prevEl.classList.remove('active');
  }
  uiState[slotKey] = nextSlot;
}

function renderHub() {
  const state = uiState.state;
  if (!state) return;

  const weekIdx = Math.max(0, Math.min(state.week || 0, TOTAL_WEEKS));
  const cal = getCalendarInfo(Math.min(weekIdx, TOTAL_WEEKS - 1));
  const kentaData = safeCallKenta(state);
  const reports = Array.isArray(kentaData.reports) ? kentaData.reports : [];
  const metReports = reports.filter((r) => r.met);
  const bombReports = metReports.filter((r) => r.bombState === 'warning' || r.bombState === 'critical');

  // Backdrop
  const targetBg = uiState.hubBackdropMode === 'bedroom' ? 'bg_bedroom' : cal.seasonBg || 'bg_campus_spring';
  crossfadeBackground('hub', 'hubBgSlot', 'currentHubBg', targetBg);
  const backdropIcon = $('hub-backdrop-icon');
  if (backdropIcon) {
    backdropIcon.textContent = uiState.hubBackdropMode === 'bedroom' ? '🏠' : '🌸';
  }
  updateParticleAtmosphere();

  // Top HUD Calendar & Progress
  const calLabel = $('hud-calendar-label');
  if (calLabel) calLabel.textContent = cal.label || `1996年 4月 第1周`;

  const seasonInfo = SEASON_META[cal.season] || SEASON_META.spring;
  const seasonTag = $('hud-season-tag');
  if (seasonTag) {
    seasonTag.textContent = seasonInfo.label;
    seasonTag.className = `season-tag ${seasonInfo.cls}`;
  }

  const displayWeek = Math.min(weekIdx + 1, TOTAL_WEEKS);
  const pct = typeof cal.progressPct === 'number' ? Math.round(cal.progressPct) : Math.round((displayWeek / TOTAL_WEEKS) * 100);
  if ($('hud-week-counter')) $('hud-week-counter').textContent = `Week ${displayWeek} / ${TOTAL_WEEKS}`;
  if ($('hud-progress-pct')) $('hud-progress-pct').textContent = `${pct}%`;
  if ($('hud-progress-fill')) $('hud-progress-fill').style.width = `${Math.max(1, Math.min(100, pct))}%`;

  // Active Bomb Alert Badge
  const bombPill = $('hud-bomb-alert');
  const kentaDot = $('kenta-btn-badge');
  if (bombReports.length > 0) {
    const first = bombReports[0];
    if (bombPill) {
      bombPill.hidden = false;
      $('hud-bomb-text').textContent =
        bombReports.length === 1 ? `炸弹预警 · ${first.name}` : `炸弹预警 (${bombReports.length})`;
    }
    if (kentaDot) kentaDot.hidden = false;
  } else {
    if (bombPill) bombPill.hidden = true;
    if (kentaDot) kentaDot.hidden = true;
  }

  // Player Profile & Met Avatars
  if ($('hub-player-name')) $('hub-player-name').textContent = state.playerName || '林 悠真';
  if ($('hub-player-club')) $('hub-player-club').textContent = CLUB_LABELS[state.club] || state.club || '文学社';
  if ($('hub-player-blood')) $('hub-player-blood').textContent = `${state.bloodType || 'O'}型`;

  const metWrap = $('hub-met-avatars');
  if (metWrap) {
    metWrap.innerHTML = '';
    metReports.forEach((r) => {
      const hasBomb = r.bombState === 'warning' || r.bombState === 'critical';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `met-avatar-chip ${hasBomb ? 'has-bomb' : ''}`;
      btn.title = `${r.name} · ${r.moodText || ''}${hasBomb ? '（💣炸弹预警！）' : ''}`;
      btn.innerHTML = `
        <img src="./${getSpritePath(r.id, hasBomb ? 'sad' : 'normal')}" alt="${r.name}" />
        ${hasBomb ? '<span class="met-avatar-bomb-dot">💣</span>' : ''}
      `;
      btn.addEventListener('click', () => {
        ensureAudioUnlocked();
        openKentaModal();
      });
      metWrap.appendChild(btn);
    });
  }

  // Scheduled Date Reminder & Sunday Date CTA
  const scheduled = getScheduledDate(state);
  const reminderPill = $('hub-date-reminder');
  const dateBtn = $('btn-book-date');
  const dateIcon = $('btn-date-icon');
  const dateTitle = $('btn-date-title');
  const dateSub = $('btn-date-sub');

  if (scheduled && scheduled.heroineId) {
    const heroineName = CHARACTERS?.[scheduled.heroineId]?.name || scheduled.heroineId;
    const spotName = getSpotById(scheduled.locationId)?.name || scheduled.locationId;
    if (reminderPill) {
      reminderPill.hidden = false;
      $('hub-date-reminder-text').textContent = `已预约约会：${heroineName} · ${spotName}`;
    }
    if (dateBtn) {
      dateBtn.classList.add('date-ready');
      dateIcon.textContent = '💝';
      dateTitle.textContent = `前往约会！`;
      dateSub.textContent = `${heroineName} · ${spotName}`;
    }
  } else {
    if (reminderPill) reminderPill.hidden = true;
    if (dateBtn) {
      dateBtn.classList.remove('date-ready');
      dateIcon.textContent = '💌';
      dateTitle.textContent = '预约假日约会';
      dateSub.textContent = metReports.length > 0 ? `可致电 ${metReports.length} 位女生` : '结识女生后可预约';
    }
  }

  // 8 Stats Meters
  const stats = state.stats || {};
  const statsGrid = $('hub-stats-grid');
  if (statsGrid) {
    statsGrid.innerHTML = STAT_META.map((m) => {
      const val = Math.max(0, Math.round(stats[m.key] ?? 0));
      const fillPct = Math.min(100, Math.round((val / m.max) * 100));
      return `
        <div class="stat-row">
          <span class="stat-name">${m.label}</span>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" style="width:${fillPct}%; background:${m.color};"></div>
          </div>
          <span class="stat-value">${val}</span>
        </div>
      `;
    }).join('');
  }

  // Stress Gauge (danger threshold 85)
  const stress = Math.max(0, Math.min(100, Math.round(stats.stress ?? 0)));
  const stressBox = document.querySelector('.stress-box');
  if (stressBox) {
    stressBox.classList.toggle('stress-warn', stress >= 55 && stress < 85);
    stressBox.classList.toggle('stress-danger', stress >= 85);
  }
  if ($('hub-stress-val')) $('hub-stress-val').textContent = `${stress} / 100`;
  if ($('hub-stress-fill')) $('hub-stress-fill').style.width = `${stress}%`;
  if ($('hub-stress-hint')) {
    $('hub-stress-hint').textContent = stress >= 85 ? '⚠ 极易生病' : stress >= 55 ? '注意劳逸' : '状态良好';
  }

  // Outcome Banner & Deltas
  renderOutcomeBanner();

  // Weekly Actions Grid (8 cards)
  const actions = getAvailableActions(state) || [];
  const actionsGrid = $('hub-actions-grid');
  if (actionsGrid) {
    actionsGrid.innerHTML = '';
    actions.forEach((act) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'action-card';
      card.dataset.actionId = act.id;

      const primaryLabel = act.primaryStat ? ALL_STAT_LABELS[act.primaryStat] || act.primaryStat : '休息';
      const stressVal = typeof act.stressDelta === 'number' ? act.stressDelta : 0;
      const stressChip =
        stressVal < 0
          ? `<span class="action-chip stress-down">压力 ${stressVal}</span>`
          : stressVal > 0
            ? `<span class="action-chip stress-up">压力 +${stressVal}</span>`
            : '';

      card.innerHTML = `
        <div class="action-card-top">
          <span class="action-icon">${act.icon || '✿'}</span>
          <span class="action-title">${act.label}</span>
        </div>
        <p class="action-desc">${act.desc || ''}</p>
        <div class="action-hints">
          <span class="action-chip">${act.id === 'rest' ? '恢复体力' : `${primaryLabel} ↑`}</span>
          ${stressChip}
        </div>
      `;

      card.addEventListener('click', () => handleExecuteWeeklyAction(act.id));
      actionsGrid.appendChild(card);
    });
  }
}

function renderOutcomeBanner() {
  const info = uiState.lastOutcome;
  const badge = $('hub-outcome-badge');
  const text = $('hub-outcome-text');
  const deltaWrap = $('hub-delta-pills');

  if (!info) {
    if (badge) {
      badge.textContent = '每周日程';
      badge.className = 'outcome-badge';
    }
    if (text) text.textContent = '选择本周的成长指令，或点击下方按钮在周日打电话联络感情。';
    if (deltaWrap) deltaWrap.innerHTML = '';
    return;
  }

  const meta = OUTCOME_LABELS[info.outcome] || { text: '日程完成', cls: '' };
  if (badge) {
    badge.textContent = meta.text;
    badge.className = `outcome-badge ${meta.cls}`;
  }
  if (text) text.textContent = formatText(info.logText || '充实的一周过去了。');

  if (deltaWrap) {
    deltaWrap.innerHTML = '';
    Object.entries(info.deltas || {}).forEach(([k, v]) => {
      if (!v) return;
      const pill = document.createElement('span');
      const isStress = k === 'stress';
      const isPositiveGood = isStress ? v < 0 : v > 0;
      pill.className = `delta-pill ${isPositiveGood ? 'pos' : 'neg'}`;
      const label = ALL_STAT_LABELS[k] || k;
      pill.textContent = `${v > 0 ? '+' : ''}${v} ${label}`;
      deltaWrap.appendChild(pill);
    });
  }
}

function handleExecuteWeeklyAction(actionId) {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('click');

  const res = executeWeeklyAction(uiState.state, actionId);
  if (!res) return;
  if (res.state) uiState.state = res.state;

  // Outcome audio feedback
  if (res.outcome === 'great') playSfx('sakura_chime');
  else if (res.outcome === 'success') playSfx('stat_up');
  else if (res.outcome === 'sick' || res.outcome === 'fail') playSfx('stat_down');

  // Switch backdrop naturally: rest -> bedroom, campus activities -> seasonal campus
  uiState.hubBackdropMode = actionId === 'rest' || res.outcome === 'sick' ? 'bedroom' : 'campus';

  uiState.lastOutcome = {
    outcome: res.outcome,
    logText: res.logText,
    deltas: res.deltas || {},
  };

  if (res.scheduledDateToday) {
    uiState.dateReadyToday = res.scheduledDateToday;
    uiState.bookedDate = res.scheduledDateToday;
  }

  safeSave(uiState.state);

  const afterScenes = () => {
    if (res.isGraduation || (uiState.state?.week ?? 0) >= TOTAL_WEEKS) {
      triggerGraduationFlow();
      return;
    }

    if (res.scheduledDateToday) {
      uiState.hubBackdropMode = 'bedroom';
      switchScreen('hub');
      const hName = CHARACTERS?.[res.scheduledDateToday.heroineId]?.name || '她';
      showToast(`💝 今天是与 ${hName} 的约会日！点击「前往约会！」出发吧！`, 'sakura', 3400);
      return;
    }

    switchScreen('hub');
  };

  if (Array.isArray(res.triggeredScenes) && res.triggeredScenes.length > 0) {
    playSceneQueue(res.triggeredScenes, afterScenes);
  } else {
    afterScenes();
  }
}

function handleStartBookedDate() {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('heart_chime');

  let result = null;
  try {
    result = startScheduledDate(uiState.state);
  } catch {
    result = null;
  }

  if (!result || !result.scene) {
    const scheduled = getScheduledDate(uiState.state);
    if (scheduled && scheduled.week && scheduled.week > (uiState.state.week || 0)) {
      showToast(`约会已定在第 ${scheduled.week + 1} 周周末，请先完成本周日程！`, 'sakura');
      return;
    }
    // Fallback if booked date exists in UI state
    if (scheduled && DATE_SCENES?.[scheduled.heroineId]?.[scheduled.locationId]) {
      const fallbackScene = DATE_SCENES[scheduled.heroineId][scheduled.locationId];
      uiState.bookedDate = null;
      uiState.dateReadyToday = null;
      playSceneQueue([fallbackScene], () => switchScreen('hub'));
      return;
    }
    showToast('当前没有可出发的预约约会，先打电话预约一位女生吧！');
    openDateModal();
    return;
  }

  uiState.bookedDate = null;
  uiState.dateReadyToday = null;
  safeSave(uiState.state);

  if (result.bombDefused) {
    showToast('✨ 成功赴约，对方心里的阴霾彻底消散了（炸弹已拆除）！', 'sakura', 3400);
  }

  playSceneQueue([result.scene], () => {
    uiState.hubBackdropMode = 'bedroom';
    safeSave(uiState.state);
    switchScreen('hub');
  });
}

function triggerGraduationFlow() {
  if (!uiState.state) return;
  const ending = resolveGraduation(uiState.state);
  if (!ending) {
    showEndingScreen(ENDINGS?.solo);
    return;
  }
  safeUnlockGallery(ending.id);
  if (ending.cg && CG_PATHS[ending.cg]) safeUnlockGallery(ending.cg);

  if (ending.scene && Array.isArray(ending.scene.lines) && ending.scene.lines.length > 0) {
    playSceneQueue([ending.scene], () => {
      showEndingScreen(ending);
    });
  } else {
    showEndingScreen(ending);
  }
}

// ============================================================================
// SCREEN 4: VISUAL NOVEL STAGE
// ============================================================================

function clearStageTimers() {
  if (uiState.typingTimer) {
    clearTimeout(uiState.typingTimer);
    uiState.typingTimer = null;
  }
  if (uiState.fastTimer) {
    clearTimeout(uiState.fastTimer);
    uiState.fastTimer = null;
  }
  uiState.isTyping = false;
}

function playSceneQueue(scenes, onComplete) {
  const valid = (scenes || []).filter((s) => s && Array.isArray(s.lines));
  if (valid.length === 0) {
    if (typeof onComplete === 'function') onComplete();
    return;
  }
  uiState.sceneQueue = valid.slice();
  uiState.onQueueComplete = onComplete || null;
  uiState.fastForward = false;
  updateFastButton();
  switchScreen('stage');
  startNextSceneInQueue();
}

function startNextSceneInQueue() {
  if (uiState.sceneQueue.length === 0) {
    const done = uiState.onQueueComplete;
    uiState.activeScene = null;
    uiState.onQueueComplete = null;
    if (typeof done === 'function') done();
    else if (uiState.state) switchScreen('hub');
    else switchScreen('title');
    return;
  }

  const scene = uiState.sceneQueue.shift();
  uiState.activeScene = scene;
  uiState.activeLines = scene.lines.slice();
  uiState.lineIndex = 0;
  uiState.choiceResolved = false;
  uiState.currentCharId = null;
  uiState.currentExpr = null;

  if (scene.cgUnlock) {
    safeUnlockGallery(scene.cgUnlock);
  }

  const ribbon = $('stage-title-ribbon');
  if (ribbon) ribbon.textContent = formatText(scene.title || '星樱学园 · 回忆片段');

  if (scene.bg) {
    crossfadeBackground('stage', 'stageBgSlot', 'currentStageBg', scene.bg);
  }

  if (scene.bgm) {
    playBgm(scene.bgm);
  }

  applyStageCg(scene.cg || null);
  hideStageChoices();
  hideStageSprite();
  updateParticleAtmosphere();

  renderCurrentBeat();
}

function applyStageCg(cgKey) {
  const cgLayer = $('stage-cg-layer');
  const cgImg = $('stage-cg-img');
  if (!cgLayer || !cgImg) return;

  if (cgKey) {
    const path = resolveCgPath(cgKey);
    if (path) {
      cgImg.src = `./${path}`;
      cgLayer.hidden = false;
      hideStageSprite();
      if (CG_PATHS[cgKey]) safeUnlockGallery(cgKey);
      return;
    }
  }
  cgLayer.hidden = true;
  cgImg.removeAttribute('src');
}

function hideStageSprite() {
  const img = $('stage-sprite-img');
  if (!img) return;
  img.hidden = true;
  img.className = 'stage-sprite-img';
  uiState.currentCharId = null;
  uiState.currentExpr = null;
}

function updateStageSprite(charId, expr = 'normal', cgActive = false) {
  const img = $('stage-sprite-img');
  if (!img) return;

  if (cgActive || !charId) {
    if (cgActive || charId === null) hideStageSprite();
    return;
  }

  const normalizedExpr = charId === 'kenta' ? 'normal' : VALID_EXPRS.has(expr) ? expr : 'normal';
  const nextSrc = `./${getSpritePath(charId, normalizedExpr)}`;
  const isNewChar = uiState.currentCharId !== charId;
  const isNewExpr = uiState.currentExpr !== normalizedExpr;

  img.hidden = false;
  if (img.getAttribute('src') !== nextSrc) {
    img.onerror = () => {
      const fallback = `./${getSpritePath(charId, 'normal')}`;
      if (img.getAttribute('src') !== fallback) img.src = fallback;
    };
    img.src = nextSrc;
  }

  if (isNewChar || isNewExpr) {
    img.className = 'stage-sprite-img';
    // Force reflow for crisp animation replay
    void img.offsetWidth;
    if (isNewChar) img.classList.add('sprite-enter');
    if (normalizedExpr === 'happy') img.classList.add('expr-happy');
    else if (normalizedExpr === 'blush') img.classList.add('expr-blush');
    else if (normalizedExpr === 'sad') img.classList.add('expr-sad');
  }

  uiState.currentCharId = charId;
  uiState.currentExpr = normalizedExpr;
}

function renderCurrentBeat() {
  clearStageTimers();

  if (uiState.lineIndex >= uiState.activeLines.length) {
    // Check for interactive choice at end of opening lines
    if (uiState.activeScene?.choice && !uiState.choiceResolved) {
      showStageChoices(uiState.activeScene.choice);
      return;
    }
    startNextSceneInQueue();
    return;
  }

  const beat = uiState.activeLines[uiState.lineIndex];
  if (!beat) {
    uiState.lineIndex += 1;
    renderCurrentBeat();
    return;
  }

  // Beat-level background / CG / audio triggers
  if (beat.bg) {
    crossfadeBackground('stage', 'stageBgSlot', 'currentStageBg', beat.bg);
  }
  if (beat.cg !== undefined) {
    applyStageCg(beat.cg);
  }
  if (beat.bgm) {
    playBgm(beat.bgm);
  }
  if (beat.sfx) {
    playSfx(beat.sfx);
  }

  const cgActive = !$('stage-cg-layer')?.hidden;

  // Sprite visibility: explicit null hides; undefined keeps current unless CG active
  if (cgActive) {
    hideStageSprite();
  } else if (beat.charId !== undefined) {
    updateStageSprite(beat.charId, beat.expr || 'normal', false);
  }

  updateParticleAtmosphere();

  // Speaker Nameplate
  const speakerText = formatText(beat.speaker || '');
  const speakerEl = $('stage-speaker');
  if (speakerEl) {
    if (!speakerText || speakerText === '旁白') {
      speakerEl.hidden = true;
    } else {
      speakerEl.hidden = false;
      speakerEl.textContent = speakerText;
      speakerEl.style.background = beat.charId ? getCharColor(beat.charId) : '#4d5778';
    }
  }

  // Record to backlog
  const fullText = formatText(beat.text || '');
  uiState.backlog.push({
    speaker: speakerText || '旁白',
    color: beat.charId ? getCharColor(beat.charId) : '#5a607a',
    text: fullText,
  });
  if (uiState.backlog.length > 80) uiState.backlog.shift();

  // Typewriter text reveal
  startTypewriter(fullText);
}

function startTypewriter(fullText) {
  const textEl = $('stage-text');
  const indicator = $('stage-next-indicator');
  if (!textEl) return;

  uiState.typingFullText = fullText;
  uiState.typingPos = 0;
  uiState.isTyping = true;
  textEl.textContent = '';
  if (indicator) indicator.classList.remove('visible');

  const delay = uiState.fastForward ? 4 : 22;

  const step = () => {
    if (!uiState.isTyping) return;
    const chunk = uiState.fastForward ? 3 : 1;
    uiState.typingPos = Math.min(fullText.length, uiState.typingPos + chunk);
    textEl.textContent = fullText.slice(0, uiState.typingPos);

    if (uiState.typingPos >= fullText.length) {
      finishTyping();
      return;
    }
    uiState.typingTimer = setTimeout(step, delay);
  };

  step();
}

function finishTyping() {
  clearStageTimers();
  const textEl = $('stage-text');
  const indicator = $('stage-next-indicator');
  if (textEl) textEl.textContent = uiState.typingFullText;
  if (indicator) indicator.classList.add('visible');

  if (uiState.fastForward) {
    uiState.fastTimer = setTimeout(() => {
      advanceStage();
    }, 340);
  }
}

function advanceStage() {
  if (uiState.screen !== 'stage' || uiState.activeModal) return;
  if (!$('stage-choices')?.hidden) return;

  ensureAudioUnlocked();

  if (uiState.isTyping) {
    finishTyping();
    return;
  }

  playSfx('page');
  uiState.lineIndex += 1;
  renderCurrentBeat();
}

function showStageChoices(choice) {
  uiState.fastForward = false;
  updateFastButton();
  clearStageTimers();

  const wrap = $('stage-choices');
  const promptEl = $('stage-choice-prompt');
  const listEl = $('stage-choice-list');
  if (!wrap || !listEl) return;

  if (promptEl) {
    const pText = formatText(choice.prompt || '你要怎么回应？');
    promptEl.textContent = pText;
    promptEl.hidden = !pText;
  }

  listEl.innerHTML = '';
  (choice.options || []).forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.dataset.optionId = opt.id;
    btn.innerHTML = `
      <span class="choice-index">${idx + 1}</span>
      <span>${formatText(opt.label)}</span>
    `;
    btn.addEventListener('click', () => handleSelectChoice(opt));
    listEl.appendChild(btn);
  });

  wrap.hidden = false;
}

function hideStageChoices() {
  const wrap = $('stage-choices');
  if (wrap) wrap.hidden = true;
}

function handleSelectChoice(option) {
  if (!uiState.activeScene) return;
  ensureAudioUnlocked();
  hideStageChoices();
  uiState.choiceResolved = true;

  let res = null;
  if (uiState.state) {
    try {
      res = resolveSceneChoice(uiState.state, uiState.activeScene, option.id);
      safeSave(uiState.state);
    } catch {
      res = null;
    }
  }

  const deltas = res?.deltas || {
    affection: option.affectionDelta || 0,
    heartbeat: option.heartbeatDelta || 0,
    stress: option.stressDelta || 0,
    ...(option.statDelta || {}),
  };

  showStageDeltaToast(deltas);

  if ((deltas.affection || 0) > 0 || (deltas.heartbeat || 0) > 0) {
    playSfx('heart_chime');
  } else if ((deltas.affection || 0) < 0) {
    playSfx('stat_down');
  } else {
    playSfx('click');
  }

  const replyLines = res?.replyLines || option.replyLines || [];
  if (replyLines.length > 0) {
    uiState.activeLines = replyLines.slice();
    uiState.lineIndex = 0;
    renderCurrentBeat();
  } else {
    startNextSceneInQueue();
  }
}

function showStageDeltaToast(deltas) {
  const toast = $('stage-delta-toast');
  if (!toast || !deltas) return;

  const flat = {};
  const coreKeys = ['affection', 'heartbeat', 'stress'];
  coreKeys.forEach((k) => {
    const val = typeof deltas[k] === 'number' ? deltas[k] : typeof deltas[`${k}Delta`] === 'number' ? deltas[`${k}Delta`] : 0;
    if (val) flat[k] = val;
  });
  if (deltas.statDelta && typeof deltas.statDelta === 'object') {
    Object.entries(deltas.statDelta).forEach(([k, v]) => {
      if (typeof v === 'number' && v !== 0) flat[k] = v;
    });
  }
  Object.entries(deltas).forEach(([k, v]) => {
    if (typeof v !== 'number' || v === 0) return;
    if (k.endsWith('Delta') || coreKeys.includes(k)) return;
    flat[k] = v;
  });

  const parts = [];
  Object.entries(flat).forEach(([k, v]) => {
    const label = ALL_STAT_LABELS[k] || k;
    const icon = k === 'affection' ? '♥ ' : k === 'heartbeat' ? '💓 ' : '';
    parts.push(`${icon}${label} ${v > 0 ? '+' : ''}${v}`);
  });

  if (parts.length === 0) return;
  toast.textContent = parts.join('  ·  ');
  toast.hidden = false;
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

function updateFastButton() {
  const btn = $('btn-stage-fast');
  if (!btn) return;
  btn.classList.toggle('active', uiState.fastForward);
  btn.setAttribute('aria-pressed', String(uiState.fastForward));
}

// ============================================================================
// SCREEN 5: GRADUATION ENDING SCREEN
// ============================================================================

function showEndingScreen(ending) {
  const endObj = ending || ENDINGS?.solo || {
    id: 'solo',
    title: '微风中的毕业礼',
    subtitle: '新的旅程即将启程',
    heroineId: null,
    cg: 'bg_title_tree',
    epilogue: '三年的校园时光如樱花般掠过，这段青春记忆将永远珍藏在心底。',
  };

  uiState.endingData = endObj;
  safeUnlockGallery(endObj.id);
  if (endObj.id && !endObj.id.startsWith('ending_')) safeUnlockGallery(`ending_${endObj.id}`);
  if (endObj.cg && CG_PATHS[endObj.cg]) safeUnlockGallery(endObj.cg);

  switchScreen('ending');

  const bgPath = resolveCgPath(endObj.cg) || resolveBgPath(endObj.cg || 'cg_confession_tree');
  if ($('ending-bg')) $('ending-bg').style.backgroundImage = `url('./${bgPath}')`;

  const isHaruka = endObj.id === 'haruka' || endObj.heroineId === 'haruka';
  if ($('ending-badge')) {
    $('ending-badge').textContent = isHaruka
      ? 'TRUE SECRET ENDING · 隐藏真结局'
      : endObj.heroineId
        ? 'GRADUATION CONFESSION · 毕业告白结局'
        : 'GRADUATION ENDING · 1999.03';
  }
  if ($('ending-title')) $('ending-title').textContent = formatText(endObj.title || '毕业结局');
  if ($('ending-subtitle')) $('ending-subtitle').textContent = formatText(endObj.subtitle || '');
  if ($('ending-epilogue')) $('ending-epilogue').textContent = formatText(endObj.epilogue || '');

  const heroineRow = $('ending-heroine-row');
  const charData = endObj.heroineId ? CHARACTERS?.[endObj.heroineId] : null;
  if (heroineRow && charData) {
    heroineRow.hidden = false;
    $('ending-heroine-avatar').src = `./${getSpritePath(endObj.heroineId, 'blush')}`;
    $('ending-heroine-avatar').alt = charData.name;
    $('ending-heroine-name').textContent = `${charData.name} · ${charData.title || ''}`;
    $('ending-heroine-tagline').textContent = charData.tagline || '';
  } else if (heroineRow) {
    heroineRow.hidden = true;
  }

  // Final 3-year stats summary
  const st = uiState.state || createNewGame({});
  if ($('ending-player-meta')) {
    $('ending-player-meta').textContent = `${st.playerName || '林 悠真'} · ${CLUB_LABELS[st.club] || '文学社'}`;
  }
  const grid = $('ending-stats-grid');
  if (grid) {
    const stats = st.stats || {};
    grid.innerHTML = STAT_META.map(
      (m) => `
      <div class="ending-stat-chip">
        <span>${m.label}</span>
        <strong>${Math.round(stats[m.key] ?? 0)}</strong>
      </div>
    `,
    ).join('');
  }
}

// ============================================================================
// MODALS: KENTA INTEL, DATE BOOKING, GALLERY, SAVE/IMPORT, BACKLOG, LIGHTBOX
// ============================================================================

const MODAL_IDS = ['kenta', 'date', 'gallery', 'save', 'backlog', 'lightbox'];

function openModal(modalId) {
  const backdrop = $('modal-backdrop');
  if (!backdrop) return;
  MODAL_IDS.forEach((id) => {
    const el = $(`modal-${id}`);
    if (el) el.hidden = id !== modalId;
  });
  backdrop.hidden = false;
  uiState.activeModal = modalId;
}

function closeModal() {
  const backdrop = $('modal-backdrop');
  if (backdrop) backdrop.hidden = true;
  MODAL_IDS.forEach((id) => {
    const el = $(`modal-${id}`);
    if (el) el.hidden = true;
  });
  uiState.activeModal = null;
}

function openKentaModal() {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('phone_ring');

  const data = safeCallKenta(uiState.state);
  const reports = Array.isArray(data.reports) ? data.reports : [];
  const metReports = reports.filter((r) => r.met);
  const unmetCount = reports.filter((r) => !r.met).length;

  // Intro line
  const introLine =
    Array.isArray(data.intro) && data.intro.length > 0
      ? formatText(data.intro[0].text)
      : KENTA_INTEL_LINES?.intro?.[0]?.text
        ? formatText(KENTA_INTEL_LINES.intro[0].text)
        : '喂喂，兄弟！刚拿到第一手女生情报，赶紧记下来！';
  if ($('kenta-intro-text')) $('kenta-intro-text').textContent = introLine;

  const list = $('kenta-reports-list');
  if (list) {
    list.innerHTML = '';
    if (metReports.length === 0) {
      list.innerHTML = `<div class="unmet-note">目前还没有结识的女生哦！多参加不同课程或社团活动去偶遇吧。</div>`;
    } else {
      metReports.forEach((r) => {
        const hasBomb = r.bombState === 'warning' || r.bombState === 'critical';
        const expr = hasBomb ? 'sad' : r.affection >= 65 ? 'happy' : 'normal';
        const affPct = Math.max(0, Math.min(100, Math.round(r.affection ?? 0)));
        const hbPct = Math.max(0, Math.min(100, Math.round(r.heartbeat ?? 0)));
        const favNames = (r.favLocations || CHARACTERS?.[r.id]?.favLocations || []).map(
          (locId) => getSpotById(locId)?.name || locId,
        );
        const moodText =
          r.moodText ||
          (typeof KENTA_INTEL_LINES?.moodLabel === 'function'
            ? KENTA_INTEL_LINES.moodLabel(affPct, hbPct)
            : '友好');

        const card = document.createElement('div');
        card.className = `intel-card ${hasBomb ? 'has-bomb' : ''}`;
        card.innerHTML = `
          <img class="intel-avatar" src="./${getSpritePath(r.id, expr)}" alt="${r.name}" />
          <div class="intel-info">
            <div class="intel-top">
              <span class="intel-name" style="color:${getCharColor(r.id)};">${r.name}</span>
              <span class="intel-mood-badge">${moodText}</span>
            </div>
            <div class="intel-meters">
              <div class="intel-meter">
                <div class="intel-meter-label"><span>♥ 好感度</span><span>${affPct}</span></div>
                <div class="intel-meter-track"><div class="intel-meter-fill affection" style="width:${affPct}%"></div></div>
              </div>
              <div class="intel-meter">
                <div class="intel-meter-label"><span>💓 心跳度</span><span>${hbPct}</span></div>
                <div class="intel-meter-track"><div class="intel-meter-fill heartbeat" style="width:${hbPct}%"></div></div>
              </div>
            </div>
            <div class="intel-bottom">
              <div class="intel-spots">
                <span>偏好：</span>
                ${favNames.map((n) => `<span class="spot-chip">${n}</span>`).join('')}
              </div>
              ${
                hasBomb
                  ? `<div class="intel-bomb-row">
                       <span class="intel-bomb-badge">💣 炸弹预警${r.bombWeeksLeft != null ? ` · 剩${r.bombWeeksLeft}周` : ''}</span>
                       <button type="button" class="btn-defuse-mini" data-defuse-id="${r.id}">立即约她拆弹 →</button>
                     </div>`
                  : ''
              }
            </div>
          </div>
        `;

        card.querySelector('[data-defuse-id]')?.addEventListener('click', () => {
          openDateModal(r.id);
        });
        list.appendChild(card);
      });
    }
  }

  const unmetNote = $('kenta-unmet-note');
  if (unmetNote) {
    if (unmetCount > 0) {
      unmetNote.hidden = false;
      unmetNote.textContent = `校园里还有 ${unmetCount} 位尚未结识的女生，尝试不同学科或社团活动吧！`;
    } else {
      unmetNote.hidden = true;
    }
  }

  // Mysterious Haruka Rumor
  const rumorText =
    data.harukaHint ||
    KENTA_INTEL_LINES?.harukaRumor ||
    '对了，听说教学楼走廊里常有个别着小考拉发夹的女生，总在不远处偷偷看你……奇怪，电话簿里却怎么也查不到她的名字。';
  if ($('kenta-rumor-text')) $('kenta-rumor-text').textContent = formatText(rumorText);

  if (metReports.some((r) => r.bombState === 'warning' || r.bombState === 'critical')) {
    playSfx('bomb_tick');
  }

  openModal('kenta');
}

function openDateModal(preselectHeroineId = null) {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('click');

  const data = safeCallKenta(uiState.state);
  const metHeroines = (data.reports || []).filter((r) => r.met);

  if (metHeroines.length === 0) {
    showToast('还没有结识可以约会的女生，先通过课程或社团认识朋友吧！');
    return;
  }

  uiState.dateModalHeroineId =
    preselectHeroineId && metHeroines.some((r) => r.id === preselectHeroineId)
      ? preselectHeroineId
      : metHeroines[0].id;
  uiState.dateModalSpotId = DATE_SPOTS?.[0]?.id || 'park';

  $('date-booking-picker').hidden = false;
  $('date-phone-reply').hidden = true;
  $('btn-date-cancel').hidden = false;
  $('btn-date-confirm').hidden = false;
  $('btn-date-done').hidden = true;

  renderDateModalSelections(metHeroines);
  openModal('date');
}

function renderDateModalSelections(metHeroines) {
  const hList = $('date-heroine-list');
  const sGrid = $('date-spot-grid');
  if (!hList || !sGrid) return;

  const selectedHeroine = metHeroines.find((h) => h.id === uiState.dateModalHeroineId) || metHeroines[0];
  const favSet = new Set(selectedHeroine?.favLocations || CHARACTERS?.[selectedHeroine?.id]?.favLocations || []);

  hList.innerHTML = '';
  metHeroines.forEach((h) => {
    const hasBomb = h.bombState === 'warning' || h.bombState === 'critical';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `date-heroine-btn ${h.id === uiState.dateModalHeroineId ? 'active' : ''}`;
    btn.innerHTML = `
      <img src="./${getSpritePath(h.id, hasBomb ? 'sad' : 'normal')}" alt="${h.name}" />
      <div class="date-heroine-meta">
        <strong>${h.name} ${hasBomb ? '💣' : ''}</strong>
        <small>${h.moodText || '好感 ' + Math.round(h.affection || 0)}</small>
      </div>
    `;
    btn.addEventListener('click', () => {
      playSfx('click');
      uiState.dateModalHeroineId = h.id;
      renderDateModalSelections(metHeroines);
    });
    hList.appendChild(btn);
  });

  sGrid.innerHTML = '';
  (DATE_SPOTS || []).forEach((spot) => {
    const isFav = favSet.has(spot.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `date-spot-card ${spot.id === uiState.dateModalSpotId ? 'active' : ''}`;
    card.innerHTML = `
      <div class="date-spot-thumb" style="background-image:url('./${resolveBgPath(spot.bg)}');">
        ${isFav ? '<span class="spot-fav-tag">★ 她很喜欢</span>' : ''}
      </div>
      <div class="date-spot-body">
        <strong>${spot.name}</strong>
        <p>${spot.desc || ''}</p>
      </div>
    `;
    card.addEventListener('click', () => {
      playSfx('click');
      uiState.dateModalSpotId = spot.id;
      renderDateModalSelections(metHeroines);
    });
    sGrid.appendChild(card);
  });
}

function handleConfirmDateCall() {
  if (!uiState.state || !uiState.dateModalHeroineId || !uiState.dateModalSpotId) return;
  ensureAudioUnlocked();
  playSfx('phone_ring');

  const hId = uiState.dateModalHeroineId;
  const locId = uiState.dateModalSpotId;
  const res = callHeroineForDate(uiState.state, hId, locId);

  const lines =
    Array.isArray(res?.lines) && res.lines.length > 0
      ? res.lines
      : res?.accepted
        ? PHONE_RESPONSES?.[hId]?.accept || [{ speaker: CHARACTERS?.[hId]?.name || hId, expr: 'happy', text: '好呀，那我们周末见！' }]
        : PHONE_RESPONSES?.[hId]?.decline || [{ speaker: CHARACTERS?.[hId]?.name || hId, expr: 'normal', text: '抱歉，这周我有点事……下次再约吧。' }];

  const firstExpr = lines[0]?.expr || (res?.accepted ? 'happy' : 'normal');
  const hName = CHARACTERS?.[hId]?.name || hId;
  const spotName = getSpotById(locId)?.name || locId;

  if (res?.accepted) {
    playSfx('heart_chime');
    uiState.bookedDate = res.scheduled || { heroineId: hId, locationId: locId, week: uiState.state.week || 0 };
    safeSave(uiState.state);
  } else {
    playSfx('stat_down');
  }

  $('date-booking-picker').hidden = true;
  $('date-phone-reply').hidden = false;
  $('btn-date-cancel').hidden = true;
  $('btn-date-confirm').hidden = true;
  $('btn-date-done').hidden = false;

  $('date-reply-avatar').src = `./${getSpritePath(hId, firstExpr)}`;
  $('date-reply-avatar').alt = hName;
  $('date-reply-speaker').textContent = hName;
  const badge = $('date-reply-badge');
  badge.textContent = res?.accepted ? `✓ 约会预约成功 · ${spotName}` : '△ 此次婉拒';
  badge.className = `reply-status-badge ${res?.accepted ? 'accepted' : 'declined'}`;

  $('date-reply-lines').innerHTML = lines
    .map((beat) => `<p>${formatText(beat.text || '')}</p>`)
    .join('');

  if (uiState.screen === 'hub') {
    renderHub();
  }
}

function openGalleryModal() {
  ensureAudioUnlocked();
  playSfx('click');

  const unlocked = getUnlockedGallerySet();
  const entries = GALLERY_META || [];
  const cgItems = entries.filter((e) => e.type === 'cg');
  const endingItems = entries.filter((e) => e.type === 'ending');

  const isEntryUnlocked = (id) =>
    unlocked.has(id) ||
    unlocked.has(id.replace(/^ending_/, '')) ||
    (!id.startsWith('ending_') && unlocked.has(`ending_${id}`));

  const unlockedCount = entries.filter((e) => isEntryUnlocked(e.id)).length;
  if ($('gallery-progress-sub')) {
    $('gallery-progress-sub').textContent = `已解锁 ${unlockedCount} / ${entries.length} 项珍贵回忆`;
  }

  const renderCard = (item) => {
    const isUnlocked = isEntryUnlocked(item.id);
    const isHarukaEnding = item.id === 'haruka' || item.id === 'ending_haruka';
    const isHarukaSecret = isHarukaEnding || item.id === 'cg_haruka_hallway';
    const imgPath = resolveCgPath(item.image) || resolveBgPath(item.image);

    const card = document.createElement('div');
    card.className = `gallery-card ${isUnlocked ? 'unlocked' : 'locked'}`;

    const lockedTitle = isHarukaEnding
      ? '？？？ · 传说中的秘密'
      : item.id === 'cg_haruka_hallway'
        ? '？？？ · 走廊里的考拉挂件'
        : '未解锁回忆';
    const lockedHint = isHarukaEnding
      ? '在三年中留意走廊与错拨电话里的神秘身影……'
      : item.type === 'cg'
        ? '推进校园生活以触发专属事件插画'
        : '在毕业日的传说之樱下达成对应结局解锁';

    card.innerHTML = `
      <div class="gallery-thumb" ${isUnlocked ? `style="background-image:url('./${imgPath}');"` : ''}>
        ${
          !isUnlocked
            ? `<div class="gallery-lock-overlay">
                 <span>${isHarukaSecret ? '🐨' : '🔒'}</span>
                 <span>${isHarukaEnding ? '？？？' : 'LOCKED'}</span>
               </div>`
            : ''
        }
      </div>
      <div class="gallery-card-body">
        <strong>${isUnlocked ? item.title : lockedTitle}</strong>
        <p>${isUnlocked ? item.desc : lockedHint}</p>
      </div>
    `;

    if (isUnlocked) {
      card.addEventListener('click', () => {
        playSfx('shutter');
        openLightbox(imgPath, item.title, item.desc);
      });
    }
    return card;
  };

  const cgGrid = $('gallery-cg-grid');
  if (cgGrid) {
    cgGrid.innerHTML = '';
    cgItems.forEach((item) => cgGrid.appendChild(renderCard(item)));
  }

  const endGrid = $('gallery-ending-grid');
  if (endGrid) {
    endGrid.innerHTML = '';
    endingItems.forEach((item) => endGrid.appendChild(renderCard(item)));
  }

  openModal('gallery');
}

function openLightbox(imgPath, title, desc) {
  $('lightbox-img').src = `./${imgPath}`;
  $('lightbox-img').alt = title || '';
  $('lightbox-title').textContent = title || '';
  $('lightbox-desc').textContent = desc || '';
  openModal('lightbox');
}

function openSaveModal(defaultTab = 'export') {
  ensureAudioUnlocked();
  playSfx('click');

  const feedback = $('save-feedback');
  if (feedback) {
    feedback.textContent = '';
    feedback.classList.remove('error');
  }

  const hasGame = Boolean(uiState.state);
  const tab = defaultTab === 'export' && !hasGame ? 'import' : defaultTab;
  setSaveModalTab(tab);

  if (hasGame) {
    try {
      $('textarea-export-code').value = exportSaveCode(uiState.state);
    } catch {
      $('textarea-export-code').value = '';
    }
  } else {
    $('textarea-export-code').value = '（当前尚未开始游戏，请先开始或导入存档码）';
  }
  $('textarea-import-code').value = '';

  openModal('save');
}

function setSaveModalTab(tab) {
  const isExport = tab === 'export';
  $('tab-save-export').classList.toggle('active', isExport);
  $('tab-save-export').setAttribute('aria-selected', String(isExport));
  $('tab-save-import').classList.toggle('active', !isExport);
  $('tab-save-import').setAttribute('aria-selected', String(!isExport));
  $('panel-save-export').hidden = !isExport;
  $('panel-save-import').hidden = isExport;
}

function openBacklogModal() {
  ensureAudioUnlocked();
  playSfx('page');

  const list = $('backlog-list');
  if (list) {
    list.innerHTML = '';
    if (uiState.backlog.length === 0) {
      list.innerHTML = `<div class="unmet-note">当前还没有对话记录。</div>`;
    } else {
      uiState.backlog.forEach((entry) => {
        const div = document.createElement('div');
        div.className = 'backlog-entry';
        div.style.borderLeftColor = entry.color || '#e86f8c';
        div.innerHTML = `
          <div class="backlog-speaker" style="color:${entry.color || '#25293e'};">${entry.speaker}</div>
          <p class="backlog-text">${entry.text}</p>
        `;
        list.appendChild(div);
      });
      requestAnimationFrame(() => {
        list.scrollTop = list.scrollHeight;
      });
    }
  }
  openModal('backlog');
}

// ============================================================================
// EVENT BINDINGS & KEYBOARD SHORTCUTS
// ============================================================================

function bindGlobalEvents() {
  // First user gesture unlocks Web Audio
  const unlockOnce = () => ensureAudioUnlocked();
  window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
  window.addEventListener('keydown', unlockOnce, { once: true, passive: true });

  // Title buttons
  $('btn-new-game')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    switchScreen('setup');
  });

  $('btn-continue')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    const saved = safeLoad();
    if (!saved) return;
    playSfx('sakura_chime');
    uiState.state = saved;
    uiState.bookedDate = saved.scheduledDate || saved.pendingDate || null;
    uiState.lastOutcome = {
      outcome: 'success',
      logText: '欢迎回到星樱学园，继续书写你的三年记忆！',
      deltas: {},
    };
    switchScreen('hub');
  });

  $('btn-title-import')?.addEventListener('click', () => openSaveModal('import'));
  $('btn-title-gallery')?.addEventListener('click', () => openGalleryModal());
  $('btn-title-mute')?.addEventListener('click', handleToggleMute);

  // Setup handlers
  initSetupHandlers();

  // Hub topbar & Sunday dock
  $('btn-hub-mute')?.addEventListener('click', handleToggleMute);
  $('btn-hub-save')?.addEventListener('click', () => openSaveModal('export'));
  $('btn-hub-gallery')?.addEventListener('click', () => openGalleryModal());
  $('btn-hub-title')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    safeSave(uiState.state);
    switchScreen('title');
  });
  $('btn-hub-backdrop')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    uiState.hubBackdropMode = uiState.hubBackdropMode === 'bedroom' ? 'campus' : 'bedroom';
    renderHub();
  });
  $('hud-bomb-alert')?.addEventListener('click', () => openKentaModal());

  $('btn-call-kenta')?.addEventListener('click', () => openKentaModal());
  $('btn-book-date')?.addEventListener('click', () => {
    const scheduled = getScheduledDate(uiState.state);
    if (scheduled && scheduled.heroineId) {
      handleStartBookedDate();
    } else {
      openDateModal();
    }
  });
  $('btn-skip-sunday')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('page');
    uiState.hubBackdropMode = 'bedroom';
    uiState.lastOutcome = {
      outcome: 'success',
      logText: '在卧室里静静整理好笔记与日历，准备好迎接新的一周日程了！',
      deltas: {},
    };
    renderHub();
    showToast('🌙 周日安静地度过了，请选择下周行动指令！');
  });

  // VN Stage controls
  $('stage-dialogue-box')?.addEventListener('click', advanceStage);
  $('screen-stage')?.addEventListener('click', (e) => {
    if (e.target.closest('.stage-topbar, .stage-choices, .dialogue-box')) return;
    advanceStage();
  });
  $('btn-stage-backlog')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openBacklogModal();
  });
  $('btn-stage-fast')?.addEventListener('click', (e) => {
    e.stopPropagation();
    ensureAudioUnlocked();
    playSfx('click');
    uiState.fastForward = !uiState.fastForward;
    updateFastButton();
    if (uiState.fastForward && !uiState.isTyping) {
      advanceStage();
    }
  });
  $('btn-stage-mute')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleToggleMute();
  });

  // Ending controls
  $('btn-ending-replay')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('sakura_chime');
    const endObj = uiState.endingData;
    if (endObj?.scene) {
      playSceneQueue([endObj.scene], () => showEndingScreen(endObj));
    }
  });
  $('btn-ending-gallery')?.addEventListener('click', () => openGalleryModal());
  $('btn-ending-title')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    switchScreen('title');
  });

  // Modal close & controls
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSfx('click');
      closeModal();
    });
  });
  $('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === $('modal-backdrop')) {
      playSfx('click');
      closeModal();
    }
  });

  $('btn-date-confirm')?.addEventListener('click', handleConfirmDateCall);

  // Save/Import modal buttons
  $('tab-save-export')?.addEventListener('click', () => {
    playSfx('click');
    setSaveModalTab('export');
  });
  $('tab-save-import')?.addEventListener('click', () => {
    playSfx('click');
    setSaveModalTab('import');
  });
  $('btn-copy-code')?.addEventListener('click', async () => {
    const code = $('textarea-export-code')?.value || '';
    const feedback = $('save-feedback');
    if (!uiState.state || !code) return;
    try {
      await navigator.clipboard.writeText(code);
      playSfx('stat_up');
      feedback.classList.remove('error');
      feedback.textContent = '✓ 存档码已复制到剪贴板！';
    } catch {
      $('textarea-export-code')?.select();
      feedback.classList.remove('error');
      feedback.textContent = '已选中存档码，请按 Ctrl/Cmd + C 复制。';
    }
  });
  $('btn-local-save')?.addEventListener('click', () => {
    const feedback = $('save-feedback');
    if (!uiState.state) return;
    safeSave(uiState.state);
    playSfx('stat_up');
    feedback.classList.remove('error');
    feedback.textContent = '✓ 已成功写入本机自动存档！';
  });
  $('btn-apply-import')?.addEventListener('click', () => {
    const raw = $('textarea-import-code')?.value?.trim() || '';
    const feedback = $('save-feedback');
    if (!raw) {
      feedback.classList.add('error');
      feedback.textContent = '请先粘贴存档码。';
      return;
    }
    try {
      const imported = importSaveCode(raw);
      if (!imported || typeof imported !== 'object') {
        throw new Error('存档格式无效');
      }
      uiState.state = imported;
      uiState.bookedDate = imported.scheduledDate || imported.pendingDate || null;
      safeSave(imported);
      playSfx('sakura_chime');
      closeModal();
      switchScreen('hub');
      showToast('✨ 存档码导入成功，欢迎回到星樱学园！', 'sakura');
    } catch (err) {
      playSfx('stat_down');
      feedback.classList.add('error');
      feedback.textContent = `导入失败：${err?.message || '存档码格式有误'}`;
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;

    if (e.key === 'Escape' && uiState.activeModal) {
      closeModal();
      return;
    }

    if (uiState.screen === 'stage' && !uiState.activeModal) {
      if (!$('stage-choices')?.hidden) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx <= 2) {
          const btns = $('stage-choice-list')?.querySelectorAll('.choice-btn');
          btns?.[idx]?.click();
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advanceStage();
      }
    }
  });
}

// ============================================================================
// QA AUTOMATION HOOK (`window.__tokimeki`)
// ============================================================================

function ensureStateForQA() {
  if (!uiState.state) {
    uiState.state = createNewGame({ playerName: '林 悠真', bloodType: 'O', club: 'literature' });
  }
  return uiState.state;
}

function resolveSceneByKey(sceneOrId) {
  if (sceneOrId && typeof sceneOrId === 'object') return sceneOrId;
  if (typeof sceneOrId !== 'string') return OPENING_SCENE;
  if (sceneOrId === 'opening') return OPENING_SCENE;
  if (sceneOrId.startsWith('haruka_')) {
    const idx = Number(sceneOrId.split('_')[1]) || 0;
    return HARUKA_ACTS?.[idx] || HARUKA_ACTS?.[0];
  }
  if (MEET_SCENES?.[sceneOrId]) return MEET_SCENES[sceneOrId];
  if (sceneOrId.includes(':')) {
    const [hId, locId] = sceneOrId.split(':');
    if (DATE_SCENES?.[hId]?.[locId]) return DATE_SCENES[hId][locId];
  }
  return OPENING_SCENE;
}

function installQAHook() {
  const api = {
    getState: () => uiState.state,
    setState: (nextState) => {
      uiState.state = nextState;
      uiState.bookedDate = nextState?.scheduledDate || nextState?.pendingDate || null;
      if (nextState) safeSave(nextState);
      if (uiState.screen === 'hub') renderHub();
      else if (uiState.screen === 'title') renderTitleScreen();
      return uiState.state;
    },
    openScreen: (screenId) => {
      if (screenId === 'hub' || screenId === 'ending') ensureStateForQA();
      if (screenId === 'ending' && !uiState.endingData) {
        showEndingScreen(ENDINGS?.haruka || ENDINGS?.shion || ENDINGS?.solo);
        return;
      }
      switchScreen(screenId);
    },
    openModal: (modalId) => {
      if (!modalId) {
        closeModal();
        return;
      }
      if (modalId === 'kenta') {
        ensureStateForQA();
        openKentaModal();
      } else if (modalId === 'date') {
        ensureStateForQA();
        openDateModal();
      } else if (modalId === 'gallery') {
        openGalleryModal();
      } else if (modalId === 'save') {
        openSaveModal('export');
      } else if (modalId === 'import') {
        openSaveModal('import');
      } else if (modalId === 'backlog') {
        openBacklogModal();
      }
    },
    playScene: (scene, onComplete) => {
      ensureStateForQA();
      playSceneQueue([scene], onComplete || (() => switchScreen('hub')));
    },
    jumpToScene: (sceneOrId, onComplete) => {
      ensureStateForQA();
      const sc = resolveSceneByKey(sceneOrId);
      if (sc) playSceneQueue([sc], onComplete || (() => switchScreen('hub')));
    },
    triggerDemoDate: (heroineId = 'shion', locationId = 'park') => {
      ensureStateForQA();
      const sc = DATE_SCENES?.[heroineId]?.[locationId] || DATE_SCENES?.shion?.park;
      if (sc) playSceneQueue([sc], () => switchScreen('hub'));
    },
    triggerHarukaCG: () => {
      ensureStateForQA();
      safeUnlockGallery('cg_haruka_hallway');
      const sc = HARUKA_ACTS?.[0];
      if (sc) playSceneQueue([sc], () => switchScreen('hub'));
    },
    triggerEnding: (endingId = 'haruka', opts = {}) => {
      ensureStateForQA();
      const endObj = ENDINGS?.[endingId] || ENDINGS?.haruka || ENDINGS?.solo;
      if (!endObj) return;
      if (opts?.playScene && endObj.scene) {
        playSceneQueue([endObj.scene], () => showEndingScreen(endObj));
      } else {
        showEndingScreen(endObj);
      }
    },
    reset: () => {
      uiState.state = null;
      uiState.bookedDate = null;
      uiState.dateReadyToday = null;
      uiState.lastOutcome = null;
      uiState.backlog = [];
      uiState.endingData = null;
      closeModal();
      switchScreen('title');
    },
  };

  window.__tokimeki = api;
}

// ============================================================================
// BOOTSTRAP
// ============================================================================

function init() {
  petalCanvas = new SakuraPetalCanvas($('sakura-canvas'));
  bindGlobalEvents();
  installQAHook();
  updateMuteButtons();
  switchScreen('title');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
