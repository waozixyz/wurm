# Changelog

## [Unreleased]

- Present the game in a concise product-first README and preserve the full play and development notes in linked documentation.

- Translate the game and editor with zi2c. Build Linux from C11, run the
  nineteen native tests against the same library and retain the Android,
  web, portal and hosted game and editor source sets.
- Keep the existing campaign, localizations, artwork and save format.

## Before the C snapshot

- Use the same TSX screens for the game, editor, profile navigation, local multiplayer, and sound controls across desktop, browser, portable, and Android builds.

- Keep the game open through Android surface changes, reuse it when returning from Home, and let Android Back leave from the title screen.

- Play the full soundtrack and load the shader terrain materials in the standalone ZX edition.

- Keep the open Profile page when game progress switches to the signed-in account.

- Raise the game and editor catalogs to the current host contract: host API 50 with oldest 50, matching the ZX 30 bundles the current toolchain exports.

- Lock the dependency graph to the published verified pins (Kryon, Apps, Entity, Game2D, crypto, Mesh Client) so a clean checkout builds with --locked.

- Offer the standalone Wurm ZX download in Wurm’s own releases, alongside its portable archive.

- Use the Apps frame type so Apfelwurm and its editor open in Arcade inside Breeze.

- Use Mesh naming and its canonical local referral fixture for browser tests.

- Use Ziran’s standard audio mixer and SDL, Android and WebAudio sinks, preserving music transitions and volume while testing playback, pause, seek and loop behavior. Take desktop codecs from Kryon’s desktop artifact.

- Give every opening key and switch lesson a visible interior gate that protects a useful garden area, with its control in a reachable court instead of locking only the exit.
- Show the shader-lit terrain from a board's very first frame: the old tile textures no longer flash before it. The editor, its brushes and local multiplayer use the same terrain, Arcade lays the same painted materials as tiles, and the old tile art is gone.

## [0.2.34] - 2026-11-16

- Replace campaign levels 1–50 with authored gardens that teach route planning, growth, portals, keys, switches and readable patrols in a paced progression.
- Give each of the first 50 normal campaign levels a non-move-count spatial challenge—ordered fruit, landmarks, clean runs, portals, keys or switches—with account-specific completion stars and migration of earlier puzzle clears.
- Refresh the journey presentation with illustrated landscape cards, crafted board frames, richer terrain/material variants, clearer walls and objectives, restored classic worm proportions, and stronger basic-skin colors.
- Prevent buffered turns at the next level’s entrance from causing an immediate death.
- Paint every board with real shader-lit terrain: each landscape's painted grass, leaves, pines, rock and water are lit by two Kryon material shaders with rounded raised hedges and stones, soft shadows and contact shading, sun flecks under the trees, deep water with a foam line and wet shore, and drifting glints. The desktop runs the shaders on the GPU when one is available; other editions run the same shaders a few milliseconds per frame, Arcade keeps the classic tiles, and level previews use the new terrain. Tile sizes, collision and the worm are unchanged.

## [0.2.33] - 2026-11-07

- Runs in the latest Inner Breeze and Arcade.

## [0.2.32] - 2026-11-03

- Include Apfelwurm and its editor in Arcade's automatic game updates.

## [0.2.31] - 2026-11-03

- Ctrl+A selects the entire backup password even when the keys are released quickly.

## [0.2.30] - 2026-11-03

- New backup passwords need at least 8 characters, a number and a lowercase letter; uppercase letters are optional.
- The backup page uses shorter, practical instructions.
- Daily rewards show the gifts without a separate streak caption.
- Refresh the shared Profile and password editing.

- Keep browser play compatible with the shared console controller and game controls.

- Open Wurm at its normal title in Arcade, with the level editor inside the game and a compatible link to retained editor addon drafts.

- Keep the account key out of Android system backups, which have no passphrase.
- On Android, Continue as can use the account from another signed-in Waozi app, once you approve it there.
- Profile signs in with your backup file and its password, and saves backups named after your username or public ID.

- Keyboard turns share one frame snapshot across all four local players; swipes use shared relative steering without adding turns from held input.

- Collection sharing discards cancelled requests and old account replies before adding or updating your levels.

- Collection names and community searches keep text selection and Unicode edits consistent.

- CrazyGames has a native Skins, Stages and Coins shop with personalized platform prices, verified purchases, restore, and safe earned-coin spending.

- Shop has a Stages tab offering Mountains for 20 Dew from the start, with confirmed purchases shown as owned.
- The title has one main button: Play, then Continue at the furthest level reached.
- Stages shows the five landscapes as painted cards with your finished levels; each opens its levels.
- Settings on computers offer the same swipe and direction pad choices as phones; the keys still always steer.
- The worm moves only slightly faster in each later landscape instead of much faster after the Meadow.
- The jittery squirrels are gone; Leafwood keeps its regular creatures.
- Meadow level 19 has wide garden paths instead of narrow corridors, tiny pockets and dead ends.
- All thirteen skins have connected, shaded bodies, tapered tails and clearer heads that stay upright when turning left.
- Daily rewards show the seven-day streak with claimed gifts marked.
- Daily rewards and Dew days only advance on consecutive days. Missing a day restarts the plan at day 1; earned coins and skins stay.

- The separate CrazyGames edition swipes between Play/Continue and the editor, starts with one Play click, saves private editor levels and campaign progress through your portal profile, and restores paid Mountains ownership through CrazyGames inventory.
- It supports CrazyGames leaderboards and optional platform-approved video ads between levels, while respecting platform language and sound settings.
- Continue as no longer crashes the other app when it was closed.

## [0.2.29] - 2026-11-02

- Android can remind you at 19:00 local about your reward chest on days you have not opened Apfelwurm. Opening the game silences that day's reminder.

## [0.2.28] - 2026-10-30

- The editor title painting includes the Apfelwurm Editor logo in portrait and landscape.

## [0.2.27] - 2026-10-29

- Earn coins for every level you clear and spend them on new skins.
- Claim a daily reward from the chest on the title: 30 days of coins, two new skins and rare Dew on days 10 and 25.
- The title has painted Shop, Profile, Leaderboard and Settings icons, with your coins and Dew beside the Shop.
- The Shop has Skins, Coins and Dew tabs: buy coin packs with Dew and top up Dew without leaving it.
- Browse thirteen skins with slimmer bodies, closer segments, clean edges and matching leaderboard pictures.
- Open the level editor directly from the title. Settings previews both touch control styles, or shows the steering keys on a computer.
- The level editor has its own title screen. Start a **New level** in any landscape you have reached, or copy one **From a level**.
- Keep your levels in **My levels**, in collections you can name and reorder. They stay private to you.
- Share a collection with your friends or everyone, and find other players' collections in **Community**. Added collections become your own private copies.
- Campaign levels you changed before still play as you made them; **Campaign changes** lists them so you can reset each one.
- Open the editor as its own **Apfelwurm Editor** app in Arcade.
- Play local desktop rounds with two to four players, separate bottom entrances and four keyboard control sets.
- Name each local player and pick their skin; start local rounds from Settings. Each open entrance has rock posts beside it.
- Play every level in the same layout in portrait and landscape, shaped after the portrait, with roomier portrait boards.
- Your own portrait level now also shapes its landscape until you save a landscape of your own.
- On a computer, play starts without asking how to steer, also inside Breeze and Arcade, and the keyboard steers without an on-screen pad.
- Level 19 is roomier: every side passage is wide enough to turn and come back out.

## [0.2.26] - 2026-10-29

- The new skins have calmer, plainer bodies.

## [0.2.25] - 2026-10-29

- Mint, Berry, Rose, Night owl, Golden apple and Explorer have new hand-painted looks; skins you own stay yours.
- Runs in the newest Inner Breeze.

## [0.2.24] - 2026-10-29

- Keep the entrance area free of enemies: none start there or wander in, so nothing vanishes when you lose a life.
- Restart Profile and Leaderboard by themselves if they stop, or say why instead of showing an empty page.

## [0.2.23] - 2026-10-29

- Move a little faster throughout the campaign, with a consistent pace across Meadow.

## [0.2.22] - 2026-10-28

- Keep the leaderboard visible when you or a friend uses a special Wurm skin.

## [0.2.21] - 2026-10-28

- Keep Leaderboard rows visible when an account finishes changing while the board is open.
- Leave Apfelwurm reliably with Android Back from the title.

## [0.2.20] - 2026-10-28

- Open Leaderboard repeatedly without a black board or losing Android Back.
- See a newly chosen Wurm skin immediately on this device and after account sync.

## [0.2.19] - 2026-10-28

- Hear three related calm scores rotate as levels progress, with phrase-aligned 4.8-second crossfades.
- Keep the score playing through Ready and blend cleanly between levels instead of restarting the same tune.

## [0.2.18] - 2026-10-28

- Keep every Meadow level at the same slower pace.
- Bring Moon dragon segments together, turn its head with steering and fade every skin smoothly when a life is lost.
- Buy Mountains for 20 Dew and play its levels without finishing earlier stages.
- Show friends' pictures and Wurm skins, with the default worm when no skin is selected.
- Save alias display capitals directly and show when the leaderboard is loading.
- Keep the skin shop minimal and hide prices and unlock requirements for owned skins.

## [0.2.17] - 2026-10-28

- Explore easier Meadow gardens with wider routes and landscape layouts inspired by their portrait versions.
- Start with 20 enemy-free levels, short apple goals and only occasional simple patrols afterward.
- Learn matching portal rings on level 10 and revisit them in five later Meadow puzzles, with clear exits and a translated hint.
- Keep personal editor layouts, saved progress and every level's clear starting area.

## [0.2.16] - 2026-10-28

- Start the next level from a dedicated preview dialog when you are ready.
- Play at a gentler pace while keeping the same scoring and level progression.
- Send and accept friend requests reliably and see friends' chosen classic or abstract pictures.
- Choose larger Profile pictures, with Avatar temporarily hidden and Material controls throughout.
- Keep storage usage and storage plans out of the game's Profile and Dew pages.
- Buy the distinctive Moon dragon skin for 50 Dew; owned skins restore across devices.
- Claim Winter cheer for free during December 2026 and keep it afterward.
- See Apfelwurm's original slimmer appearance in the skin shop and equipped skins on the leaderboard.
- Read translated Start level and Volume labels in every supported language.

## [0.2.15] - 2026-10-28

- Preview each next level with a dimmed board and press Start level when you are ready.
- Start every level with a clear entrance and room to turn on mobile.
- See the app version in Settings.
- Load your saved account alias across devices and manage your account directly in Profile.
- Use Android Back to navigate inside the app.
- Choose your Profile picture in a modal and open Friends from the same shared Profile.
- Open Leaderboard and Dew directly from the title and return there with Back.
- Choose the shared theme, accent and widget appearance options.
- Adjust the sound volume from the dropdown immediately left of Pause.

## [0.2.14] - 2026-10-28

- Include the latest saved Meadow layouts for levels 3, 13 and 35.

## [0.2.13] - 2026-10-28

- Play the updated editor-made campaign layouts, including readable YUM hedges in level 14.
- Paint connected water with a continuous surface and shorelines only along its outside edges.
- Choose a level or brush without accidentally painting the board; click or drag on the board to paint.

## [0.2.12] - 2026-10-28

- Download the Google Play edition as a separate `-gplay.apk`. The standard and F-Droid APKs exclude Google libraries and keep Monero top-ups.

## [0.2.11] - 2026-10-28

- Buy a small 10 Dew pack in the Google Play edition and see each larger pack’s savings per Dew.

## [0.2.10] - 2026-10-28

- Keep signed-in progress and unfinished runs after closing or updating Apfelwurm inside Arcade and Breeze.
- Restore earned unlocks from older account saves without changing completed levels or the current run.
- Give Apfelwurm its own Android launcher icon.

## [0.2.9] - 2026-10-27

- More portal rooms in the mountains: five more boards have a walled corner room whose doorway closes, so a ring is the only way in, and boards there that bring portals use their room. Seven of the last twenty boards now have a portal room.

## [0.2.8] - 2026-10-27

- After the meadow, a new idea arrives every few dozen levels and keeps coming back: squirrels that dash and sit from level 45, hedgehogs that curl into a spiky ball as you come close from 85, keys that open a gate from 101, frogs that hop two tiles from 125, switch stones that open and close a gate from 141, rolling stones from 165 and portal rooms, reached only through a ring, from 181.
- Each new idea takes every other board for ten levels. After that, the ideas you have met take turns, with no more than two plain boards in a row.
- A gate closes a doorway up to four tiles wide. Its key opens it for good and is worth 2 points; a switch stone flips it each time you arrive on it. Boards with a gate or a portal room score more.
- New pictures for the squirrel, hedgehog, frog, rolling stone, key, switch stone and gate.

## [0.2.7] - 2026-10-27

- On the desktop, Play starts right away with mouse steering; the keyboard always works, and Pause still switches to the direction pad.
- wurm.waozi.xyz opens faster with a much lighter loading picture.

## [0.2.6] - 2026-10-27

- Glowing portals arrive from level 61: first on a few boards, then more often, with two pairs late in the mountains. Steer into one ring to come out of its partner, keeping your direction. Each ring stands in open ground, so you can always go around it.
- See your best run on the Profile leaderboard: the furthest level you reached and your highest score, as separate Level and Score columns ranked against your friends.
- Sign in once for every waozi.xyz site: a profile signed in on Arcade, Dew or here is used by the others in the same browser.
- Buy Dew inside the Google Play version through Google Play, priced in your own currency. The direct download and F-Droid versions keep buying Dew with Monero.
- The privacy page explains Google Play purchases and how to delete your account.

## [0.2.5] - 2026-10-27

- Score more on harder boards: each level's apples are worth one to nine points by how many creatures roam it, how many apples it asks for and how tight its walls are. Extra lives still come about every 33 apples.
- The Profile always opens. If it cannot start on this device, it says why instead of doing nothing, and a saved account key that cannot be read is kept aside.

## [0.2.4] - 2026-10-27

- Play on the whole page at wurm.waozi.xyz, without a title bar above the game.

## [0.2.3] - 2026-10-27

- Top up in the Profile opens dew.waozi.xyz, where you can buy Dew with Monero in any amount or with almost any other coin.

## [0.2.2] - 2026-10-27

- Set an account alias with capitals, an @ or spaces; a taken alias now says so.

## [0.2.1] - 2026-10-26

- Use Arcade or Inner Breeze's Profile, Dew and navigation when playing inside them, without duplicate title controls or an extra Back button.
- Open the shared Profile reliably from the skin shop's sign-in button.

## [0.2.0] - 2026-10-26

- Play with softer Dusk, Forest and Sage themes, with saved sound and control settings.
- See a continuous painted meadow instead of a repeating grass grid, and clear Profile and Dew icons on the title.
- Sign in through the shared Profile to sync completed levels, playtime, settings and your chosen character across devices.
- Browse the skin shop from the title beside Profile and your Dew balance. Mint, Berry and Rose cost 10, 20 and 30 Dew, with confirmation before buying.
- Earn Night owl after five hours of active play, Golden apple by reaching level 40, and Explorer by visiting waozi.xyz. Purchased skins belong to your account.
- Unlock all 200 levels by playing. The mobile selector shows large previews for unlocked levels and only a lock for later ones. Dew is used for optional cosmetics.

## [0.1.8] - 2026-10-26

- Level previews now appear only after you unlock them.

## [0.1.7] - 2026-10-26

- See a glowing touch guide follow your finger while swipe steering.
- Steer with a larger direction pad, with more space from the edges in portrait and landscape.

## [0.1.6] - 2026-10-26

- Try again after game over starts the furthest unlocked level with three lives and a fresh score.
- Choose level from the title to browse all five landscapes, preview each board and replay any unlocked level. Future levels remain locked until you reach them.
- Use Escape to pause or go back in the browser without stopping the game.

## [0.1.5] - 2026-10-26

- Continue from the furthest level unlocked on this device with three lives and a fresh score. Progress saves after every completed level and survives closing the game or a game over.
- Play from start for a full run, carrying score and lives between levels without erasing unlocked progress.
- Keep levels reached in existing saves available through Continue.

## [0.1.4] - 2026-10-25

- Press Play and go straight into the game: no stage or level select. Play every level in order through all five landscapes, earning lives as your score grows; a game over starts again from level 1.
- Continue your run from the start of the level you reached; existing stage progress continues from your first uncleared level.

## [0.1.3] - 2026-10-25

- Play the complete game in your browser at wurm.waozi.xyz, with progress and personal levels saved on your device.

- Explore 200 distinct levels inspired by the original Worm game, with 40 challenges in each landscape and more demanding encounters as the journey climbs.
- Meet wandering fire, bouncing patrols and chasing enemies among original-inspired rooms, spirals, islands and mountain passes.
- Unlock each landscape by completing its 40 levels, then return to any unlocked stage or level from Your journey.
- Choose swipe steering or a direction pad on first play, remember that choice and change it from Pause.
- Learn at a gentler pace in the opening Meadow levels before reaching the original speed.
- Edit and playtest independent Landscape and Portrait layouts; start missing portrait boards from a best guess, with clear gate approaches and a separate portrait level 2.
- Browse all 200 boards in the editor while keeping edits from the earlier campaign separate.

## [0.1.2] - 2026-10-25

- Travel through all 66 levels from Meadow through deciduous Leafwood, coniferous Pinewood and Lake to the Mountains, with distinct terrain and challenges throughout.
- Turn as your finger moves while touching the board, and make successive corners without lifting.
- Browse and edit every landscape while keeping existing personal level edits.
- Hear continuous acoustic music across landscape changes, with smoother looping and playback on slower phones.

## [0.1.1] - 2026-10-25

- Download Apfelwurm separately from Arcade and play the same Garden and Forest campaign.
- Keep portable level-editor changes in the game's private saves and return to Arcade from the title.

## [0.1.0] - 2026-10-25

- Play 66 distinct Garden and Forest challenges, with five apples in the opening levels and a gentler level 2.
- Meet a friendly orange worm in a detailed garden title, with one large Play button and artwork composed for portrait and landscape.
- Follow a slimmer worm with a mouth that faces its movement, continuous forest walls, clear solid obstacles and stone gate posts.
- See remaining lives as hearts, with game over stopping at zero lives.
- Use large touch controls and readable pause, game-over and completion cards on phones.
- Download signed Android APKs for both ARM architectures, with standard and F-Droid-style filenames.
