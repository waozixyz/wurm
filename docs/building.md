# Apfelwurm — build and development guide

Application id `xyz.waozi.wurm`.


The illustrated Apfelwurm title offers
**Stages** and one main button: **Play**, then **Continue** once another level is unlocked.
Choose swipe steering or a direction pad on first play. Follow the little orange worm
through **200 unique original-inspired levels**, with 40 each in Meadow,
deciduous Leafwood, coniferous Pinewood, Lake and Mountains.
Rooms, spirals, crossings, islands and narrow passes draw from 83 recovered
layouts. The six original enemy types include wandering fire, bouncing
patrols and chasing creatures. Enemy counts and apple goals increase across
stages. Meadow has wider routes, five apples on most boards, no enemies for its
first 20 levels and at most one predictable patrol afterward. Landscape boards
follow the portrait gardens rather than rotating their obstacles.
One pair of portal rings introduces a simple optional shortcut on levels 10,
12, 16, 23, 31 and 38. Their exits have room to turn, and those lessons have no
moving enemies. The ready dialog explains the rings. Later chapters retain
their existing puzzle progression. Personal editor layouts remain unchanged.
Levels follow in order through every landscape. After each goal, the next
board opens dimmed and waits for **Start level** (or Enter/Space). Movement
and enemies stay paused until then; lives and score carry over. Stages shows the
five landscapes as cards with their finished levels; each opens a scrollable grid; unlocked levels have large board previews and future levels show a lock. The run (level, lives and score carried into that level) and the
control choice persist. Unlocked progress is saved after every completed
level and survives game over, closing the game and starting a new run.
Continue starts the highest unlocked level with three lives and a fresh
score. Earlier save records are imported.
Try again after game over also starts the highest unlocked level with fresh
lives and score, including after replaying an earlier level.
The original level generator and its route certificates remain in the preceding revision.
The local engine replay wins all 200 levels in both orientations with enemies
active, using recorded seeds and routes from `tests/campaign_cases.json`.
This is separate from device and Android input verification.
The **99 recovered levels** from the owner's `The-Worm_Win_EN/ONLY.ONE`
archive stay the byte-exact reference in `assets/original`.
The game uses new art and sound with the same worm and apples throughout.
Recovered tilesets, title artwork, sounds and scores remain in
`assets/original` as reference material.

The executable was disassembled to recover the single-player rules: movement
by four pixels every 25 Ms, sequential apples, progressive growth, passable
decorative tiles, six monster types, lives, scoring, and the bottom entrance
and top exit. Collect the level's apples, then guide the worm through the
opening at the top centre. An extra life is awarded every 33 points. You start with three lives;
losing the last one ends the game at zero.

## Controls

- Click Play, Enter or Space: choose controls on first play, then start at level 1; Enter or Space also retries
- Click Continue or press C, Enter or Space on the title: start the highest unlocked level with three lives and a fresh score
- Click Stages or press L on the title: pick a landscape (Enter opens the furthest one), then replay an unlocked level; Escape goes back
- `WURM_UNLOCK_ALL=1` (desktop testing): every stage and level opens in Stages
- Arrows, WASD, a held finger moving over the board, or the direction pad: steer immediately
- Pause > Controls or Settings: change between swipe steering and the direction pad, on computers too
- Escape, Space or P: pause and resume
- Q while paused: back to the title
- R: restart the current level with the lives and score the run brought into it
- M: mute and unmute
- E on the title: open the level editor

Collect the apples, then leave through the top opening. Every level, across
all five landscapes, connects automatically, keeping lives and score. Lives lost
are saved immediately; lives earned within a level are kept by finishing it.
Hosted in Arcade, opening the game shows its normal title. The Level editor
button opens the in-game editor; compatible shared hosts also offer the retained
Apfelwurm Editor addon from the editor home without migrating its private records.

## Mobile-first layout

In play, a themed status bar shows the chapter, level, hearts, apples and score.
Its status chips move onto a second row on narrow phones, keeping the 48-unit
Pause button clear. Pause, game-over and completion dialogs use large stacked
touch buttons and a compact composition for short landscape screens; the title artwork fills the
whole screen with a composition for each orientation. Landscape letterboxes
the 640x480 board. In portrait
the game loads its separate 30x40 portrait board, filling the screen edge
to edge. Each level's portrait leads: a landscape without its own record
mirrors the portrait, and a portrait without a design mirrors the
landscape. Mirroring never turns a board. Ten lines leave one axis and ten
repeat along the other, so the entrance stays at the bottom and the exit at
the top. It keeps every floor region, passage, creature count, apple goal
and puzzle idea. A portrait mirror stays at least as roomy as its source: it
thins walls before floor and may drop a small lone hedge pillar, and of its
candidate spreads it takes the most open one. Landscapes may play a little
harder. `tests/orientation_test.c` checks all 400 boards and plays each
with every apple and full growth (geometry only: creatures and puzzle
ideas off).
Portrait level 2 has its own horizontal divider and a clear approach.
The worm enters from the bottom and exits at the top in both layouts.
Rotating during play reloads the current level in the other layout, keeping
lives and score. Steering keys and finger movements stay
natural, so Up is always visually up. The gates carve only their own hole;
the neighbouring walls keep their tiles. Open entrance and exit gates show
stone posts on both sides, in either orientation. The worm follows its full
long path with slightly spaced orange segments and a top-down head whose
mouth faces the direction of travel. The desktop window opens from
`WURM_WINDOW=WxH` (default 1280x760); `WURM_WINDOW=480x700` shows the
portrait phone layout.

Touching hedge, stone and water tiles have borders only on exposed edges.
Leafwood walls sample one continuous overhead woodland image; the portrait
version rotates that same field so neighbouring tiles keep matching.

## Level editor

Press E from the title, or launch with `WURM_START=editor`;
the editor opens facing its level selector: use its landscape arrows to browse all five chapters, then
choose a card with the
level's rendered board as its picture, a green frame on saved edits, and
one click to edit that level. Tab or Enter playtests. The held left button paints the selected brush across the canvas, the
right button restores the current layout's base tile, and the palette offers the
stage's floors, solid obstacles and six enemies. The apple goal
is set with the - and + buttons or keys. Up/Down switches through all 200 levels (saving
first), Enter playtests from the entrance, and E returns to the title.
Saving is automatic on switch, exit and playtest, plus the Save button; Reset
(deleting the override) restores the selected layout's base board. The
**Landscape** and **Portrait** buttons select the layout; T switches between them.
Each mode has its own tiles, objects and apple goal, and saves without changing
the other. A layout without its own record shows the mirror of the other,
the player's own first, and is labelled **Mirrored**; Save keeps it as an
independent layout. Should a personal edit leave no mirror that keeps every
passage, a portrait shows the rotated **Best guess** and a landscape its
published board instead. Playtest uses the selected mode even when the
editor window has the other shape.

Landscape edits live in `assets/campaign-levels/level<N>.dat`; portrait edits
use `level<N>-portrait.dat`. Each file contains an apple count, 1,200 tiles,
and 1,200 object ids in column order: 40 columns of 30 rows for landscape,
or 30 columns of 40 rows for portrait. Reset changes only the selected mode. The palette paints floors (grass, dirt, sand), a smart hedge that
fits its own edge and corner pieces, plain hedges, stone and solid water.
Existing object data remains readable, but passive props are not rendered.
A level without a file plays its designed campaign board, so removing a file
restores it. Earlier 66-level edits remain untouched in `assets/levels/`
(and the earlier Android/portable record names); the new campaign uses separate
records. The entrance (bottom centre, green marker) and exit (top centre, red
marker) are carved at runtime from the tiles above and below the edges; the
editor warns when a level could not be entered or left. `WURM_LEVEL_DIR`
redirects where overrides are read and written.

Published layouts live in `assets/authored-levels/`, separate from personal
saves. The snapshot contains the compiled campaign. Reset restores the
published board and a personal edit takes precedence over it.

## Build

Install a C11 compiler, Make, pkg-config and the development files for SDL2,
Cairo, FreeType, Fontconfig, PangoCairo, GTK 3, X11, EGL, GLESv2, GLX, Opus,
WebP, AVIF, curl and zlib. `make native` links `build/c/wurm`. Run it from
this directory. The game reads its existing `assets/` directory directly.

The account screen reads the separately built Entity UI resource
`assets/entity.zx`. Preserve that local file when upgrading. Its host needs
three C libraries. The following revisions match the original dependency lock.

| Make setting | Library |
| --- | --- |
| `BUNDLE_LIB` | Full application `libziran.a` from [f065682d](https://git.waozi.xyz/ziran/ziran/src/commit/f065682d0dd8def8cb411d1362694d7378f7c172), including the bundle execution engine |
| `OQS_LIB` | liboqs `8940d5c8f616d0e6e6064c93926af8331ea71573` with ML-DSA-44 and ML-KEM-768 |
| `MONOCYPHER_LIB` | Monocypher `e65d27722a43e9ed88da1987f3ad5675503c8cad` including optional Ed25519 |

The game build compiles C directly. Set the library variables on the Make
command line or in the ignored `build/native-libs.mk` if the libraries are
outside the standard linker path. `AVIF_LIB` and `CURL_LIB` accept linker
flags as well. To build the full bundle library separately with the matching
installed toolchain, use its own source directory and an absolute output path.

```sh
make -C "$RUNTIME_SOURCE" GEN_ZI2C="$RUNTIME_SOURCE/build/bin/zi2c" \
    BUILD_DIR="$PWD/build/c-libs/entity-vm" "$PWD/build/c-libs/entity-vm/libziran.a"
```

`make test` runs nineteen C executables against `build/c/game.a`. They cover
the 200-level campaign in both orientations, controls, saves, the editor,
local multiplayer, sound, terrain, level sharing and JSON. To run everything
on an isolated display with muted audio, use the following command.

```sh
env -u DISPLAY -u WAYLAND_DISPLAY -u XAUTHORITY -u DBUS_SESSION_BUS_ADDRESS \
    HARMONY_DESKTOP_RECOVERY=0 SDL_AUDIODRIVER=dummy xvfb-run -a make check
```

### Other targets

`make android-sources web-sources portal-sources arcade-sources editor-sources`
assembles the target directories under `build/c/`. Each `platform/*.list`
selects the files emitted together for that target. Identical source files
are shared. Android targets ARM64. The web and portal targets use wasm32.
The hosted game and editor export `Main` for their original host contract.
These targets prepare source only. They do not package or sign downloads.

The [source revision before translation](https://git.waozi.xyz/waozi/wurm/src/commit/d801d2134ead1b42be98be96f27a9cfa252a15ce)
contains the lock, generators, host packaging scripts and original workflows.
Kryon was pinned at `5ea2f9a3889401a5d94f97d083f5716140343a2a`.
Licenses for translated modules and associated fonts are in `notices/`.

## Art and sound

The landscape and portrait title illustrations were generated with the built-in
image tool; `assets/art/title.json` records their prompts. The title assets
live at `assets/art/title.png` and `assets/art/title-portrait.png`. Direct
launches resolve their assets relative to the executable, including when
launched from `build/`.

The title uses detailed sunlit storybook art, and the tiles and creatures use clean cartoon
art generated with the built-in image tool. Source atlases live in
`assets/art-source`; their prompts are recorded in `assets/art/title.json`.
The original art packer crops and packs the sprite cells into
`assets/art/sprites.png` without changing gameplay tile IDs or collision
rules. It also writes the display-free `.argb` mirrors.
`assets/art-source/journey-terrain.png` supplies the five landscape
materials; its built-in image-generation prompt is recorded in
`assets/art/title.json`. `make_art` makes each landscape's floor, wall,
stone and water cell seamless and writes them twice: as
`assets/art/terrain-materials.bin` for the terrain shaders and as the
`assets/art/terrain-materials.png` swatches the editor's brushes and the
portable tiles draw.

Boards are painted by two Kryon material shaders (`src/terrain_shader.c`):
a relief pass lights the rounded hedge, stone and water field
(`src/terrain_field.c`) and the materials' relief, and a colour pass lays
the painted materials, water depth and shore over that light. The desktop
build runs them on
the GPU through `kryon/scene_gpu`, falling back to the CPU; Android and the
browser run the same programs on the CPU. A board is rendered whole before
its first frame, and a gate, entrance or exit re-renders only its
surroundings. Portable Arcade bundles cannot create pictures at run time
and lay the same seamless swatches as tiles (`src/terrain_tiles.c`).
The original preview generator renders the level previews with the same shaders
and stores them as 96-colour palette pictures. `WURM_START=play
WURM_LEVEL=n` opens level n as a disposable test run, which the
private-display captures use. The same golden orange worm and red apples appear
throughout the journey. `assets/sounds/sounds.json` records the OpenRouter model and prompt
of every sound. The current acoustic garden score was AI-generated with
Lyria; it is not the recovered original MIDI. Garden, factory and space now
form a rotating score. Every four levels requests another piece; long levels
also advance before the current piece ends. Changes wait for a musical phrase
and blend over 4.8 seconds instead of cutting or rewinding. The Ready screen
keeps the score playing between levels, with the start cue reserved for Start.
Loop reads wrap without padding silence, and the native mixer buffers enough
audio to tolerate slower phone frames. The browser uses the same pieces and
fade timing. Native and browser editions use `std/audio` with the platform sink:
SDL on desktop, AAudio/OpenSL ES on Android and WebAudio in the browser. Device
opening is asynchronous on native platforms; browser playback starts after a
trusted pointer or keyboard gesture. Browser sound packs contain WAV from the
same PCM recordings, decoded by the standard mixer. The desktop uses the native codecs listed above. The packed Arcade host continues to supply its own background
audio and receives the game's effects.

## Profile, appearance and cosmetics

The desktop, Android and browser translations use the native Entity account
provider through their respective `account.c` modules.
keys stay in the provider. Desktop profile data lives in
`$XDG_DATA_HOME/wurm/profile` (or `~/.local/share/wurm/profile`), Android uses
private app storage, and the browser uses IndexedDB. `WURM_PROFILE_DIR` selects
a private fixture. Do not point tests at an owner's profile.

Earned marks use Entity's merged `game-progress` record named `wurm`. Runs are
local and completion masks are account scoped. Account changes end the current
view without publishing its old run under the new account. Guest marks never
seed another account automatically. Offline pending completions survive restart.

`wurm-player` has one record per provider device ID, so active milliseconds from
different devices are summed rather than overwritten. Pauses and suspended
frames do not count. `wurm-settings` keeps the selected skin, theme, sound and
controls. A website unlock records opening the explicit `https://waozi.xyz/`
link; it makes no claim to track visits or browsing.

The provider's `entity.game-shop` spends exact integer millionths of Dew and
restores ownership from account-scoped ledger receipts. One stable product key
is shared across retries and devices. The game grants paid skins only after a
confirmed receipt. The three prices are 10, 20 and 30 Dew.
