# 《星樱回忆 · 三年之约》Frozen ES-Module Contracts (`docs/CONTRACTS.md`)

All four modules MUST strictly conform to these exact exports, IDs, and data shapes so they integrate with zero mismatches. Pure browser ES modules (`<script type="module">`), **ZERO external CDN / network URLs**, **ZERO npm runtime dependencies**.

---

## 1. Canonical IDs & Asset Keys (from `assets/manifest.json`)

- **Heroine IDs** (`HEROINE_IDS`):
  - Visible heroines (`VISIBLE_HEROINES`): `['shion', 'hina', 'kanade', 'reina']`
  - Hidden heroine (`HIDDEN_HEROINE`): `'haruka'`
  - Intel buddy: `'kenta'`
- **Expressions**:
  - Heroines (`shion`, `hina`, `kanade`, `reina`, `haruka`): `'normal' | 'happy' | 'blush' | 'sad'`
  - Buddy (`kenta`): `'normal'` (fallback any other expression to `'normal'`)
  - Sprite path formula: `assets/characters/${charId}_${expr}.webp`
- **Background IDs** (`BG_PATHS`):
  - `'bg_title_tree'` → `assets/backgrounds/bg_title_tree.webp`
  - `'bg_campus_spring'` → `assets/backgrounds/bg_campus_spring.webp`
  - `'bg_classroom'` → `assets/backgrounds/bg_classroom.webp`
  - `'bg_bedroom'` → `assets/backgrounds/bg_bedroom.webp`
  - `'bg_campus_autumn'` → `assets/backgrounds/bg_campus_autumn.webp`
  - `'bg_campus_winter'` → `assets/backgrounds/bg_campus_winter.webp`
  - `'bg_park_date'` → `assets/backgrounds/bg_park_date.webp`
  - `'bg_seaside_sunset'` → `assets/backgrounds/bg_seaside_sunset.webp`
  - `'bg_amusement_park'` → `assets/backgrounds/bg_amusement_park.webp`
  - `'bg_shrine_winter'` → `assets/backgrounds/bg_shrine_winter.webp`
- **CG IDs** (`CG_PATHS`):
  - `'cg_haruka_hallway'` → `assets/cg/cg_haruka_hallway.webp`
  - `'cg_confession_tree'` → `assets/cg/cg_confession_tree.webp`
- **Stat Keys** (`STAT_KEYS`):
  - `'arts'` (文科), `'science'` (理科), `'culture'` (艺术), `'sports'` (运动), `'misc'` (杂学), `'charm'` (容姿), `'guts'` (根性), `'stress'` (压力 0–100), `'club'` (社团)
- **Weekly Action Keys** (`ACTION_KEYS`):
  - `'study_arts'`, `'study_science'`, `'practice_culture'`, `'train_sports'`, `'groom_charm'`, `'read_misc'`, `'club_activity'`, `'rest'`
- **Club Keys**:
  - `'literature'` (文学社), `'science'` (科学社), `'art'` (美术社), `'track'` (田径社)
- **Date Location Keys** (`DATE_LOCATIONS`):
  - `'park'` (`bg_park_date`, 湖畔植物公园)
  - `'seaside'` (`bg_seaside_sunset`, 星樱落日海滨)
  - `'amusement'` (`bg_amusement_park`, 海滨复古游乐园)
  - `'campus'` (`bg_classroom`, 学园图书馆/教室)
  - `'shrine'` (`bg_shrine_winter`, 山丘星樱神社)
- **Audio Track Keys**:
  - `'title'`, `'spring'`, `'summer'`, `'autumn'`, `'winter'`, `'date'`, `'confession'`
- **Audio SFX Keys**:
  - `'click'`, `'page'`, `'phone_ring'`, `'stat_up'`, `'stat_down'`, `'heart_chime'`, `'bomb_tick'`, `'bomb_boom'`, `'sakura_chime'`, `'shutter'`

---

## 2. Script Line & Scene Format (shared between `story_data.js`, `engine.js`, and `ui.js`)

```js
// A single dialogue beat:
// {
//   speaker: string,           // Display name, e.g. '白川 诗音', '雾岛 晴香', '早川 健太', '旁白', '{player}'
//   charId?: string | null,    // 'shion'|'hina'|'kanade'|'reina'|'haruka'|'kenta'|null
//   expr?: 'normal'|'happy'|'blush'|'sad',
//   bg?: string,               // Optional background key override (e.g. 'bg_park_date')
//   cg?: string | null,        // Optional fullscreen CG key (e.g. 'cg_haruka_hallway'); hides standing sprite while active
//   sfx?: string,              // Optional SFX key to trigger on this beat
//   bgm?: string,              // Optional BGM key to switch to on this beat
//   text: string,              // Chinese dialogue text; may contain `{player}` placeholder replaced at runtime
// }

// A playable scene object returned by engine.js and rendered by ui.js:
// {
//   id: string,                // Unique scene identifier
//   title: string,             // Short Chinese scene header, e.g. '四月 · 樱花飘落的校门'
//   bg: string,                // Initial background key
//   bgm?: string,              // Initial BGM key
//   cg?: string | null,        // Optional initial CG key
//   cgUnlock?: string,         // Optional CG gallery ID to unlock when seen
//   lines: Array<DialogueBeat>,
//   choice?: {                 // Optional interactive 3-option branch at the end of `lines`
//     prompt: string,
//     options: Array<{
//       id: string,
//       label: string,
//       affectionDelta?: number,
//       heartbeatDelta?: number,
//       stressDelta?: number,
//       statDelta?: Record<string, number>,
//       replyLines: Array<DialogueBeat>,
//     }>
//   },
//   meta?: Record<string, any> // Extra metadata (e.g. endingId, bombDefused, harukaAct)
// }
```

---

## 3. Contract for `js/story_data.js` (Owner: MB03 Claude Code `claude-opus-5-6[1m]`)

Must export (named ESM exports, zero external imports):
1. `CHARACTERS`: Object keyed by `'shion' | 'hina' | 'kanade' | 'reina' | 'haruka' | 'kenta'`:
   - `{ id, name, reading, title, birthday, bloodType, club, hidden, themeColor, tagline, bio, favLocations: string[], dislikedLocations: string[], statWeights: Record<string, number>, confessionReq: { affection: number, heartbeat: number, stats: Record<string, number> } }`
2. `DATE_SPOTS`: Array of 5 objects `{ id, name, bg, seasonBonus: string[], desc }` matching `DATE_LOCATIONS`.
3. `OPENING_SCENE`: `Scene` (April 1996 entrance ceremony under cherry blossoms, introduces Shion & Kenta, hints at the Legendary Sakura Tree).
4. `MEET_SCENES`: `{ shion: Scene, hina: Scene, kanade: Scene, reina: Scene }` (first encounter scenes when unlocking each visible heroine).
5. `PHONE_RESPONSES`: `{ [heroineId]: { accept: DialogueBeat[], shyAccept: DialogueBeat[], decline: DialogueBeat[], busy: DialogueBeat[] } }` (for the 4 visible heroines).
6. `DATE_SCENES`: `{ [heroineId]: { [locationId]: Scene } }` — **ALL 4 visible heroines × ALL 5 date locations = 20 full scenes**, each with 3–5 opening beats + a 3-choice `choice` object (best / neutral / awkward) with distinct `affectionDelta`, `heartbeatDelta`, and `replyLines` using appropriate expressions (`happy`, `blush`, `sad`).
7. `SEASONAL_EVENTS`: Object of `Scene` generators or `Scene` objects for:
   - `exam_top`, `exam_mid`, `exam_low`
   - `sports_festival`, `summer_fireworks`, `cultural_festival`, `school_trip`, `christmas_party`, `new_year_shrine`, `valentine_choco`, `valentine_haruka_locker`
8. `BOMB_SCRIPTS`:
   - `{ warnByKenta: (heroineName: string, weeksLeft: number) => DialogueBeat[], defused: { [heroineId]: DialogueBeat[] }, exploded: { [heroineId]: Scene } }`
9. `HARUKA_ACTS`: Array of **8 sequential hidden encounter `Scene` objects** (index 0..7, corresponding to Act 1..8 across Years 1–3):
   - Act 1 (Year 1 Spring): Hallway bump (`cg: 'cg_haruka_hallway'`, `cgUnlock: 'cg_haruka_hallway'`, scattered notebooks & koala keychain!)
   - Act 2 (Year 1 Summer): Midnight "wrong number" phone call (`bg: 'bg_bedroom'`, `sfx: 'phone_ring'`, "啊……对、对不起打错了！")
   - Act 3 (Year 1 Autumn): Quiet library / classroom glance (`bg: 'bg_classroom'`)
   - Act 4 (Year 1/2 Cultural Festival): Passing by her stall with the koala badge (`bg: 'bg_campus_autumn'`)
   - Act 5 (Year 2 Summer/Seaside): Brief sunset boardwalk encounter (`bg: 'bg_seaside_sunset'`)
   - Act 6 (Year 2 New Year): Shrine glance in winter lanterns (`bg: 'bg_shrine_winter'`)
   - Act 7 (Year 2/3 Valentine): Mysterious handmade chocolate with a little koala sticker in the shoe locker (`bg: 'bg_campus_winter'`)
   - Act 8 (Year 3 Pre-Graduation): Rainy/winter gate farewell hint ("毕业那天……无论如何，能去看看樱花树吗？")
10. `KENTA_INTEL_LINES`: `{ intro: DialogueBeat[], noBombs: string, bombAlert: (name: string, urgency: string) => string, moodLabel: (affection: number, heartbeat: number) => string, harukaRumor: string }`
11. `ENDINGS`: Object keyed by `'shion' | 'hina' | 'kanade' | 'reina' | 'haruka' | 'solo'`:
    - Each value: `{ id, title, subtitle, heroineId: string | null, cg: string, scene: Scene, epilogue: string }`
    - `haruka` ending MUST be the deeply emotional, unforgettable 3-year secret-crush Legendary Sakura Tree confession (homage to Miharu Tatebayashi)!
12. `GALLERY_META`: Array of unlockable CG/Ending entries `{ id, type: 'cg'|'ending', title, image, desc }`.

---

## 4. Contract for `js/engine.js` (Owner: MB03 Cursor Agent `muse-wonder-1.0-max`)

Must be pure ESM importing ONLY from `./story_data.js` (zero DOM dependency except guarded `typeof localStorage !== 'undefined'`). Must export:
1. `TOTAL_WEEKS = 156` (Year 1–3, Apr W1 → Mar W4; 12 months × 4 weeks = 48 weeks/year? Wait: let's define **exact 52 weeks/year × 3 = 156 weeks** OR **12 months × 4 weeks × 3 years = 144 weeks** — let's lock **exact 144 weeks (3 years × 12 months × 4 weeks)** OR **156 weeks**: let's lock **`TOTAL_WEEKS = 144`** (3 years × 12 months × 4 weeks, April Year 1 W1 → March Year 3 W4, week index `0..143`, graduation at `week === 144`)! Every month has cleanly 4 weeks (`W1..W4`), zero awkward 4.33-week calendar math, while preserving the full hardcore 3-year April→March cycle! Let's export `WEEKS_PER_MONTH = 4`, `TOTAL_WEEKS = 144`.)
2. `createNewGame({ playerName = '林 悠真', bloodType = 'O', club = 'literature', seed = Date.now() })` → returns serializable `state` object.
3. `getCalendarInfo(week)` → `{ year: 1|2|3, calendarYear: 1996|1997|1998|1999, month: 1..12, weekOfMonth: 1..4, season: 'spring'|'summer'|'autumn'|'winter', seasonBg: string, bgm: string, label: string, progressPct: number }`.
4. `getAvailableActions(state)` → array of weekly actions `{ id, label, icon, desc, primaryStat, stressDelta }`.
5. `executeWeeklyAction(state, actionId)` → mutates or returns `{ state, outcome: 'great'|'success'|'fail'|'sick', deltas: Record<string, number>, logText: string, triggeredScenes: Scene[], scheduledDateToday: { heroineId, locationId } | null, isGraduation: boolean }`.
6. `callKenta(state)` → returns `{ intro: DialogueBeat[], reports: Array<{ id, name, met, affection, heartbeat, moodText, favLocations, bombState: 'none'|'warning'|'critical', bombWeeksLeft: number|null }>, harukaHint: string | null }`.
7. `callHeroineForDate(state, heroineId, locationId)` → `{ accepted: boolean, lines: DialogueBeat[], scheduled: { heroineId, locationId, week: number } | null }`.
8. `startScheduledDate(state)` → returns `{ scene: Scene, heroineId, locationId, bombDefused: boolean }` (and clears scheduled date).
9. `resolveSceneChoice(state, scene, optionId)` → applies `affectionDelta`, `heartbeatDelta`, `stressDelta`, `statDelta`, updates bomb/gallery unlocks, returns `{ replyLines: DialogueBeat[], deltas }`.
10. `resolveGraduation(state)` → computes final ending (`shion` | `hina` | `kanade` | `reina` | `haruka` | `solo`) using faithful Tokimeki rules (visible heroine meeting confession thresholds with highest score wins; if no visible heroine triggers AND `state.haruka.actIndex >= 5`, **Haruka's hidden secret-crush ending triggers**; also supports explicit `haruka` true-route if `state.haruka.actIndex >= 7` and player chose to wait for her in Act 8!), unlocks gallery entry, returns `ending` object.
11. `getGalleryStatus()` / `unlockGalleryItem(id)` / `saveGame(state)` / `loadGame()` / `exportSaveCode(state)` / `importSaveCode(code)` — clean JSON + UTF-8-safe base64 save code.
12. **Unit test file `tests/engine.test.mjs`**: runnable via `node tests/engine.test.mjs`, verifying all core mechanics across full 144-week simulations (Shion ending, Hina ending, Haruka hidden ending, Bomb warning → explosion & defusal, Exam ranking, Save/Export/Import round-trip).

---

## 5. Contract for `js/audio.js` (Owner: Mac mini Codex `gpt-6.3-astra` xhigh)

Must be pure browser ESM with zero external files. Must export:
- `export class SoundEngine` (and singleton `export const audio = new SoundEngine()`):
  - `unlock()` — resumes/initializes `AudioContext` on first user gesture (safe no-op if unavailable)
  - `playBGM(trackId)` — smooth crossfade between `'title' | 'spring' | 'summer' | 'autumn' | 'winter' | 'date' | 'confession'` (idempotent if already playing same track)
  - `stopBGM()`
  - `playSFX(sfxId)` — `'click' | 'page' | 'phone_ring' | 'stat_up' | 'stat_down' | 'heart_chime' | 'bomb_tick' | 'bomb_boom' | 'sakura_chime' | 'shutter'`
  - `setMuted(muted: boolean)` / `isMuted(): boolean` / `toggleMute(): boolean`
  - `setVolume(vol: number)` (0..1)

---

## 6. Contract for `index.html`, `style.css`, `js/ui.js` (Owner: Local Gemini Neon `self` subagent)

- Pure static HTML/CSS/ESM importing `./js/engine.js`, `./js/story_data.js`, `./js/audio.js`.
- Uses relative asset paths from `assets/manifest.json` (`assets/characters/*.webp`, `assets/backgrounds/*.webp`, `assets/cg/*.webp`).
- Screens:
  1. **Title Screen**: Full-bleed `bg_title_tree.webp` + HTML5 Canvas animated drifting sakura petals, classic 90s romance title logo「星樱回忆 · 三年之约」, buttons: `开始新的三年`, `继续回忆` (if save exists), `导入存档码`, `回想画廊`.
  2. **New Game Setup**: Name input (default `林 悠真`), Blood Type (`A/B/O/AB`), Club selector (`文学社/科学社/美术社/田径社`), clean retro anime card styling.
  3. **Weekly Hub**: Background `bg_bedroom.webp` (or seasonal campus toggle), top bar (Year/Month/Week, season badge, BGM toggle, Save/Export button, Gallery), 9-stat compact bars + Stress gauge, active Bomb warning pill if any, left/center Weekly Action cards (8 commands), Sunday Action bar (`致电早川健太`, `预约假日约会`, `直接进入下一周`, or glowing `前往约会！` button when a date is booked).
  4. **Visual Novel Stage**: Fullscreen 16:9-framed backdrop with smooth crossfade, transparent WebP character sprite anchored at bottom center with gentle breathing/entrance/expression transition (hidden when a fullscreen `cg` is active), translucent 90s cream-and-sakura dialogue box with speaker nameplate, typewriter reveal (click/Space to finish or advance), 3-option romantic choice stack, and Backlog toggle.
  5. **Kenta Intel & Date Booking Modals**: Clean mobile-safe overlays showing each met heroine's mini portrait, mood label, heart meters, favorite spots, and red pulsing 💣 bomb badge when active (Haruka stays mysteriously absent from phone book — only Kenta's rumor hints at "那个总在走廊里出现的考拉发夹女生……").
  6. **Gallery & Ending Screen**: Shows unlocked CGs (`cg_haruka_hallway`, `cg_confession_tree`) and all 6 endings (locked ones display silhouette/hint).
- **Responsive**: Zero horizontal overflow or clipped buttons at BOTH `1280×800` desktop AND `500×844` mobile portrait.
- **Test Hook**: Expose `window.__tokimeki = { getState, jumpToScene, triggerDemoDate, triggerHarukaCG, triggerEnding, reset }` for automated Chrome QA verification.
