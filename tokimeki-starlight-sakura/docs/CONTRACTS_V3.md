# 《星樱回忆 · 三年之约》V3 完全超越版架构契约 (`docs/CONTRACTS_V3.md`)

Pure browser ES modules (`<script type="module">`), **ZERO external CDN / network URLs**, **ZERO npm runtime dependencies**. 100% backwards-compatible with V1/V2 save codes and all 391 V2 engine tests.

---

## 1. Canonical 52-CG Asset Registry (`assets/cg/*.webp`, 16:9 90s Watercolor)

### Existing 10 CGs (keep untouched):
- `cg_haruka_hallway`, `cg_confession_tree`
- `cg_shion_confession`, `cg_haruka_confession`
- `cg_hina_bento`, `cg_kanade_library`, `cg_reina_sunset`, `cg_akira_lab`, `cg_yukari_tea`, `cg_natsuki_pool`

### New 42 CGs (total **52 CGs**, every ID maps to `assets/cg/${id}.webp`):
1. **Remaining 6 Individual Confession CGs (6)**:
   - `cg_hina_confession`, `cg_kanade_confession`, `cg_reina_confession`, `cg_akira_confession`, `cg_yukari_confession`, `cg_natsuki_confession`
2. **Summer Seaside / Fireworks Yukata CGs (8)**:
   - `cg_shion_summer`, `cg_hina_summer`, `cg_kanade_summer`, `cg_reina_summer`, `cg_akira_summer`, `cg_yukari_summer`, `cg_natsuki_summer`, `cg_haruka_summer`
3. **Winter Christmas / Snow Shrine CGs (8)**:
   - `cg_shion_winter`, `cg_hina_winter`, `cg_kanade_winter`, `cg_reina_winter`, `cg_akira_winter`, `cg_yukari_winter`, `cg_natsuki_winter`, `cg_haruka_winter`
4. **Heartbeat Intimate Date / Campus CGs (8)**:
   - `cg_shion_date`, `cg_hina_date`, `cg_kanade_date`, `cg_reina_date`, `cg_akira_date`, `cg_yukari_date`, `cg_natsuki_date`, `cg_haruka_date`
5. **2027 · 30 Years Later Modern Epilogue CGs (9)**:
   - `cg_epilogue_shion`, `cg_epilogue_hina`, `cg_epilogue_kanade`, `cg_epilogue_reina`, `cg_epilogue_akira`, `cg_epilogue_yukari`, `cg_epilogue_natsuki`, `cg_epilogue_haruka`, `cg_epilogue_reunion`
6. **Campus Public Milestone CGs (3)**:
   - `cg_school_trip_kyoto`, `cg_cultural_festival_stage`, `cg_club_nationals`

---

## 2. 22-Track Independent BGM & 24-SFX Audio Engine (`js/audio.js`)

Owner: **Mac mini Codex `gpt-6.3-astra` (`xhigh`)** (alongside `js/minigames.js`).
Keep 100% of existing voice playback APIs (`loadVoiceMap`, `playVoice`, `stopVoice`, `replayLastVoice`, `hasLastVoice`, `setVoiceEnabled`, `isVoiceEnabled`, `toggleVoice`, auto-ducking) intact!

### Canonical 22 BGM Track IDs:
- **Seasonal & Core (9, upgraded warm synthesis with Rhodes/guitar/strings/music-box/jazz-drums)**:
  `'title'`, `'spring'`, `'summer'`, `'autumn'`, `'winter'`, `'date'`, `'confession'`, `'battle'`, `'festival'`
- **8 Individual Heroine Themes (8)**:
  `'theme_shion'`, `'theme_hina'`, `'theme_kanade'`, `'theme_reina'`, `'theme_akira'`, `'theme_yukari'`, `'theme_natsuki'`, `'theme_haruka'`
- **5 Emotion & 2027 Era Tracks (5)**:
  `'theme_kenta'`, `'night_phone'`, `'epilogue_2027'`, `'reunion_warm'`, `'ending_credits'`

### Exported Jukebox Catalog (`BGM_CATALOG` on `audio` and named export):
`export const BGM_CATALOG = [{ id, title, subtitle, category: 'core'|'heroine'|'era', bpm, characterId? }, ...]` (22 items).

### Canonical 24 SFX IDs:
- Existing 14: `'click'`, `'page'`, `'phone_ring'`, `'stat_up'`, `'stat_down'`, `'heart_chime'`, `'bomb_tick'`, `'bomb_boom'`, `'sakura_chime'`, `'shutter'`, `'hit'`, `'special'`, `'victory'`, `'whistle'`
- New 10: `'pillow_whoosh'`, `'pillow_bonk'`, `'teacher_alert'`, `'laser'`, `'bell_pickup'`, `'note_perfect'`, `'note_miss'`, `'splash'`, `'poi_tear'`, `'koi_catch'`

---

## 3. 6 Playable 16-Bit Retro Mini-Games (`js/minigames.js`)

Owner: **Mac mini Codex `gpt-6.3-astra` (`xhigh`)**.
Pure Canvas/DOM ES module, zero external libs, responsive on both `1280×800` & `500×844`, touch + keyboard accessible, includes a clean finish flow (and optional `autoTest` instant-complete hook for QA).

1. `launchDelinquentBattle({ container, playerName, stats, heroine, spriteUrl, audio, onComplete })` → `{ won, hpRemaining, turns }` (existing)
2. `launchSportsDash({ container, playerName, stats, year, audio, onComplete })` → `{ rank: 1|2|3, score, finishTime }` (existing)
3. `launchPillowFight({ container, playerName, stats, year, audio, onComplete })` → `{ rank: 1|2|3, score, hits, caughtCount }`
   - Kyoto Inn 16-bit tatami pillow fight! Throw pillows (`扔枕头` / Space), duck (`躲闪` / Down), and **HOLD `装睡！` (S / hold button)** when the strict teacher's flashlight sweeps the shoji door!
4. `launchStarlightShooter({ container, playerName, stats, heroine, spriteUrl, audio, onComplete })` → `{ rank: 1|2|3, score, bellsCollected }`
   - Homage to Tokimeki's iconic TwinBee! 16-bit pastel vertical shmup: steer Starlight Sakura plane (drag/touch/arrows/WASD), auto-fire star beams, shoot cloud-bells for power-ups & chimes, defeat mini-boss!
5. `launchCulturalRhythm({ container, playerName, stats, heroine, spriteUrl, year, audio, onComplete })` → `{ rank: 1|2|3, score, maxCombo, accuracy }`
   - Cultural Festival 4-lane rhythm stage (`D/F/J/K` + 4 large pastel touch pads) with falling sakura/star notes, combo counter, cheering heroine!
6. `launchGoldfishScoop({ container, playerName, stats, heroine, spriteUrl, audio, onComplete })` → `{ rank: 1|2|3, score, fishCaught, goldenKoi }`
   - Summer Festival goldfish scooping (`捞金鱼`): guide paper poi (touch/mouse/arrows) & tap to scoop darting goldfish & shimmering golden koi without tearing the wet paper durability bar!

Also export:
`export const MINIGAME_CATALOG = [{ id, name, icon, subtitle, desc, triggerHint }, ...]` (6 items, IDs: `'delinquent_battle'`, `'sports_dash'`, `'pillow_fight'`, `'starlight_shooter'`, `'cultural_rhythm'`, `'goldfish_scoop'`).

---

## 4. V3 Narrative Module (`js/data/v3_content.js` + re-exported by `js/story_data.js`)

Owner: **MB03 Claude Code `claude-opus-5-6[1m]`**.
Must use the exact `say / narr / me / withCG` helpers from `./cast_core.js` so every character beat carries `{ speaker, charId, expr, text, cg?, bgm?, outfit? }` and works seamlessly with Edge Neural TTS!

Exports from `js/data/v3_content.js` (and re-exported by `js/story_data.js`):
1. `CONFESSION_CG_MAP`: `{ shion: 'cg_shion_confession', hina: 'cg_hina_confession', kanade: 'cg_kanade_confession', reina: 'cg_reina_confession', akira: 'cg_akira_confession', yukari: 'cg_yukari_confession', natsuki: 'cg_natsuki_confession', haruka: 'cg_haruka_confession' }`
2. `V3_CG_EVENTS`:
   - For all 8 heroines (`shion, hina, kanade, reina, akira, yukari, natsuki, haruka`):
     `{ [heroineId]: { summer: Scene, winter: Scene, date: Scene } }` (24 rich scenes, each setting `cg: 'cg_${id}_${kind}'`, `bgm: 'theme_${id}'`, 6–10 expressive dialogue beats + meaningful choice!)
   - Plus 3 milestone scenes under `V3_MILESTONE_CG_EVENTS`:
     `{ school_trip_kyoto: Scene, cultural_festival_stage: Scene, club_nationals: Scene }`
3. `NICKNAME_EVENTS`:
   - For all 8 heroines: `{ [heroineId]: { bg, bgm, intro: DialogueBeat[], options: [{ id, label, nickname, reply: DialogueBeat[] }] } }` (3 curated nickname options per heroine — e.g. 名字直呼 / 亲密小名 / 保持原样 — plus UI supports custom nickname input using `{nick}` placeholder!).
4. `MINIGAME_SCRIPTS_V3`:
   - `{ pillow_fight, starlight_shooter, cultural_rhythm, goldfish_scoop }` — each with `{ intro: (heroineId?) => Scene, rank1: (heroineId?) => Scene, rank2: (heroineId?) => Scene, rank3: (heroineId?) => Scene }`.
5. `GRADUATION_PATHS_1999`: Array of **12** 1999 graduation destinations `{ id, title, tier: 'S'|'A'|'B'|'C', icon, badge, reqDesc, match(state) -> boolean, summary, quote }`, ordered highest-priority first with a guaranteed fallback (`normal_college` / `ronin_retry`).
6. `MODERN_CAREERS_2027`: Array of **10** contemporary 2027 career paths `{ id, title, eraTag, icon, badge, match(state, grad1999) -> boolean, headline, summary }` (AI/Frontier Tech Founder, Quant & Cross-border Investor, Independent Creator & Podcaster, Spatial Architect & Brand Director, Tenured Professor & Lab PI, Sports Rehab & Documentary Producer, Global Visual Curator, Digital Nomad Indie Developer, Warm Local Entrepreneur, etc.) with a guaranteed fallback.
7. `EPILOGUES_2027`:
   - Object keyed by `'shion' | 'hina' | 'kanade' | 'reina' | 'akira' | 'yukari' | 'natsuki' | 'haruka' | 'solo'` (9 full 2027 30-year epilogue scenes!).
   - Each entry has `{ id, title, yearLabel: '2027 · 三十年后', cg: 'cg_epilogue_...', bgm: 'epilogue_2027', partner2027Role, lines: DialogueBeat[] }` (10–14 deeply moving, contemporary 2027 lines referencing 30 years of change + Kenta cameo!).
8. `buildTimeCapsuleLines(state, heroineId, grad1999, career2027)`:
   - Pure function returning `DialogueBeat[]` (5–7 personalized lines reading `state.club`, `state.history.bestExamRank`, `state.history.datesCompleted`, `state.history.mostVisitedSpot`, `state.history.bombsExploded`, `state.history.nicknames[heroineId]`) representing opening the **1999 星樱时间胶囊** in 2027!
9. `GALLERY_META_V3`: Full **61-item** gallery catalog (all 52 CGs + all 9 endings), each with `{ id, type: 'cg'|'ending', tab: 'milestone'|'heroine'|'epilogue'|'ending', heroineId?, title, desc, hint }` (replaces V2's 19-item `GALLERY_META` in `js/story_data.js` while keeping all 19 original IDs intact!).

---

## 5. V3 Engine Upgrades (`js/engine.js` + `tests/engine.test.mjs`)

Owner: **MB03 Cursor Agent `muse-wonder-1.0-max`**.
Preserve 100% of V1/V2 exports and ensure ALL 391 existing tests pass + add V3 tests (target 460+ assertions!).

New/upgraded capabilities:
1. **`CG_PATHS`**: Register all **52 CGs** (`assets/cg/${id}.webp`).
2. **`state.history` telemetry** (auto-initialized in `createNewGame` and migrated cleanly in `loadGame`/`importSaveCode`):
   `{ bestExamRank: 200, datesCompleted: 0, spotCounts: {}, giftsGiven: [], bombsExploded: 0, v3EventsSeen: {}, nicknames: {}, nicknameAsked: {}, miniGameBest: {} }`.
3. **Heartbeat Nickname System**:
   - Helper `getDisplayNameForHeroine(state, heroineId)` returns `state.history.nicknames[heroineId] || state.playerName`.
   - When a heroine reaches `affection >= 65 && heartbeat >= 48` (or Haruka reaches Act 9) and `!state.history.nicknameAsked[id]`, `executeWeeklyAction` / `startScheduledDate` can surface `nicknameOffer: { heroineId, event: NICKNAME_EVENTS[id] }`.
   - `export function resolveNicknameChoice(state, heroineId, optionId, customNickname?)` persists `state.history.nicknames[heroineId]`, marks `nicknameAsked[heroineId] = true`, grants `+6 affection, +10 heartbeat`, returns `{ nickname, lines }`.
4. **All 52 CG Triggers & Heroine BGM Routing**:
   - `resolveGraduation(state)` attaches each heroine's bespoke confession CG (`CONFESSION_CG_MAP[id]`), evaluates `grad1999 = evaluateGraduation1999(state)`, `career2027 = evaluateCareer2027(state, grad1999)`, `epilogue2027 = getEpilogue2027(state, endingId, grad1999, career2027)`, unlocks both the confession CG AND the 2027 epilogue CG (`cg_epilogue_${id}` or `cg_epilogue_reunion`), and returns `lifeCard` summary object!
   - Seasonal V3 CG events:
     - Aug W2/W3 (`summer`), Dec W4 / Jan W1 (`winter`), and Heartbeat Dates (`affection >= 76` → `date`) trigger `V3_CG_EVENTS[heroineId][kind]` once per heroine per kind (for Haruka: integrated into Acts 4, 8, 10 or summer/winter milestones) and unlock their CGs!
     - Milestone CGs: Y2 Oct School Trip unlocks `cg_school_trip_kyoto`, Nov Cultural Festival unlocks `cg_cultural_festival_stage`, Y3 Aug Club Nationals unlocks `cg_club_nationals`!
   - Heroine scenes (`MEET_SCENES`, `DATE_SCENES`, `SIGNATURE_CG_EVENTS`, `V3_CG_EVENTS`) default their `bgm` to `'theme_' + heroineId` when not overridden.
5. **All 6 Mini-Game Hooks**:
   - Keep `delinquent_battle` and `sports_dash` intact.
   - Add `pendingMiniGame` triggers for:
     - `goldfish_scoop`: Summer Fireworks (Aug W3)
     - `pillow_fight`: Y2 School Trip (Oct W2)
     - `cultural_rhythm`: Cultural Festival (Nov W2)
     - `starlight_shooter`: Amusement Park or Cafe date (max once per year, ~35% roll when not triggering delinquent battle)
   - `export function resolveV3MiniGame(state, type, result)` applies stat/affection rewards, records best score in `state.history.miniGameBest[type]`, and returns the corresponding `MINIGAME_SCRIPTS_V3[type]['rank' + rank]` lines!
6. **Exports**: `evaluateGraduation1999`, `evaluateCareer2027`, `getEpilogue2027`, `resolveNicknameChoice`, `resolveV3MiniGame`, `getDisplayNameForHeroine`, `getGalleryStatus` (now 61 items!).

---

## 6. V3 Frontend UI (`index.html`, `style.css`, `js/ui.js`)

Owner: **Local Gemini Neon `self` subagent**.
Must stay 100% zero-overflow on `1280×800` & `500×844`!
1. **52 CG Registry & Dynamic `{nick}` Interpolation**: Format dialogue beats substituting both `{player}` and `{nick}` (using `getDisplayNameForHeroine` when speaking with that heroine!).
2. **All 6 Mini-Games Wired**: Mount `launchPillowFight`, `launchStarlightShooter`, `launchCulturalRhythm`, `launchGoldfishScoop` cleanly in `#minigame-overlay` + handle `resolveV3MiniGame`.
3. **Heartbeat Nickname Modal**: Romantic modal when `nicknameOffer` fires — 3 curated option buttons + custom text input!
4. **3-Act Graduation Finale + 1999 → 2027 Timeline Transition + Life Commemorative Card**:
   - Act 1: 1999 Graduation Certificate Card (`grad1999.title`, stats summary) →
   - Act 2: Legendary Sakura Tree Confession (with bespoke `cg_{id}_confession`!) →
   - Act 3: Animated Year-Roller Transition (`1999.03 → 2008 → 2016 → 2027.03`, BGM switches to `epilogue_2027`) → Time Capsule Opening + 2027 Epilogue Scene (`cg_epilogue_...`) → **Collectible `1999 → 2027 星樱人生纪念档案卡`** (displaying 1999 destination, 2027 career, partner & nickname, playthrough stats, and button to view gallery / return to title!).
5. **Upgraded Gallery Hub (3 Sub-Tabs)**:
   - **🖼️ CG & 结局相册 (61 格)** with category filter pills (`全部 / 校园里程碑 / 8 女主专属 / 2027 后日谈 / 结局`)!
   - **🎵 音乐鉴赏室 (Jukebox · 22 首 BGM)** with play/stop, active equalizer pulse, track category, and Japanese/Chinese mood subtitles!
   - **🕹️ 复古游戏厅 (Arcade · 6 款小游戏)** letting players launch & replay ALL 6 retro mini-games anytime (showing personal best scores)!
6. **QA Hook (`window.__tokimeki`)**: Extend with `triggerV3MiniGame(type, heroineId?)`, `triggerNickname(heroineId)`, `triggerEpilogue2027(heroineId)`, `openJukebox()`, `openArcade()`.
