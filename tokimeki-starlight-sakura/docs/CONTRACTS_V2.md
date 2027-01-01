# 《星樱回忆 · 三年之约》V2 完全体（V3-Ready 可扩展架构）冻结接口契约 (`docs/CONTRACTS_V2.md`)

Pure browser ES modules (`<script type="module">`), **ZERO external CDN / network URLs**, **ZERO npm runtime dependencies**. Fully backwards-compatible with V1 save codes and designed so V3 can drop in additional heroines purely by adding data/assets.

---

## 1. Canonical V2 IDs & 64-Asset Registry (`assets/manifest.json`)

- **Visible Heroines (`VISIBLE_HEROINES`, 7 heroines)**:
  `['shion', 'hina', 'kanade', 'reina', 'akira', 'yukari', 'natsuki']`
- **Hidden Heroine (`HIDDEN_HEROINE`)**: `'haruka'`
- **Intel Buddy**: `'kenta'`
- **Expressions & Outfits**:
  - All 8 heroines (`shion`, `hina`, `kanade`, `reina`, `akira`, `yukari`, `natsuki`, `haruka`):
    - School uniform expressions: `'normal' | 'happy' | 'blush' | 'sad'` → `assets/characters/${id}_${expr}.webp`
    - **Casual date outfit**: `'casual'` → `assets/characters/${id}_casual.webp`
    - Optional beat flag `outfit?: 'school' | 'casual'`: when `beat.outfit === 'casual'` (or scene `meta.outfit === 'casual'`) AND `expr === 'normal'` (or fallback), UI displays `assets/characters/${id}_casual.webp` (or toggles a neat outfit badge while showing expressive face on non-normal beats, OR shows `casual` on opening/neutral beats and expressive sprite on strong emotion beats!). Specifically: UI helper `getSpriteUrl(charId, expr, outfit)` uses `assets/characters/${charId}_casual.webp` whenever `outfit === 'casual'` and `(!expr || expr === 'normal')`, and `assets/characters/${charId}_${expr}.webp` for `happy/blush/sad` (with graceful fallback to `normal`).
  - `kenta`: `'normal'`
- **Background IDs (13 backgrounds)**:
  - Existing 10: `'bg_title_tree'`, `'bg_campus_spring'`, `'bg_classroom'`, `'bg_bedroom'`, `'bg_campus_autumn'`, `'bg_campus_winter'`, `'bg_park_date'`, `'bg_seaside_sunset'`, `'bg_amusement_park'`, `'bg_shrine_winter'`
  - **NEW 3**:
    - `'bg_aquarium'` → `assets/backgrounds/bg_aquarium.webp` (海滨海底水族馆)
    - `'bg_cinema'` → `assets/backgrounds/bg_cinema.webp` (复古星空电影院)
    - `'bg_cafe_street'` → `assets/backgrounds/bg_cafe_street.webp` (海岸商业街咖啡馆)
- **CG IDs (10 CGs)**:
  - Existing 2: `'cg_haruka_hallway'`, `'cg_confession_tree'`
  - **NEW 8 bespoke heroine CGs**:
    - `'cg_shion_confession'` → `assets/cg/cg_shion_confession.webp`
    - `'cg_hina_bento'` → `assets/cg/cg_hina_bento.webp`
    - `'cg_kanade_library'` → `assets/cg/cg_kanade_library.webp`
    - `'cg_reina_sunset'` → `assets/cg/cg_reina_sunset.webp`
    - `'cg_akira_lab'` → `assets/cg/cg_akira_lab.webp`
    - `'cg_yukari_tea'` → `assets/cg/cg_yukari_tea.webp`
    - `'cg_natsuki_pool'` → `assets/cg/cg_natsuki_pool.webp`
    - `'cg_haruka_confession'` → `assets/cg/cg_haruka_confession.webp`
- **Date Location IDs (8 spots)**:
  `'park'`, `'seaside'`, `'amusement'`, `'campus'`, `'shrine'`, `'aquarium'`, `'cinema'`, `'cafe'`
- **Club Keys (4 clubs)**:
  `'literature'`, `'science'`, `'art'`, `'track'`
- **Audio Track IDs (9 tracks)**:
  `'title'`, `'spring'`, `'summer'`, `'autumn'`, `'winter'`, `'date'`, `'confession'`, **`'battle'`**, **`'festival'`**
- **Audio SFX IDs (14 SFX)**:
  `'click'`, `'page'`, `'phone_ring'`, `'stat_up'`, `'stat_down'`, `'heart_chime'`, `'bomb_tick'`, `'bomb_boom'`, `'sakura_chime'`, `'shutter'`, **`'hit'`**, **`'special'`**, **`'victory'`**, **`'whistle'`**

---

## 2. Modular Script Architecture (`js/data/*` re-exported by `js/story_data.js`)

Owner: **MB03 Claude Code `claude-opus-5-6[1m]`**.
Files:
- `js/data/cast_core.js` — `CHARACTERS` (all 8 heroines + `kenta`; each heroine includes `birthdayWeek: { month, weekOfMonth }`, `favGifts: string[]`, `dislikedGifts: string[]`, `signatureCG: string`, `unlockRule`), `DATE_SPOTS` (8 spots), `GIFTS` (10 gift items `{ id, name, icon, category, desc }`), `OPENING_SCENE`, `KENTA_INTEL_LINES`, `BOMB_SCRIPTS` (all 7 visible heroines), `GALLERY_META` (all 10 CGs + all 9 endings = 19 items!).
- `js/data/dates_a.js` — For `shion`, `hina`, `kanade`, `reina`:
  - `MEET_SCENES_A`, `PHONE_RESPONSES_A`, `WALK_HOME_A` (`{ [id]: { invite, accept, shyAccept, decline } }`), `BIRTHDAY_SCENES_A` (`{ [id]: { intro, great, ok, awkward } }`), `INCOMING_CALLS_A` (`{ [id]: { intro, acceptReply, declineReply } }`), `POST_DATE_WALK_A` (`{ [id]: { prompt, yesLines, noLines } }`)
  - `DATE_SCENES_A`: `{ [heroineId]: { [locationId]: { friendly: Scene, heartbeat: Scene } } }` — **ALL 4 heroines × ALL 8 locations × 2 tiers (`friendly` & `heartbeat`) = 64 rich date scenes** (with `meta: { outfit: 'casual', tier }` and 3-option choices!).
- `js/data/dates_b.js` — Same exact structure for the 3 brand-new V2 heroines **`akira` (浅井晶)**, **`yukari` (绫濑紫织)**, **`natsuki` (苍井夏希)**:
  - `MEET_SCENES_B`, `PHONE_RESPONSES_B`, `WALK_HOME_B`, `BIRTHDAY_SCENES_B`, `INCOMING_CALLS_B`, `POST_DATE_WALK_B`
  - `DATE_SCENES_B`: **ALL 3 heroines × ALL 8 locations × 2 tiers (`friendly` & `heartbeat`) = 48 rich date scenes**!
- `js/data/events_endings.js`:
  - `SEASONAL_EVENTS` (existing 11 + `club_summer_camp`, `club_national_win`, `club_national_try`)
  - `SIGNATURE_CG_EVENTS`: `{ [heroineId]: Scene }` for all 7 visible heroines (special high-affection event scenes unlocking `cg_hina_bento`, `cg_kanade_library`, `cg_reina_sunset`, `cg_akira_lab`, `cg_yukari_tea`, `cg_natsuki_pool`, plus Shion's cherry-blossom walk!)
  - `DELINQUENT_BATTLE_SCRIPTS`: `{ intro: (heroineId) => Scene, win: (heroineId) => Scene, loseInfirmary: (heroineId) => Scene }`
  - `SPORTS_DASH_SCRIPTS`: `{ intro: Scene, rank1: Scene, rank2: Scene, rank3: Scene }`
  - `HARUKA_ACTS`: **Expanded to 12 sequential hidden secret-crush acts (`index 0..11`)** across Years 1–3! Includes Act 1 hallway bump (`cg_haruka_hallway`), entrance-exam memory flashback, wrong-number midnight calls, seaside casual glimpse (`outfit: 'casual'`), infirmary handkerchief, Valentine koala chocolate, and Act 12 pre-graduation Sakura Tree promise (`options[0].id === 'promise_wait'`)!
  - `ENDINGS`: **ALL 9 endings** (`shion`, `hina`, `kanade`, `reina`, `akira`, `yukari`, `natsuki`, `haruka`, `solo`), where `shion` uses `cg: 'cg_shion_confession'`, `haruka` uses `cg: 'cg_haruka_confession'`, and each heroine has her own unique heartfelt Legendary Sakura Tree confession & epilogue!
- `js/story_data.js` — Clean aggregator merging `dates_a` + `dates_b` + `cast_core` + `events_endings` and exporting ALL V1 names (`CHARACTERS`, `DATE_SPOTS`, `OPENING_SCENE`, `MEET_SCENES`, `PHONE_RESPONSES`, `DATE_SCENES` [helper-compatible: `DATE_SCENES[id][loc]` returns `{ friendly, heartbeat }` AND exposes `getDateScene(id, loc, tier)`], `SEASONAL_EVENTS`, `BOMB_SCRIPTS`, `HARUKA_ACTS`, `KENTA_INTEL_LINES`, `ENDINGS`, `GALLERY_META`) PLUS V2 names (`GIFTS`, `WALK_HOME_SCRIPTS`, `BIRTHDAY_SCENES`, `INCOMING_CALLS`, `POST_DATE_WALK`, `SIGNATURE_CG_EVENTS`, `DELINQUENT_BATTLE_SCRIPTS`, `SPORTS_DASH_SCRIPTS`, `getDateScene`).

---

## 3. Upgraded Engine Contract (`js/engine.js`, Owner: MB03 Cursor Agent `muse-wonder-1.0-max`)

Keep 100% of V1 exports & behavior PLUS add V2 mechanics:
1. `VISIBLE_HEROINES` dynamically derived from `CHARACTERS` (all keys with `!c.hidden && c.id !== 'kenta'`, so V3 heroines auto-register!).
2. **Heroine Unlocking for all 7 visible heroines**:
   - `shion` met at start;
   - `hina` (sports>=28 or track club), `kanade` (arts>=28 or literature club), `reina` (culture>=26 or charm>=26 or art club), **`akira` (science>=28 or science club)**, **`yukari` (culture>=32 or arts>=32 & guts>=24)**, **`natsuki` (sports>=35 or summer Y1)**.
3. **2-Tier Date Selection + Post-Date Walk Home + Delinquent Encounter Roll**:
   - `startScheduledDate(state)` selects `'heartbeat'` tier if `affection >= 55 || heartbeat >= 40`, else `'friendly'` (supports both V2 `{ friendly, heartbeat }` and V1 flat Scene gracefully!), sets `scene.meta.outfit = 'casual'`, and sets `postDateWalkAvailable: true` + `delinquentEncounter: boolean` (rolls ~22% on non-campus dates when affection >= 30, or deterministic via seeded PRNG).
   - `resolvePostDateWalk(state, heroineId, accept: boolean)` → applies bonus `+5 affection, +8 heartbeat` if accepted, returns `DialogueBeat[]`.
   - `resolveDelinquentBattle(state, heroineId, { won: boolean, hpRemaining: number })` → if `won`, `+12 affection, +18 heartbeat, +6 guts`, returns `DELINQUENT_BATTLE_SCRIPTS.win(heroineId)`; if lost, `+12 stress, +8 affection` (tender infirmary visit!), returns `DELINQUENT_BATTLE_SCRIPTS.loseInfirmary(heroineId)`.
4. **Sports Festival Interactive Mini-Game Hook**:
   - On May W3 each year, `executeWeeklyAction` returns `pendingMiniGame: { type: 'sports_dash', year }` alongside `SPORTS_DASH_SCRIPTS.intro`.
   - `resolveSportsDash(state, { rank: 1|2|3, score: number })` → awards stats + affection boost to all met heroines, returns `SPORTS_DASH_SCRIPTS['rank'+rank]`.
5. **After-School Walk-Home Encounter**:
   - `executeWeeklyAction` occasionally sets `walkHomeOffer: { heroineId, inviteLines }` (~18% on normal non-exam weeks when a visible heroine is met).
   - `resolveWalkHome(state, heroineId, invite: boolean)` → returns `{ accepted: boolean, lines: DialogueBeat[], deltas }`.
6. **Heroine Birthdays & Gift Shop**:
   - On a met heroine's `birthdayWeek`, `executeWeeklyAction` sets `birthdayOffer: { heroineId, choices: Gift[] }` (3 curated gifts: 1 favorite, 1 neutral, 1 disliked, shuffled deterministically).
   - `resolveBirthdayGift(state, heroineId, giftId)` → applies `+14/+10` (fav), `+6/+4` (ok), or `-4/-3` (awkward), returns `{ tier: 'great'|'ok'|'awkward', lines: DialogueBeat[], deltas }`.
7. **Incoming Heroine Calls (Sunday)**:
   - When a met visible heroine has `affection >= 55` and no date is scheduled, ~20% chance on entering a new week to populate `state.incomingCall = { heroineId, locationId, introLines }`.
   - `resolveIncomingCall(state, accept: boolean)` → if accepted, books the date immediately and returns `acceptReply` lines; else returns `declineReply` lines (tiny `-2 affection`).
8. **Club Summer Camp (Y2 Aug W1) & National Championship (Y3 Aug W2)** + **Signature CG Events** (when a heroine first hits `affection >= 70 && heartbeat >= 50`, triggers `SIGNATURE_CG_EVENTS[id]` once and unlocks her signature CG!).
9. **Haruka 12-Act Engine**:
   - Triggers `HARUKA_ACTS[0..11]` sequentially across the 144 weeks; `resolveGraduation(state)` triggers Haruka hidden true ending if (`haruka.actIndex >= 11 && haruka.promise`) OR (no visible heroine meets thresholds AND `haruka.actIndex >= 7`)!
10. **Save Migration**: `loadGame` / `importSaveCode` seamlessly upgrades V1 saves (initializing any newly added heroines like `akira/yukari/natsuki` cleanly without crashing!).

---

## 4. Playable Mini-Games & Expanded Audio (`js/minigames.js` + `js/audio.js`, Owner: Mac mini Codex `gpt-6.3-astra` xhigh)

1. **`js/minigames.js`** (pure DOM + Canvas ES module, zero external libs, responsive on both `1280×800` and `500×844`, touch + keyboard accessible):
   - `export function launchDelinquentBattle({ container, playerName, stats, heroine, spriteUrl, audio, onComplete })`:
     - Classic 1996 Tokimeki turn-based RPG battle against 2 comical coastal street punks (`海岸暴走小混混` / `不良番长`)!
     - Player HP scales with `100 + stats.sports * 0.6 + stats.guts * 0.5`; actions: `正面出击` (reliable damage), `星樱必杀技` (costs Charge / high damage + flash animation!), `架势防御` (halves incoming hit + builds Charge), `潇洒闪避` (scales with `charm` + `sports`, counterattack!).
     - Shows heroine cheering mini-portrait on the side reacting dynamically to hits/crits!
     - Calls `onComplete({ won, hpRemaining, turns })` when battle ends (plus a clean instant-resolve button for QA if `opts.autoTest` or after victory/defeat banner click).
   - `export function launchSportsDash({ container, playerName, stats, year, audio, onComplete })`:
     - Exciting 10-second interactive **Sports Festival 100m Sprint / Rhythm Dash**!
     - Canvas track with runner + 2 school rivals, pace/stamina bar with glowing golden sweet-spot zone; tap the big `冲刺！` button (or press Space) rhythmically to accelerate cleanly without red-lining stamina! `stats.sports` & `stats.guts` boost top speed and stamina recovery.
     - Calls `onComplete({ rank: 1|2|3, score, finishTime })` on completion!
2. **`js/audio.js`** (expand existing 26 KB file):
   - Keep all 7 existing BGM tracks + 10 SFX intact, and ADD:
     - BGM `'battle'` (upbeat 1996 retro synth-rock battle loop!)
     - BGM `'festival'` (bright cheerful brass/bell sports festival march!)
     - SFX `'hit'`, `'special'`, `'victory'`, `'whistle'`.

---

## 5. Upgraded Frontend UI (`index.html`, `style.css`, `js/ui.js`, Owner: Local Gemini Neon `self` subagent)

Upgrade the already-gorgeous V1 UI cleanly to support every V2 feature with ZERO overflow on `1280×800` & `500×844`:
1. **Casual Outfit Sprite Support**: `getSpriteUrl(charId, expr, outfit)` automatically shows `{id}_casual.webp` during weekend dates & casual beats while smoothly showing `happy/blush/sad` expressions!
2. **8 Heroines + 8 Date Spots**: Kenta Phone Intel & Date Booking modals smoothly list all 7 visible met heroines and all 8 date spots (including Aquarium, Retro Cinema, Cafe Street).
3. **Interactive V2 Modals & Prompts**:
   - **After-School Walk-Home Popup** (school gate silhouette + heroine portrait + `邀请一起回家 / 各自回家`)
   - **Birthday Gift Picker Modal** (pick 1 of 3 gift cards for birthday heroine!)
   - **Incoming Heroine Phone Call Banner** (pulsing retro phone ring on Sunday Hub: `📞 白川诗音 打来电话啦！接听`)
   - **Post-Date Walk-Home Choice** after dates
   - **Mini-Game Fullscreen Overlay (`#minigame-overlay`)** mounting `launchDelinquentBattle` and `launchSportsDash` cleanly with zero layout break!
4. **Expanded 19-Item CG & Ending Gallery**: Displays all 10 CGs (including all 8 bespoke heroine CGs + Haruka hallway & confession!) + all 9 endings!
5. **QA Hook (`window.__tokimeki`)**: Extend with `triggerBattle(heroineId)`, `triggerSportsDash()`, `triggerBirthday(heroineId)`, `triggerWalkHome(heroineId)`, `triggerSignatureCG(heroineId)` so automated Chrome QA verifies every single V2 feature!
