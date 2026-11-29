// Wurm application composition shared by its native and portable hosts.
import { Box } from "kryon/tsx/box";
import { Button } from "kryon/tsx/button";
import { Carousel } from "kryon/tsx/carousel";
import { DirectionPad } from "kryon/tsx/direction_pad";
import { Image } from "kryon/tsx/image";
import { SwipeArea, SwipeFeedback } from "kryon/tsx/joystick";
import { DismissibleOverlay, Popup } from "kryon/tsx/overlay";
import { Scroll } from "kryon/tsx/scroll";
import { Slider } from "kryon/tsx/slider";
import { SvgIcon } from "kryon/tsx/svg_icon";
import { Text } from "kryon/tsx/text";
import { TextField } from "kryon/tsx/text_field";
import * as NativeCarousel from "kryon/carousel";
import { ButtonEmphasis, ButtonTone, ControlSize } from "kryon/control_props";
import * as NativeDirectionPad from "kryon/direction_pad";
import { Color } from "kryon/drawing_props";
import { Rectangle } from "kryon/geometry";
import * as NativeImage from "kryon/image";
import * as NativeInput from "kryon/input_protocol";
import * as NativeJoystick from "kryon/joystick";
import * as NativeScroll from "kryon/scroll";
import { Session } from "kryon/session";
import * as NativeText from "kryon/text";
import { TextAlign } from "kryon/text_align";
import { End, TreePushScope } from "kryon/tree";
import * as ShopModel from "entity/game_shop";
import * as Collections from "entity/level_collections";
import * as AppleIcon from "mingcute/mingcute_filled_apple_fruit";
import * as DewIcon from "mingcute/mingcute_filled_drop";
import * as FingerSwipe from "mingcute/mingcute_filled_finger_swipe";
import * as HeartIcon from "mingcute/mingcute_filled_heart";
import * as StarIcon from "mingcute/mingcute_filled_star";
import * as Account from "account";
import * as App from "app";
import * as Appearance from "appearance";
import * as Custom from "custom_levels";
import * as Game from "game";
import * as Sharing from "level_sharing";
import * as Locale from "localization";
import * as Local from "multiplayer";
import * as Own from "own_levels";
import * as Portal from "portal";
import * as PortalStore from "portal_store";
import * as Progress from "progress";
import * as Rewards from "rewards";
import * as Wardrobe from "wardrobe";

function RewardIcon(session: Session, key: u64, bounds: Rectangle, cell: s32, label: string): void {
    <Image
        session={session}
        props={{
            key: key,
            asset_path: App.RewardIconsPath(),
            bounds: bounds,
            source: { x: float32(cell) * 256.0, y: 0.0, width: 256.0, height: 256.0 },
            fit: NativeImage.ImageFit.ImageFitContain,
            smooth: true,
            alt_text: label.count > 0n ? Locale.Text(label) : ""
        }}
    />;
}

function RewardChest(session: Session, bounds: Rectangle): void {
    const ready = Rewards.ClaimReady();
    let chest = bounds;
    if (ready) {
        const bob = App.RewardBob();
        chest.y = chest.y + bob;
        <Box
            session={session}
            props={{
                key: u64(28008),
                bounds: { x: chest.x + 4.0, y: chest.y + 6.0, width: chest.width - 8.0, height: chest.height - 8.0 },
                fill: { r: 255n, g: 214n, b: 102n, a: 90n },
                radius: chest.width / 2.0
            }}
        />;
    }
    RewardIcon(session, u64(28009), chest, ready ? s32(1) : s32(0), "Daily rewards");
    let chest_pressed = (
        <Button
            session={session}
            props={{
                key: u64(28006),
                bounds: bounds,
                label: Locale.Text("Daily rewards"),
                invisible: true
            }}
        />
    );
    if (chest_pressed) {
        App.TitleOpenRewards();
    }
    if (ready) {
        <Box
            session={session}
            props={{
                key: u64(28007),
                bounds: { x: chest.x + chest.width - 22.0, y: chest.y + 4.0, width: 18.0, height: 18.0 },
                fill: { r: 236n, g: 72n, b: 60n, a: 255n },
                border: { r: 255n, g: 255n, b: 255n, a: 255n },
                radius: 9.0
            }}
        />;
    }
}

// An amount with its currency's picture: a coin or a Dew drop. It uses
// key and key + 1.
function Amount(session: Session, key: u64, bounds: Rectangle, dew: boolean, text: string, size: s32, centre: boolean): void {
    const icon = float32(size) * 1.3;
    let x = bounds.x;
    if (centre) {
        x += (bounds.width - App.AmountWidth(text, size)) / 2.0;
    }
    const top = bounds.y + (bounds.height - icon) / 2.0;
    RewardIcon(session, key, { x: x, y: top, width: icon, height: icon }, dew ? s32(3) : s32(2), dew ? "Dew" : "Coins");
    <Text
        session={session}
        props={{
            key: key + 1n,
            bounds: { x: x + icon + 4.0, y: bounds.y, width: bounds.x + bounds.width - x - icon - 4.0, height: bounds.height },
            text: text,
            size: size,
            vertical_align: TextAlign.TextAlignCenter,
            wrap: NativeText.Wrap.TextWrapNone
        }}
    />;
}

function TitleIcon(session: Session, key: u64, bounds: Rectangle, cell: s32, label: string): boolean {
    <Image
        session={session}
        props={{
            key: key + 100n,
            asset_path: App.TitleIconsPath(),
            bounds: bounds,
            source: { x: float32(cell) * 256.0, y: 0.0, width: 256.0, height: 256.0 },
            fit: NativeImage.ImageFit.ImageFitContain,
            smooth: true
        }}
    />;
    return (
        <Button
            session={session}
            props={{
                key: key,
                bounds: bounds,
                label: Locale.Text(label),
                invisible: true
            }}
        />
    );
}

// The shop's stall with the wallet beside it: coins, then Dew below.
function TitleShop(session: Session, bounds: Rectangle): void {
    RewardIcon(session, u64(28010), bounds, s32(4), "");
    const coins = App.TitleCoinsText();
    let dew = "";
    if (App.TitleShowsDew()) {
        dew = App.DewText();
    }
    let pill_width = App.AmountWidth(coins, s32(15));
    if (App.AmountWidth(dew, s32(15)) > pill_width) {
        pill_width = App.AmountWidth(dew, s32(15));
    }
    pill_width += 20.0;
    const rows: float32 = dew.count > 0n ? 2.0 : 1.0;
    const pill: Rectangle = {
        x: bounds.x + bounds.width - 4.0,
        y: bounds.y + bounds.height / 2.0 - 15.0 * rows - 2.0 * (rows - 1.0),
        width: pill_width,
        height: 30.0
    };
    <Box
        session={session}
        props={{
            key: u64(28011),
            bounds: pill,
            fill: Appearance.Surface(),
            border: Appearance.Border(),
            radius: 15.0
        }}
    />;
    Amount(session, u64(28012), { x: pill.x + 6.0, y: pill.y + 3.0, width: pill.width - 8.0, height: 24.0 }, false, coins, s32(15), false);
    if (dew.count > 0n) {
        const wallet: Rectangle = { x: pill.x, y: pill.y + 34.0, width: pill_width, height: 30.0 };
        <Box
            session={session}
            props={{
                key: u64(28014),
                bounds: wallet,
                fill: Appearance.Surface(),
                border: Appearance.Border(),
                radius: 15.0
            }}
        />;
        Amount(session, u64(28015), { x: wallet.x + 6.0, y: wallet.y + 3.0, width: wallet.width - 8.0, height: 24.0 }, true, dew, s32(15), false);
    }
    let shop_pressed = (
        <Button
            session={session}
            props={{
                key: u64(28000),
                bounds: { x: bounds.x, y: bounds.y, width: pill.x + pill_width - bounds.x, height: bounds.height },
                label: Locale.Text("Shop"),
                invisible: true
            }}
        />
    );
    if (shop_pressed) {
        App.OpenShop();
    }
}

function TitleActions(session: Session, area: Rectangle): void {
    const right = area.x + area.width - 12.0;
    const top = area.y + 12.0;
    // Painted icons float on the title like the chest, a little smaller on phones.
    const size: float32 = area.width < 600.0 ? 56.0 : 76.0;
    const icon: float32 = area.width < 600.0 ? 48.0 : 60.0;
    const portal = App.PortalEdition();
    const next_to_settings = right - icon * 2.0 - 8.0;
    if (App.TitleShowsAccounts()) {
        if (!portal) { App.TitleDewFrame(); }
        const profile_x = portal ? next_to_settings : next_to_settings - icon - 8.0;
        if (TitleIcon(session, u64(28002), { x: profile_x, y: top, width: icon, height: icon }, s32(2), "Profile")) {
            App.TitleOpenProfile();
        }
        if (!portal && TitleIcon(session, u64(28004), { x: next_to_settings, y: top, width: icon, height: icon }, s32(1), "Leaderboard")) {
            Account.OpenLeaderboard();
        }
    }
    if (TitleIcon(session, u64(28003), { x: right - icon, y: top, width: icon, height: icon }, s32(0), "Settings")) {
        App.TitleOpenSettings();
    }
    if (App.TitleShowsSaveWarning()) {
        <Text
            session={session}
            props={{
                key: u64(28005),
                bounds: { x: area.x + 16.0, y: area.y + 12.0, width: area.width - 180.0, height: 24.0 },
                text: Locale.Text("Progress is kept only until this page closes."),
                size: s32(15),
                align: TextAlign.TextAlignCenter,
                wrap: NativeText.Wrap.TextWrapNone
            }}
        />;
    }
    TitleShop(session, { x: area.x + 12.0, y: top, width: size, height: size });
    RewardChest(session, { x: area.x + 12.0, y: top + size + 10.0, width: size, height: size });
}

function DrawCardShadow(session: Session, key: u64, bounds: Rectangle, radius: float32, look: App.JourneyLook): void {
    <Box
        session={session}
        props={{
            key: key,
            bounds: { x: bounds.x + 3.0, y: bounds.y + 5.0, width: bounds.width, height: bounds.height },
            fill: look.shadow,
            radius: radius
        }}
    />;
}

// Return 1 for Play, 2 for Continue, 3 for stages, 4 for the editor.
export function TitleScreen(session: Session, area: Rectangle, key: s32, play_button: boolean = true): s32 {
    const portrait = area.height > area.width;
    const artwork = App.TitleArtworkPath(portrait);
    let source: Rectangle = {};
    // Wide landscape crops the lower grass first, preserving the logo.
    if (!portrait && area.width > area.height * 1.6) {
        source = { x: 0.0, y: 0.0, width: 1536.0, height: 1536.0 * area.height / area.width };
    }
    <Box
        session={session}
        props={{
            key: u64(800),
            bounds: area,
            fill: { r: 34n, g: 66n, b: 39n, a: 255n }
        }}
    />;
    <Image
        session={session}
        props={{
            key: u64(801),
            asset_path: artwork,
            bounds: area,
            source: source,
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            alt_text: "Apfelwurm: a cheerful worm and an apple, from the garden into the forest"
        }}
    />;
    <Box
        session={session}
        props={{
            key: u64(803),
            bounds: area,
            fill: Appearance.ArtworkShade()
        }}
    />;
    // The artwork keeps this lower strip clear for the real interactive button.
    <Box
        session={session}
        props={{
            key: u64(802),
            bounds: { x: area.x, y: area.y + area.height - 140.0, width: area.width, height: 140.0 },
            fill: { r: 20n, g: 47n, b: 22n, a: 0n },
            fill_bottom: { r: 20n, g: 47n, b: 22n, a: 170n },
            has_fill_bottom: true
        }}
    />;
    if (!play_button) {
        return 0n;
    }
    const title_look = App.JourneyLookFor(s32(0));
    let deck: Rectangle = { x: area.x + 14.0, y: area.y + area.height - 150.0, width: area.width - 28.0, height: 142.0 };
    if (deck.width > 560.0) {
        deck.x = area.x + (area.width - 560.0) / 2.0;
        deck.width = 560.0;
    }
    DrawCardShadow(session, u64(850), deck, 24.0, title_look);
    <Box
        session={session}
        props={{
            key: u64(851),
            bounds: deck,
            fill: { r: title_look.canvas_bottom.r, g: title_look.canvas_bottom.g, b: title_look.canvas_bottom.b, a: 210n },
            border: { r: title_look.paper.r, g: title_look.paper.g, b: title_look.paper.b, a: 160n },
            radius: 24.0
        }}
    />;
    for (let marker: s32 = s32(0); marker < s32(5); marker += s32(1)) {
        const marker_look = App.JourneyLookFor(marker);
        <Box
            session={session}
            props={{
                key: u64(s32(852) + marker),
                bounds: { x: deck.x + deck.width / 2.0 - 34.0 + float32(marker) * 17.0, y: deck.y + 7.0, width: 9.0, height: 9.0 },
                fill: marker_look.detail,
                radius: 4.5
            }}
        />;
    }
    Progress.Load();
    TitleActions(session, area);
    let footer_width = (area.width - 36.0) / 2.0;
    if (footer_width > 150.0) {
        footer_width = 150.0;
    }
    const footer_x = area.x + (area.width - footer_width * 2.0 - 12.0) / 2.0;
    let stages_pressed = (
        <Button
            session={session}
            props={{
                key: u64(810),
                bounds: { x: footer_x, y: area.y + area.height - 56.0, width: footer_width, height: 40.0 },
                label: Locale.Text("Stages"),
                pill: true,
                tone: ButtonTone.ButtonToneNeutral,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    );
    if (stages_pressed || key === s32(76) || key === s32(108)) {
        return 3n;
    }
    let editor_pressed = (
        <Button
            session={session}
            props={{
                key: u64(811),
                bounds: { x: footer_x + footer_width + 12.0, y: area.y + area.height - 56.0, width: footer_width, height: 40.0 },
                label: Locale.Text("Level editor"),
                pill: true,
                tone: ButtonTone.ButtonToneNeutral,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    );
    if (editor_pressed) {
        return 4n;
    }
    let width = area.width - 48.0;
    if (width > 280.0) {
        width = 280.0;
    }
    // One main button: Continue at the furthest level reached, or Play.
    const label = App.TitlePlayLabel();
    let play_pressed = (
        <Button
            session={session}
            props={{
                key: u64(809),
                bounds: { x: area.x + (area.width - width) / 2.0, y: area.y + area.height - 128.0, width: width, height: 60.0 },
                label: label,
                class_name: s32(13),
                icon_shape: "F:M8 5L19 12L8 19Z",
                pill: true,
                size: ControlSize.ControlSizeLarge,
                tone: ButtonTone.ButtonToneSuccess,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    );
    if (play_pressed || key === NativeInput.KeyEnter || key === s32(32) || key === s32(67) || key === s32(99)) {
        return Progress.unlocked > s32(0) ? 2n : 1n;
    }
    return 0n;
}

function GameText(session: Session, key: u64, text: string, bounds: Rectangle, size: s32,
        muted: boolean = false, centre: boolean = false): void {
    <Text
        session={session}
        props={{
            key: key,
            bounds: bounds,
            text: Locale.Text(text),
            size: size,
            class_name: muted ? s32(2) : s32(0),
            align: centre ? TextAlign.TextAlignCenter : TextAlign.TextAlignStart,
            wrap: NativeText.Wrap.TextWrapNone
        }}
    />;
}

function SettingsJourneyHeading(session: Session, key: u64, area: Rectangle, stage: s32): void {
    const look = App.JourneyLookFor(stage);
    <Box
        session={session}
        props={{
            key: key,
            bounds: area,
            fill: look.canvas,
            fill_bottom: look.canvas_bottom,
            has_fill_bottom: true
        }}
    />;
    let art_height = area.height * 0.43;
    if (art_height < 150.0) { art_height = 150.0; }
    if (art_height > 310.0) { art_height = 310.0; }
    <Image
        session={session}
        props={{
            key: key + 1n,
            bounds: { x: area.x, y: area.y, width: area.width, height: art_height },
            asset_path: App.SettingsCoversPath(),
            source: { x: 0.0, y: float32(stage) * App.SettingsCoverHeight(), width: 960.0, height: App.SettingsCoverHeight() },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            tint: u32(0xffffffb8),
            alt_text: App.SettingsStageName(stage)
        }}
    />;
    <Box
        session={session}
        props={{
            key: key + 2n,
            bounds: { x: area.x, y: area.y, width: area.width, height: art_height + 2.0 },
            fill: { r: look.canvas.r, g: look.canvas.g, b: look.canvas.b, a: 16n },
            fill_bottom: look.canvas,
            has_fill_bottom: true
        }}
    />;
    for (let marker: s32 = s32(0); marker < s32(6); marker += s32(1)) {
        const size: float32 = 8.0 + float32(marker % s32(2)) * 3.0;
        const stone_x: float32 = area.x + 20.0 + float32(marker) * 26.0;
        const stone_y: float32 = area.y + art_height + 16.0;
        <Box
            session={session}
            props={{
                key: u64(s32(9000) + marker),
                bounds: { x: stone_x, y: stone_y, width: size, height: size },
                fill: look.detail,
                radius: size / 2.0
            }}
        />;
    }
}

function JourneyPage(session: Session, key: u64, area: Rectangle, stage: s32): void {
    const look = App.JourneyLookFor(stage);
    <Box
        session={session}
        props={{
            key: key,
            bounds: area,
            fill: look.canvas,
            fill_bottom: look.canvas_bottom,
            has_fill_bottom: true
        }}
    />;
    let art_height = area.height * 0.43;
    if (art_height < 150.0) { art_height = 150.0; }
    if (art_height > 310.0) { art_height = 310.0; }
    <Image
        session={session}
        props={{
            key: key + 1n,
            bounds: { x: area.x, y: area.y, width: area.width, height: art_height },
            asset_path: App.SettingsCoversPath(),
            source: { x: 0.0, y: float32(stage) * App.SettingsCoverHeight(), width: 960.0, height: App.SettingsCoverHeight() },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            tint: u32(0xffffffb8),
            alt_text: App.SettingsStageName(stage)
        }}
    />;
    <Box
        session={session}
        props={{
            key: key + 2n,
            bounds: { x: area.x, y: area.y, width: area.width, height: art_height + 2.0 },
            fill: { r: look.canvas.r, g: look.canvas.g, b: look.canvas.b, a: 16n },
            fill_bottom: look.canvas,
            has_fill_bottom: true
        }}
    />;
    for (let marker: s32 = s32(0); marker < s32(6); marker += s32(1)) {
        const size: float32 = 8.0 + float32(marker % s32(2)) * 3.0;
        const stone_x = area.x + area.width * (0.10 + float32(marker) * 0.17) - size / 2.0;
        const stone_y = area.y + area.height - 30.0 - float32(marker % s32(2)) * 8.0;
        <Box
            session={session}
            props={{
                key: key + 10n + u64(marker),
                bounds: { x: stone_x, y: stone_y, width: size, height: size },
                fill: { r: look.paper_soft.r, g: look.paper_soft.g, b: look.paper_soft.b, a: 72n },
                radius: size / 2.0
            }}
        />;
    }
}

// The stage cards: one landscape per campaign chapter, authored TSX.
export function StageListScreen(session: Session, area: Rectangle): void {
    const backdrop_stage = App.StageOfUnlocked();
    const backdrop_look = App.JourneyLookFor(backdrop_stage);
    JourneyPage(session, u64(510000), area, backdrop_stage);
    const header: Rectangle = { x: area.x + 8.0, y: area.y + 8.0, width: area.width - 16.0, height: 56.0 };
    DrawCardShadow(session, u64(510020), header, 16.0, backdrop_look);
    <Box
        session={session}
        props={{
            key: u64(510021),
            bounds: header,
            fill: Appearance.Surface(),
            border: backdrop_look.accent,
            radius: 16.0
        }}
    />;
    const back = (
        <Button
            session={session}
            props={{
                key: u64(26101),
                bounds: { x: area.x + 12.0, y: area.y + 12.0, width: 88.0, height: 48.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    );
    if (back) { App.StageListOpenStages(); return; }
    GameText(session, u64(26102), "Stages", { x: area.x + 112.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 }, s32(24));
    const grid: Rectangle = { x: area.x + 12.0, y: area.y + 72.0, width: area.width - 24.0, height: area.height - 84.0 };
    const columns: s32 = grid.width >= 980.0 ? s32(2) : s32(1);
    let card_width = (grid.width - float32(columns - s32(1)) * 14.0) / float32(columns);
    if (card_width > 620.0) { card_width = 620.0; }
    const left = grid.x + (grid.width - card_width * float32(columns) - float32(columns - s32(1)) * 14.0) / 2.0;
    const card_height = (card_width - 12.0) / 3.0 + 104.0;
    const stage_count = App.StageListStageCount();
    const rows = (stage_count + columns - s32(1)) / columns;
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(26103),
            bounds: grid,
            content_height: s32(float32(rows) * (card_height + 14.0)),
            scroll_offset: App.StageListScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            const furthest = App.StageListFurthest();
            for (let index = s32(0); index < stage_count; index += s32(1)) {
                const stage = index;
                const key = u64(26110) + u64(index) * u64(16);
                const bounds: Rectangle = {
                    x: left + float32(index % columns) * (card_width + 14.0),
                    y: view.content.y + float32(index / columns) * (card_height + 14.0),
                    width: card_width,
                    height: card_height
                };
                const open = App.StageListStageOpen(stage);
                const current = open && stage === furthest;
                const look = App.JourneyLookFor(stage);
                const picture: Rectangle = {
                    x: bounds.x + 6.0,
                    y: bounds.y + 6.0,
                    width: card_width - 12.0,
                    height: (card_width - 12.0) / 3.0
                };
                DrawCardShadow(session, key + u64(100000), bounds, 18.0, look);
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(), border: current ? look.detail : look.accent_dark, radius: 18.0 }}/>;
                <Box session={session} props={{ key: key, bounds: picture, fill: look.accent, radius: 3.0 }}/>;
                const press = (
                    <Button session={session} props={{ key: key + 1n, bounds: bounds,
                        label: Locale.Text(open ? App.StageListStageName(stage) : "Locked"), disabled: !open,
                        invisible: true }}/>
                );
                if (press) { App.StageListChoose(stage); }
                <Image session={session} props={{ key: key + 2n, bounds: picture,
                    asset_path: App.StageListCoverPath(),
                    source: { x: 0.0, y: float32(stage) * App.StageListCoverHeight(), width: 960.0, height: App.StageListCoverHeight() },
                    fit: NativeImage.ImageFit.ImageFitCover, smooth: true, radius: 13.0,
                    tint: open ? u32(0xffffffff) : u32(0x6a6a6aff), alt_text: App.StageListStageName(stage) }}/>;
                <Box session={session} props={{ key: key + 13n, bounds: picture,
                    border: { r: look.paper.r, g: look.paper.g, b: look.paper.b, a: 205n }, radius: 13.0 }}/>
                GameText(session, key + 4n, App.StageNumberText(stage),
                    { x: bounds.x + 16.0, y: picture.y + picture.height + 8.0, width: 90.0, height: 20.0 }, s32(13), true);
                GameText(session, key + 5n, App.StageListStageName(stage),
                    { x: bounds.x + 16.0, y: picture.y + picture.height + 26.0, width: card_width - 132.0, height: 28.0 }, s32(21));
                if (!open) {
                    <SvgIcon session={session} props={{ bounds: { x: picture.x + (picture.width - 40.0) / 2.0,
                        y: picture.y + (picture.height - 40.0) / 2.0 - 12.0, width: 40.0, height: 40.0 },
                        shape: App.StageListLockShape(), color: { r: 255n, g: 255n, b: 255n, a: 235n }}}/>;
                } else if (stage === s32(4) && !App.StageListUnlockAll() && !App.StageListMountainsOwned()) {
                    const price: Rectangle = { x: picture.x + picture.width - 112.0, y: picture.y + 10.0, width: 100.0, height: 34.0 };
                    <Box session={session} props={{ key: key + 6n, bounds: price, fill: Appearance.Surface(), radius: 17.0 }}/>;
                    if (App.StageListCrazyGamesShop()) {
                        GameText(session, key + 7n, "Shop", price, s32(16), false, true);
                    } else {
                        Amount(session, key + 7n, { x: price.x + 6.0, y: price.y + 3.0, width: price.width - 12.0, height: 28.0 }, true, "20", s32(16), true);
                    }
                }
                const total = App.StageListStageLevels(stage);
                const done = App.StageListStageCompleted(stage);
                GameText(session, key + 10n, !open ? "Locked" : done === total ? "Completed" : "Finished levels",
                    { x: bounds.x + card_width - 116.0, y: picture.y + picture.height + 8.0, width: 100.0, height: 20.0 }, s32(13), true);
                GameText(session, key + 11n, App.StageCountText(done, total),
                    { x: bounds.x + card_width - 116.0, y: picture.y + picture.height + 28.0, width: 100.0, height: 24.0 }, s32(18));
                const bar: Rectangle = { x: bounds.x + 16.0, y: bounds.y + card_height - 22.0, width: card_width - 32.0, height: 10.0 };
                <Box session={session} props={{ key: key + 8n, bounds: bar, fill: Appearance.Canvas(), border: Appearance.Border(), radius: 5.0 }}/>;
                if (done > s32(0)) {
                    <Box session={session} props={{ key: key + 9n,
                        bounds: { x: bar.x, y: bar.y, width: bar.width * float32(done) / float32(total), height: bar.height },
                        fill: look.accent, radius: 5.0 }}/>;
                }
            }
        }
    });
    App.StageListScrollSet(scrolled.scroll_offset);
}

// Chapter level cards: locked rows show the lock; open rows show the map.
export function LevelsScreen(session: Session, area: Rectangle, now: s64): void {
    const chapter = App.LevelChapterGet();
    if (chapter < s32(0)) { StageListScreen(session, area); return; }
    const look = App.JourneyLookFor(chapter);
    JourneyPage(session, u64(540000), area, chapter);
    const header: Rectangle = { x: area.x + 8.0, y: area.y + 8.0, width: area.width - 16.0, height: 116.0 };
    DrawCardShadow(session, u64(540020), header, 16.0, look);
    <Box
        session={session}
        props={{
            key: u64(540021),
            bounds: header,
            fill: Appearance.Surface(),
            border: look.accent,
            radius: 16.0
        }}
    />;
    const back = (
        <Button
            session={session}
            props={{
                key: u64(26001),
                bounds: { x: area.x + 12.0, y: area.y + 12.0, width: 88.0, height: 48.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    );
    if (back) { App.LevelsBack(); return; }
    GameText(session, u64(26002), "Choose level", { x: area.x + 112.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 }, s32(24));
    const prev = (
        <Button
            session={session}
            props={{
                key: u64(26003),
                bounds: { x: area.x + 12.0, y: area.y + 72.0, width: 48.0, height: 48.0 },
                label: Locale.Text("Previous landscape"),
                icon_only: true,
                icon_shape: "S2rr:M15 6L9 12L15 18",
                disabled: chapter === s32(0)
            }}
        />
    );
    if (prev) { App.LevelChapterStep(s32(-1)); }
    const next = (
        <Button
            session={session}
            props={{
                key: u64(26004),
                bounds: { x: area.x + area.width - 60.0, y: area.y + 72.0, width: 48.0, height: 48.0 },
                label: Locale.Text("Next landscape"),
                icon_only: true,
                icon_shape: "S2rr:M9 6L15 12L9 18",
                disabled: chapter === App.StageListStageCount() - s32(1)
            }}
        />
    );
    if (next) { App.LevelChapterStep(s32(1)); }
    GameText(session, u64(26005), App.StageListStageName(chapter),
        { x: area.x + 68.0, y: area.y + 72.0, width: area.width - 136.0, height: 26.0 }, s32(20), false, true);
    if (chapter !== s32(4) && !App.StageListUnlockAll()) {
        GameText(session, u64(26006), "Finish levels to unlock more",
            { x: area.x + 64.0, y: area.y + 100.0, width: area.width - 128.0, height: 20.0 }, s32(12), true, true);
    }
    const grid: Rectangle = { x: area.x + 12.0, y: area.y + 132.0, width: area.width - 24.0, height: area.height - 144.0 };
    if (chapter === s32(4) && !App.StageListUnlockAll() && !App.StageListMountainsOwned()) {
        if (App.StageListCrazyGamesShop()) { App.LevelsOpenShopStages(); return; }
        const cover: Rectangle = { x: grid.x, y: grid.y, width: grid.width, height: grid.height - 64.0 };
        <Image session={session} props={{ key: u64(26008), asset_path: App.StageListCoverPath(), bounds: cover,
            source: { x: 0.0, y: 4.0 * App.StageListCoverHeight(), width: 960.0, height: App.StageListCoverHeight() },
            fit: NativeImage.ImageFit.ImageFitCover, smooth: true, radius: 16.0, alt_text: Locale.Text("Mountains") }}/>;
        const pending = App.LevelsMountainsPending();
        const signin = App.LevelsMountainsSignin();
        if (App.LevelsMountainsConfirmGet()) {
            const confirm = (
                <Button session={session} props={{ key: u64(26009), bounds: { x: grid.x, y: grid.y + grid.height - 52.0, width: grid.width * 0.5 - 6.0, height: 44.0 },
                    label: Locale.Text(signin ? "Sign in" : pending ? "Please wait…" : "Confirm purchase"), disabled: pending && !signin }}/>
            );
            if (confirm) {
                if (signin) { App.TitleOpenProfile(); } else { App.LevelsMountainsBuy(); }
            }
            const cancel = (
                <Button session={session} props={{ key: u64(26010), bounds: { x: grid.x + grid.width * 0.5 + 6.0, y: grid.y + grid.height - 52.0, width: grid.width * 0.5 - 6.0, height: 44.0 },
                    label: Locale.Text("Cancel"), disabled: pending }}/>
            );
            if (cancel) { App.LevelsMountainsConfirmSet(false); }
            GameText(session, u64(26011), "20 Dew", { x: grid.x + 12.0, y: grid.y + 12.0, width: grid.width - 24.0, height: 32.0 }, s32(24), false, true);
            if (App.LevelsMountainsFailed()) {
                GameText(session, u64(26012), "Purchase not confirmed. Check your Dew and retry.",
                    { x: grid.x + 12.0, y: grid.y + 52.0, width: grid.width - 24.0, height: 48.0 }, s32(12), true, true);
            }
        } else {
            const buy = (
                <Button session={session} props={{ key: u64(26009), bounds: { x: grid.x, y: grid.y + grid.height - 52.0, width: grid.width, height: 44.0 },
                    label: "20 Dew" }}/>
            );
            if (buy) { App.LevelsMountainsConfirmSet(true); }
        }
        App.LevelsPollReset();
        return;
    }
    const columns: s32 = grid.width < 560.0 ? s32(2) : grid.width < 900.0 ? s32(3) : s32(4);
    const width = (grid.width - 16.0 - float32(columns - s32(1)) * 12.0) / float32(columns);
    const height = (width - 16.0) * (App.LevelsPortrait() ? 4.0 / 3.0 : 0.75) + 44.0;
    const count = App.LevelsLevelCount(chapter);
    const rows = (count + columns - s32(1)) / columns;
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(26007),
            bounds: grid,
            content_height: s32(float32(rows) * (height + 10.0)),
            scroll_offset: App.LevelsScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let index = s32(0); index < count; index += s32(1)) {
                const level = App.LevelsLevelAt(chapter, index);
                const bounds: Rectangle = {
                    x: view.content.x + float32(index % columns) * (width + 12.0),
                    y: view.content.y + float32(index / columns) * (height + 10.0),
                    width: width,
                    height: height
                };
                const locked = !App.LevelsLevelAvailable(level);
                const current = level === App.LevelsUnlocked();
                const key = u64(27000) + u64(level) * u64(10);
                const label = App.LevelsLabel(level);
                const challenge_done = App.LevelsChallengeDone(level);
                DrawCardShadow(session, key + u64(100000), bounds, 14.0, look);
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(),
                    border: current ? look.detail : look.accent_dark, radius: 14.0 }}/>;
                <Box session={session} props={{ key: key + 9n,
                    bounds: { x: bounds.x + 6.0, y: bounds.y + 6.0, width: 4.0, height: bounds.height - 12.0 },
                    fill: current ? look.detail : look.accent, radius: 2.0 }}/>
                const press = (
                    <Button session={session} props={{ key: key + 1n, bounds: bounds, label: locked ? Locale.Text("Locked") : label,
                        detail: challenge_done ? Locale.Text("Challenge complete") : App.LevelsCompleted(level) ? Locale.Text("Completed") : "",
                        disabled: locked, invisible: true }}/>
                );
                if (press) { App.LevelsPlay(level, now); }
                if (locked) {
                    <SvgIcon session={session} props={{ bounds: { x: bounds.x + (width - 30.0) / 2.0,
                        y: bounds.y + (height - 30.0) / 2.0, width: 30.0, height: 30.0 },
                        shape: App.StageListLockShape(), color: Appearance.Border() }}/>;
                } else {
                    App.DrawLevelPreview(session, u64(56000000) + u64(level) * u64(2048),
                        { x: bounds.x + 8.0, y: bounds.y + 8.0, width: width - 16.0, height: height - 44.0 },
                        level, App.LevelsPortrait());
                    GameText(session, key + 3n, label, { x: bounds.x + 8.0, y: bounds.y + height - 30.0, width: width - 16.0, height: 22.0 }, s32(15), false, true);
                    if (challenge_done) {
                        <SvgIcon session={session} props={{ bounds: { x: bounds.x + 10.0, y: bounds.y + height - 29.0, width: 18.0, height: 18.0 },
                            shape: App.LevelsStarShape(), color: { r: 218n, g: 153n, b: 45n, a: 255n }}}/>;
                    }
                    if (App.LevelsCompleted(level)) {
                        <SvgIcon session={session} props={{ bounds: { x: bounds.x + width - 28.0, y: bounds.y + height - 29.0, width: 18.0, height: 18.0 },
                            shape: "S2rr:M5 12L10 17L20 6", color: look.detail }}/>;
                    }
                }
            }
        }
    });
    App.LevelsScrollSet(scrolled.scroll_offset);
}

function SettingsPageHeading(session: Session, area: Rectangle, title: string): void {
    const chapter = App.StageOfUnlocked();
    SettingsJourneyHeading(session, u64(280900), area, chapter);
    const look = App.JourneyLookFor(chapter);
    const heading: Rectangle = { x: area.x + 8.0, y: area.y + 8.0, width: area.width - 16.0, height: 58.0 };
    DrawCardShadow(session, u64(280990), heading, 16.0, look);
    <Box
        session={session}
        props={{
            key: u64(28100),
            bounds: heading,
            fill: Appearance.Surface(),
            border: look.detail,
            radius: 16.0
        }}
    />;
    <Box
        session={session}
        props={{
            key: u64(28103),
            bounds: { x: heading.x, y: heading.y + 13.0, width: 5.0, height: heading.height - 26.0 },
            fill: look.accent,
            radius: 3.0
        }}
    />;
    GameText(session, u64(28101), title, { x: area.x + 108.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 }, s32(24));
    const back = (
        <Button
            session={session}
            props={{
                key: u64(28102),
                bounds: { x: area.x + 12.0, y: area.y + 12.0, width: 84.0, height: 44.0 },
                label: Locale.Text("Back"),
                class_name: s32(11)
            }}
        />
    );
    if (back) {
        App.SettingsGoBack();
    }
}

function SettingsBody(session: Session, view: NativeScroll.ScrollResult, shows_local: boolean, keyboard_only: boolean): void {
    const x = view.content.x;
    let y = view.content.y;
    const width = view.content.width;
    if (!App.SettingsShowsAppearance()) {
        y -= 150.0;
    } else {
        const appearance = (
            <Button
                session={session}
                props={{
                    key: u64(28201),
                    bounds: { x: x, y: y, width: width, height: 60.0 },
                    label: Locale.Text("Appearance"),
                    class_name: s32(11)
                }}
            />
        );
        if (appearance) {
            App.SettingsOpenAppearance();
        }
    }
    if (shows_local) {
        const local = (
            <Button
                session={session}
                props={{
                    key: u64(28202),
                    bounds: { x: x, y: y + 72.0, width: width, height: 60.0 },
                    label: Locale.Text("Local multiplayer"),
                    class_name: s32(11)
                }}
            />
        );
        if (local) {
            App.SettingsOpenLocalMultiplayer();
        }
    }
    GameText(session, u64(28220), "Controls", { x: x, y: y + 150.0, width: width, height: 28.0 }, s32(20));
    const half: float32 = (width - 8.0) / 2.0;
    let lower: float32 = 0.0;
    if (keyboard_only) {
        lower = 26.0;
        GameText(session, u64(28223), "Arrow keys and W A S D always steer.", { x: x, y: y + 368.0, width: width, height: 20.0 }, s32(13), true);
    }
    for (let choice: s32 = s32(0); choice < s32(2); choice += s32(1)) {
        const preview: Rectangle = { x: x + float32(choice) * (half + 8.0), y: y + 186.0, width: half, height: 116.0 };
        <Box
            session={session}
            props={{
                key: u64(s32(28250) + choice),
                bounds: preview,
                fill: Appearance.Surface(),
                border: Appearance.Border(),
                radius: 12.0
            }}
        />;
        const side: float32 = 88.0;
        const square: Rectangle = { x: preview.x + (preview.width - side) / 2.0, y: preview.y + 10.0, width: side, height: side };
        if (choice === s32(0)) {
            App.Character(session, u64(28260), { x: square.x + 4.0, y: square.y + 18.0, width: 46.0, height: 46.0 }, App.SettingsWearing(), true);
            <SvgIcon
                session={session}
                props={{
                    bounds: { x: square.x + 34.0, y: square.y + 32.0, width: 54.0, height: 54.0 },
                    shape: FingerSwipe.Shape,
                    color: App.SettingsTextColor()
                }}
            />;
        } else {
            const pad = DirectionPad({
                session: session,
                props: {
                    key: u64(28261),
                    bounds: square,
                    label: Locale.Text("Try the direction pad"),
                    now: App.SettingsNow()
                }
            });
            if (pad.step) {
                App.ChoosePad(true);
            }
        }
    }
    const swipe = (
        <Button
            session={session}
            props={{
                key: u64(28221),
                bounds: { x: x, y: y + 310.0, width: half, height: 52.0 },
                label: Locale.Text("Swipe"),
                selected: !App.PadPreferred(),
                class_name: s32(11)
            }}
        />
    );
    if (swipe) {
        App.ChoosePad(false);
    }
    const pad_button = (
        <Button
            session={session}
            props={{
                key: u64(28222),
                bounds: { x: x + half + 8.0, y: y + 310.0, width: half, height: 52.0 },
                label: Locale.Text("Direction pad"),
                selected: App.PadPreferred(),
                class_name: s32(11)
            }}
        />
    );
    if (pad_button) {
        App.ChoosePad(true);
    }
    y += lower;
    GameText(session, u64(28230), "Sound", { x: x, y: y + 402.0, width: width - 104.0, height: 32.0 }, s32(20));
    const sound = (
        <Button
            session={session}
            props={{
                key: u64(28231),
                bounds: { x: x + width - 100.0, y: y + 392.0, width: 100.0, height: 52.0 },
                label: App.AudioIsMuted() ? Locale.Text("Off") : Locale.Text("On"),
                selected: !App.AudioIsMuted(),
                class_name: s32(11)
            }}
        />
    );
    if (sound) {
        App.SettingsToggleSound();
    }
    GameText(session, u64(28240), "Version", { x: x, y: y + 470.0, width: width - 104.0, height: 24.0 }, s32(14), true);
    <Text
        session={session}
        props={{
            key: u64(28241),
            bounds: { x: x + width - 100.0, y: y + 470.0, width: 100.0, height: 24.0 },
            text: App.SettingsAppVersion(),
            size: s32(14),
            class_name: s32(2),
            wrap: NativeText.Wrap.TextWrapNone
        }}
    />;
}

export function SettingsScreen(session: Session, area: Rectangle): void {
    SettingsPageHeading(session, area, "Settings");
    let width = area.width - 32.0;
    if (width > 540.0) { width = 540.0; }
    const keyboard_only = App.SettingsKeyboardOnly();
    let content_height: s32 = keyboard_only ? s32(534) : s32(508);
    if (!App.SettingsShowsAppearance()) { content_height -= s32(150); }
    const scroll_bounds: Rectangle = {
        x: area.x + (area.width - width) / 2.0,
        y: area.y + 76.0,
        width: width,
        height: area.height - 88.0
    };
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(28200),
            bounds: scroll_bounds,
            content_height: content_height,
            scroll_offset: App.SettingsScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            SettingsBody(session, view, App.SettingsShowsLocalMultiplayer(), keyboard_only);
        }
    });
    App.SettingsScrollSet(scrolled.scroll_offset);
}

// The CrazyGames cover carousel: the same portal facts, authored TSX.
// The portal title keeps the painted covers at the top on wide screens.
function PortalSourceFor(area: Rectangle, art_width: float32): Rectangle {
    return area.width > area.height * 1.5
        ? { x: 0.0, y: 0.0, width: art_width, height: art_width * area.height / area.width }
        : { x: 0.0, y: 0.0, width: 0.0, height: 0.0 };
}

export function PortalTitleScreen(session: Session, area: Rectangle, key: s32, active: boolean,
        state: NativeRef<NativeCarousel.CarouselState>): s32 {
    Progress.Load();
    const label = App.TitlePlayLabel();
    const editor = Locale.Text("Level editor");
    const editorItem: NativeCarousel.CarouselItem = {
        label: Locale.Text("Level editor"),
        portrait: App.TitleEditorArtPath(true),
        landscape: App.TitleEditorArtPath(false),
        source: PortalSourceFor(area, 768.0),
        logo: "",
        caption: "",
        action: editor,
        action_ribbon: "",
        disabled: false
    };
    const mainItem: NativeCarousel.CarouselItem = {
        label: "Apfelwurm",
        portrait: App.TitleArtworkPath(true),
        landscape: App.TitleArtworkPath(false),
        source: PortalSourceFor(area, 1536.0),
        logo: "",
        caption: "",
        action: label,
        action_ribbon: "",
        disabled: false
    };
    const items: [NativeCarousel.CarouselItem, NativeCarousel.CarouselItem] = [mainItem, editorItem];
    if (!active) {
        const item = nativeSlice(items)[state.selected];
        <Image
            session={session}
            props={{
                key: u64(800),
                bounds: area,
                asset_path: area.height > area.width ? item.portrait : item.landscape,
                source: item.source,
                alt_text: item.label,
                fit: NativeImage.ImageFit.ImageFitCover,
                smooth: true
            }}
        />;
        return 0n;
    }
    const action = Carousel({
        session: session,
        props: {
            key: u64(800),
            bounds: area,
            now: App.SettingsNow(),
            key_pressed: key,
            label: "Apfelwurm",
            previous_label: label,
            next_label: editor
        },
        items: nativeSlice(items),
        state: state
    });
    TitleActions(session, area);
    const footer: float32 = area.width < 220.0 ? area.width - 24.0 : 164.0;
    const footer_x = area.x + (area.width - footer) / 2.0;
    const stages = (
        <Button
            session={session}
            props={{
                key: u64(810),
                bounds: { x: footer_x, y: area.y + area.height - 56.0, width: footer, height: 40.0 },
                label: Locale.Text("Stages"),
                pill: true,
                tone: ButtonTone.ButtonToneNeutral,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    );
    if (stages || key === s32(76) || key === s32(108)) {
        return 3n;
    }
    if (action === 1n) {
        return 4n;
    }
    if (action === 0n || key === s32(67) || key === s32(99)) {
        return Progress.unlocked > s32(0) ? 2n : 1n;
    }
    return 0n;
}

// The shop: wallet, tabs and the skin grid, authored TSX over native facts.
export function ShopScreen(session: Session, area: Rectangle): void {
    PageHeading(session, area, "Shop");
    if (App.ShopBuyPackGet() > s32(0)) { PackConfirm(session, area); return; }
    const buy_skin = App.ShopBuySkinGet();
    if (buy_skin > s32(0)) {
        const id = buy_skin;
        let width = area.width - 32.0;
        if (width > 360.0) { width = 360.0; }
        const x = area.x + (area.width - width) / 2.0;
        const y = area.y + 112.0;
        App.Character(session, u64(28320), { x: x + width / 2.0 - 26.0, y: y, width: 52.0, height: 52.0 }, id, true);
        GameText(session, u64(28311), App.SkinName(id), { x: x, y: y + 68.0, width: width, height: 28.0 }, s32(22), false, true);
        SkinPrice(session, u64(28316), { x: x, y: y + 104.0, width: width, height: 28.0 }, id, s32(18));
        if (App.ShopPurchaseReady(id)) { return; }
        const confirm = (
            <Button session={session} props={{
                key: u64(28313),
                bounds: { x: x, y: y + 150.0, width: width, height: 48.0 },
                label: App.ShopConfirmLabel(id),
                disabled: App.ShopConfirmDisabled(id),
                class_name: s32(10)
            }}/>
        );
        if (confirm) { App.ShopConfirmPress(id); }
        const cancel = (
            <Button session={session} props={{
                key: u64(28314),
                bounds: { x: x, y: y + 210.0, width: width, height: 44.0 },
                label: Locale.Text("Cancel"),
                class_name: s32(11)
            }}/>
        );
        if (cancel) { App.ShopBuySkinCancel(); }
        if (App.ShopFailed()) {
            GameText(session, u64(28315), "Purchase not confirmed. Check your Dew and retry.", { x: x, y: y + 264.0, width: width, height: 24.0 }, s32(12), true, true);
        }
        App.ShopPollReset();
        return;
    }
    // The wallet: coins, and Dew for a signed-in account.
    const coins = App.ShopWalletCoins();
    const badge: Rectangle = { x: area.x + 16.0, y: area.y + 78.0, width: App.AmountWidth(coins, s32(18)) + 24.0, height: 40.0 };
    <Box session={session} props={{ key: u64(28330), bounds: badge, fill: Appearance.Surface(), radius: 20.0 }}/>;
    Amount(session, u64(28331), { x: badge.x + 10.0, y: badge.y + 4.0, width: badge.width - 12.0, height: 32.0 }, false, coins, s32(18), false);
    if (App.ShopShowsDewWallet()) {
        const dew = App.DewText();
        const wallet: Rectangle = { x: badge.x + badge.width + 10.0, y: badge.y, width: App.AmountWidth(dew, s32(18)) + 24.0, height: 40.0 };
        <Box session={session} props={{ key: u64(28333), bounds: wallet, fill: Appearance.Surface(), radius: 20.0 }}/>;
        Amount(session, u64(28334), { x: wallet.x + 10.0, y: wallet.y + 4.0, width: wallet.width - 12.0, height: 32.0 }, true, dew, s32(18), false);
    }
    let top = area.y + 136.0;
    const tab_count = App.ShopTabCount();
    let tab_width = (area.width - 32.0 - float32(tab_count - s32(1)) * 8.0) / float32(tab_count);
    if (tab_width > 160.0) { tab_width = 160.0; }
    const left = area.x + (area.width - tab_width * float32(tab_count) - float32(tab_count - s32(1)) * 8.0) / 2.0;
    for (let tab = s32(0); tab < tab_count; tab += s32(1)) {
        const pressed = (
            <Button session={session} props={{
                key: u64(28340) + u64(tab),
                bounds: { x: left + float32(tab) * (tab_width + 8.0), y: top, width: tab_width, height: 40.0 },
                label: Locale.Text(App.ShopTabLabel(tab)),
                selected: App.ShopTabGet() === tab,
                pill: true,
                class_name: s32(11)
            }}/>
        );
        if (pressed) { App.ShopTabPress(tab); }
    }
    top += 52.0;
    const content: Rectangle = { x: area.x + 16.0, y: top, width: area.width - 32.0, height: area.y + area.height - top - 12.0 };
    const tab_now = App.ShopTabGet();
    if (tab_now === s32(1)) { MountainsShopOffer(session, content); return; }
    if (tab_now === s32(2)) { CoinPacks(session, content); return; }
    if (tab_now === s32(3)) { AccountProfile(session, content, s32(0), Appearance.mode !== s32(2)); return; }
    const grid: Rectangle = { x: area.x + 16.0, y: top, width: area.width - 32.0, height: area.y + area.height - top - 12.0 };
    const columns: s32 = grid.width >= 650.0 ? s32(3) : s32(2);
    const card_width = (grid.width - 16.0 - float32(columns - s32(1)) * 12.0) / float32(columns);
    const skin_count = App.ShopSkinCount();
    const rows = (skin_count + columns - s32(1)) / columns;
    const scrolled = Scroll({
        session: session,
        props: { key: u64(28400), bounds: grid, content_height: rows * s32(196), scroll_offset: App.ShopScrollGet() },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let slot = s32(0); slot < skin_count; slot += s32(1)) {
                const id = App.ShopSkinAt(slot);
                const x = view.content.x + float32(slot % columns) * (card_width + 12.0);
                const y = view.content.y + float32(slot / columns) * 196.0;
                const key = u64(28500) + u64(id) * u64(100);
                <Box session={session} props={{ key: key, bounds: { x: x, y: y, width: card_width, height: 184.0 }, fill: Appearance.Surface(), radius: 16.0 }}/>;
                App.CharacterPreview(session, key + u64(20), { x: x + card_width / 2.0 - 48.0, y: y + 10.0, width: 96.0, height: 50.0 }, id);
                GameText(session, key + u64(8), App.SkinName(id), { x: x + 4.0, y: y + 68.0, width: card_width - 8.0, height: 24.0 }, s32(17), false, true);
                if (!App.ShopSkinAvailable(id)) {
                    if (App.ShopSkinBuyable(id)) {
                        SkinPrice(session, key + u64(12), { x: x + 4.0, y: y + 96.0, width: card_width - 8.0, height: 28.0 }, id, s32(16));
                    } else {
                        GameText(session, key + u64(9), App.ShopSkinDetail(id), { x: x + 4.0, y: y + 99.0, width: card_width - 8.0, height: 22.0 }, s32(12), true, true);
                    }
                }
                const wear = (
                    <Button session={session} props={{
                        key: key + 10n,
                        bounds: { x: x + 10.0, y: y + 132.0, width: card_width - 20.0, height: 42.0 },
                        label: Locale.Text(App.ShopSkinLabel(id)),
                        disabled: App.ShopSkinDisabled(id),
                        selected: App.ShopSkinWearing(id),
                        class_name: s32(11)
                    }}/>
                );
                if (wear) { App.ShopSkinPress(id); }
            }
        }
    });
    App.ShopScrollSet(scrolled.scroll_offset);
}

// Pause, game over and completion share this roomy TSX card over native facts.
export function OverlayScreen(session: Session, area: Rectangle, title: string, message: string, score: s32): void {
    const chapter = App.OverlayStageOf(App.OverlayLevel());
    <Box session={session} props={{ key: u64(50), bounds: area, fill: App.OverlayScrimCanvas(chapter) }}/>;
    const compact = area.height < 400.0;
    let width = area.width - 32.0;
    if (width > 360.0) { width = 360.0; }
    let height: float32 = compact ? 252.0 : 292.0;
    if (score >= s32(0)) { height = compact ? 288.0 : 340.0; }
    if (App.OverlayPaused()) { height += 56.0; }
    const card: Rectangle = { x: area.x + (area.width - width) / 2.0, y: area.y + (area.height - height) / 2.0, width: width, height: height };
    DrawCardShadow(session, u64(63), card, 28.0, App.JourneyLookFor(chapter));
    <Box session={session} props={{ key: u64(52), bounds: card, fill: Appearance.Surface(), border: App.LookAccent(chapter), radius: 28.0 }}/>;
    <Box
        session={session}
        props={{
            key: u64(62),
            bounds: { x: card.x + 18.0, y: card.y, width: card.width - 36.0, height: 6.0 },
            fill: App.LookDetail(chapter),
            radius: 3.0
        }}
    />;
    const title_y: float32 = compact ? 22.0 : 86.0;
    if (!compact) {
        const centre = card.x + card.width / 2.0;
        <Box session={session} props={{ key: u64(53), bounds: { x: centre - 27.0, y: card.y + 22.0, width: 54.0, height: 54.0 }, fill: Appearance.Canvas(), radius: 27.0 }}/>;
        <SvgIcon session={session} props={{ bounds: { x: centre - 14.0, y: card.y + 35.0, width: 28.0, height: 28.0 }, shape: App.OverlayIconShape(), color: App.OverlayIconColor() }}/>;
    }
    GameText(session, u64(54), title, { x: card.x + 12.0, y: card.y + title_y, width: card.width - 24.0, height: 36.0 }, s32(28), false, true);
    GameText(session, u64(55), message, { x: card.x + 16.0, y: card.y + title_y + 42.0, width: card.width - 32.0, height: 24.0 }, s32(15), true, true);
    if (score >= s32(0)) {
        const score_y = card.y + title_y + 80.0;
        GameText(session, u64(56), "SCORE", { x: card.x + 22.0, y: score_y + 4.0, width: card.width / 2.0 - 22.0, height: 22.0 }, s32(12), true);
        GameText(session, u64(60), App.OverlayScoreText(), { x: card.x + card.width / 2.0, y: score_y, width: card.width / 2.0 - 22.0, height: 32.0 }, s32(24));
    }
    const primary_offset: float32 = App.OverlayPaused() ? 176.0 : 120.0;
    const primary = (
        <Button session={session} props={{
            key: u64(57),
            bounds: { x: card.x + 20.0, y: card.y + card.height - primary_offset, width: card.width - 40.0, height: 48.0 },
            label: Locale.Text(App.OverlayPrimary()),
            class_name: s32(10),
            tone: ButtonTone.ButtonToneSuccess,
            emphasis: ButtonEmphasis.ButtonEmphasisFilled
        }}/>
    );
    if (primary) { App.OverlayPrimaryPress(); }
    if (App.OverlayPaused()) {
        const controls = (
            <Button session={session} props={{
                key: u64(61),
                bounds: { x: card.x + 20.0, y: card.y + card.height - 120.0, width: card.width - 40.0, height: 48.0 },
                label: Locale.Text("Controls"),
                class_name: s32(11),
                tone: ButtonTone.ButtonToneNeutral
            }}/>
        );
        if (controls) { App.AskControls(); }
    }
    const leave = (
        <Button session={session} props={{
            key: u64(58),
            bounds: { x: card.x + 20.0, y: card.y + card.height - 60.0, width: card.width - 40.0, height: 48.0 },
            label: Locale.Text("Back to title"),
            class_name: s32(11),
            tone: ButtonTone.ButtonToneNeutral
        }}/>
    );
    if (leave) { App.LeavePlay(); }
}

// The next level waits behind a dismiss-proof overlay card.
export function LevelReadyScreen(session: Session, area: Rectangle): void {
    const chapter = App.OverlayStageOf(App.OverlayLevel());
    let width = area.width - 32.0;
    if (width > 360.0) { width = 360.0; }
    const compact = area.height < 260.0;
    const height: float32 = compact ? 184.0 : 232.0;
    const card: Rectangle = { x: area.x + (area.width - width) / 2.0, y: area.y + (area.height - height) / 2.0, width: width, height: height };
    const overlay = DismissibleOverlay({
        session: session,
        props: { key: u64(24200), bounds: card, scrim: { r: u8(0), g: u8(0), b: u8(0), a: u8(64) }, dismiss_disabled: true }
    });
    if (overlay.panel_node < s32(0) || !TreePushScope(session, overlay.panel_node)) { return; }
    DrawCardShadow(session, u64(24208), card, 24.0, App.JourneyLookFor(chapter));
    <Box session={session} props={{ key: u64(24201), bounds: card, fill: Appearance.Surface(), border: App.LookAccent(chapter), radius: 24.0 }}/>;
    <Box session={session} props={{ key: u64(24207), bounds: { x: card.x + 20.0, y: card.y, width: card.width - 40.0, height: 6.0 }, fill: App.LookDetail(chapter), radius: 3.0 }}/>;
    CenterText(session, u64(24202), "Level", { x: card.x + 12.0, y: card.y + 12.0, width: width - 24.0, height: 22.0 }, s32(16));
    CenterText(session, u64(24203), App.ReadyLevelNumber(), { x: card.x + 12.0, y: card.y + 36.0, width: width - 24.0, height: 32.0 }, s32(28));
    const challenge = App.ReadyChallenge();
    if (challenge !== s32(0)) {
        if (!compact) { CenterText(session, u64(24205), "Stage challenge", { x: card.x + 12.0, y: card.y + 76.0, width: width - 24.0, height: 22.0 }, s32(13)); }
        const challenge_y: float32 = compact ? 76.0 : 100.0;
        CenterText(session, u64(24206), App.ChallengeText(challenge), { x: card.x + 18.0, y: card.y + challenge_y, width: width - 36.0, height: 38.0 }, s32(14));
    }
    if (!compact && App.ChallengeNotice() !== s32(0)) {
        CenterText(session, u64(24209), App.ChallengeNotice() === s32(1) ? "Challenge complete" : "Challenge missed", { x: card.x + 18.0, y: card.y + 140.0, width: width - 36.0, height: 24.0 }, s32(14));
    }
    const start = (
        <Button session={session} props={{
            key: u64(24204),
            id: s32(24204),
            bounds: { x: card.x + 20.0, y: card.y + height - 64.0, width: width - 40.0, height: 48.0 },
            label: Locale.Text("Start level"),
            class_name: s32(10),
            tone: ButtonTone.ButtonToneSuccess,
            emphasis: ButtonEmphasis.ButtonEmphasisFilled
        }}/>
    );
    if (start) { App.ReadyStartPress(); }
    End(session);
}

function CenterText(session: Session, key: u64, text: string, bounds: Rectangle, size: s32): void {
    <Text
        session={session}
        props={{ key: key, bounds: bounds, text: Locale.Text(text), size: size, align: TextAlign.TextAlignCenter }}
    />;
}

function ProfileScreen(session: Session, area: Rectangle, web_profile: boolean): void {
    const key = App.BeginProfile(session);
    <Box session={session} props={{ key: u64(29000), bounds: area, fill: Appearance.Canvas() }} />;
    GameText(
        session,
        u64(29001),
        web_profile ? "Profile" : Account.ProfileTitle(),
        { x: area.x + 100.0, y: area.y + 14.0, width: area.width - 112.0, height: 32.0 },
        s32(22)
    );
    if (web_profile) {
        <Text
            session={session}
            props={{
                key: u64(29003),
                text: Portal.ProfileTitle(),
                size: s32(24),
                bounds: { x: area.x + 32.0, y: area.y + 84.0, width: area.width - 64.0, height: 34.0 },
                wrap: NativeText.Wrap.TextWrapNone
            }}
        />;
        if (Portal.SaveLimited()) {
            GameText(
                session,
                u64(29004),
                "Progress is kept only until this page closes.",
                { x: area.x + 32.0, y: area.y + 128.0, width: area.width - 64.0, height: 24.0 },
                s32(15),
                false,
                true
            );
        }
        if (
            !Portal.SignedIn() && (
                <Button
                    session={session}
                    props={{
                        key: u64(29005),
                        bounds: {
                            x: area.x + (area.width - 220.0) / 2.0,
                            y: area.y + 180.0,
                            width: 220.0,
                            height: 48.0
                        },
                        label: Locale.Text("Sign in")
                    }}
                />
            )
        ) {
            Portal.SignIn();
        }
    } else {
        AccountProfile(
            session,
            { x: area.x, y: area.y + 64.0, width: area.width, height: area.height - 64.0 },
            key,
            Appearance.mode !== s32(2)
        );
    }
    const back = (
        <Button
            session={session}
            props={{
                key: u64(29002),
                bounds: { x: area.x + 12.0, y: area.y + 8.0, width: 76.0, height: 44.0 },
                label: Locale.Text("Back")
            }}
        />
    );
    if (back || key === NativeInput.KeyEscape) {
        if (web_profile) {
            App.LeavePortalProfile();
        } else {
            App.LeaveAccountProfile();
        }
    }
    if (web_profile) {
        App.UpdateProfileAudio();
    }
}

function Title(session: Session, area: Rectangle, key: s32, active: boolean): s32 {
    if (App.PortalEdition()) {
        return PortalTitleScreen(session, area, key, active, nativeRef(App.portal_title));
    }
    return TitleScreen(session, area, key, active);
}

function ShowHud(): boolean {
    const mode = App.game.mode;
    const previous = App.controls_navigation.previous;
    return (
        mode !== Game.MODE_STAGES &&
        mode !== Game.MODE_LEVELS &&
        mode !== Game.MODE_SETTINGS &&
        mode !== Game.MODE_SHOP &&
        mode !== App.MODE_REWARDS &&
        !(mode === Game.MODE_CONTROLS && (previous === Game.MODE_STAGES || previous === Game.MODE_LEVELS)) &&
        !(mode === Game.MODE_EDITOR && App.editor_page !== App.EDITOR_PAGE_EDIT)
    );
}

function ComposeFrame(session: Session, viewport: Rectangle): void {
    let frame = nativeInit<App.FrameContext>({});
    const waiting = App.PrepareFrame(session, viewport, nativeRef(frame));
    if (waiting === App.FRAME_STORAGE) {
        CenterText(session, u64(25000), "Opening your journey…", viewport, s32(20));
        return;
    }
    if (waiting === App.FRAME_AD) {
        <Box session={session} props={{ key: u64(29990), bounds: viewport, fill: Appearance.Canvas() }} />;
        CenterText(session, u64(29991), "Please wait…", viewport, s32(20));
        return;
    }
    if (Portal.ProfileVisible()) {
        ProfileScreen(session, viewport, true);
        return;
    }
    if (Account.ProfileVisible()) {
        ProfileScreen(session, viewport, false);
        return;
    }

    const now = frame.now;
    const key = App.PrepareGame(session, viewport, frame.input, now);
    if (App.game.mode === App.MODE_LOCAL) {
        App.BeginLocalFrame();
        LocalScreen(session, viewport, key, now, frame.input);
        return;
    }
    <Box session={session} props={{ key: u64(1), bounds: viewport, fill: Appearance.Canvas() }} />;
    const showing_bar = ShowHud();
    let bar_height: float32 = 0.0;
    if (showing_bar) {
        bar_height = App.game.mode === Game.MODE_EDITOR ? 42.0 : viewport.width < 520.0 ? 104.0 : 72.0;
    }
    const hud: Rectangle = { x: viewport.x, y: viewport.y, width: viewport.width, height: bar_height };
    const height = viewport.height - bar_height;
    const content: Rectangle = {
        x: viewport.x,
        y: viewport.y + bar_height,
        width: viewport.width,
        height: height < 1.0 ? 1.0 : height
    };
    const stage = App.BoardIn(content);
    // Sample the captured gesture before advancing the simulation.
    let contact = nativeInit<NativeJoystick.SwipeAreaResult>({});
    if (
        frame.input.available &&
        frame.input.focused &&
        App.game.mode === Game.MODE_PLAYING &&
        !App.sound_popup &&
        !App.PadPreferred() &&
        App.game.death_ticks === s32(0) &&
        App.game.transition_ticks === s32(0)
    ) {
        contact = (
            <SwipeArea
                session={session}
                props={{
                    key: u64(App.PLAY_STEERING_KEY),
                    bounds: stage,
                    label: Locale.Text("Steer the worm"),
                    now: float64(now) / 1000.0,
                    min_distance: 6.0
                }}
            />
        );
        App.UpdateSwipe(contact, frame.input.pointer.down);
    } else {
        App.CancelSwipe();
    }
    App.AdvanceGame(now);

    const mode = App.game.mode;
    if (mode === Game.MODE_STAGES) {
        App.ApplyTitleAction(Title(session, viewport, key, true), now);
    } else if (mode === Game.MODE_SHOP) {
        if (App.PortalEdition()) {
            PortalShopScreen(session, viewport);
        } else {
            ShopScreen(session, viewport);
        }
    } else if (mode === Game.MODE_SETTINGS) {
        SettingsScreen(session, viewport);
    } else if (mode === App.MODE_REWARDS) {
        Title(session, viewport, s32(0), false);
        RewardsScreen(session, viewport);
    } else if (mode === Game.MODE_LEVELS) {
        LevelsScreen(session, viewport, now);
    } else if (mode === Game.MODE_CONTROLS) {
        if (
            App.controls_navigation.previous === Game.MODE_STAGES ||
            App.controls_navigation.previous === Game.MODE_LEVELS
        ) {
            Title(session, viewport, s32(0), false);
        } else {
            App.DrawBoard(session, stage);
        }
        ControlsScreen(session, viewport, now);
    } else if (mode === Game.MODE_EDITOR) {
        EditorScreen(session, content, now);
    } else {
        App.DrawBoard(session, stage);
        if (App.game.mode === Game.MODE_PLAYING) {
            ChallengeHud(session, stage);
            const disabled = App.game.death_ticks > s32(0) || App.game.transition_ticks > s32(0);
            if (App.PadPreferred()) {
                const pad = (
                    <DirectionPad
                        session={session}
                        props={{
                            key: u64(App.PLAY_STEERING_KEY),
                            bounds: NativeDirectionPad.DirectionPadBounds(content),
                            label: Locale.Text("Direction pad"),
                            now: float64(now) / 1000.0,
                            repeat_seconds: 0.08,
                            floating: true,
                            disabled: disabled
                        }}
                    />
                );
                if (pad.step) {
                    App.Steer(pad.direction);
                }
            } else if (App.game.death_ticks === s32(0) && App.game.transition_ticks === s32(0)) {
                <SwipeFeedback session={session} props={{ key: u64(24010), gesture: contact }} />;
            }
        }
    }
    if (showing_bar) {
        TopBar(session, hud);
    }
    if (App.game.mode === Game.MODE_READY) {
        LevelReadyScreen(session, stage);
    } else if (App.game.mode === Game.MODE_PAUSED) {
        OverlayScreen(session, viewport, "Paused", "Your worm is waiting.", s32(-1));
    } else if (App.game.mode === Game.MODE_DIED) {
        OverlayScreen(session, viewport, "Game over", "Another apple adventure?", App.game.score);
    } else if (App.game.mode === Game.MODE_VICTORY) {
        OverlayScreen(session, viewport, "You did it!", "You reached the mountain!", App.game.score);
    }
    if (!Portal.Guest() && now < App.reward_until && (Rewards.toast_coins > s32(0) || Rewards.toast_dew > s32(0))) {
        const toast: Rectangle = {
            x: viewport.x + (viewport.width - 200.0) / 2.0,
            y: viewport.y + 116.0,
            width: 200.0,
            height: 44.0
        };
        <Box
            session={session}
            props={{
                key: u64(29990),
                bounds: toast,
                fill: Appearance.Surface(),
                border: Appearance.Border(),
                radius: 12.0
            }}
        />;
        GameText(
            session,
            u64(29991),
            App.RewardToastText(),
            { x: toast.x + 8.0, y: toast.y + 8.0, width: 184.0, height: 28.0 },
            s32(20),
            false,
            true
        );
    }
}

export function Frame(session: Session, viewport: Rectangle): s32 {
    App.BeginFrameAudio(session);
    ComposeFrame(session, viewport);
    App.EndFrameAudio();
    return s32(0);
}

// My-levels collection rows: the typed Scroll composes the cards; the native
// side owns the collection list and the open action.
export function EditorMineCollections(session: Session, list: Rectangle): void {
    const count = App.MineCollectionCount();
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(40406),
            bounds: list,
            content_height: count * s32(64),
            scroll_offset: App.MineScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let index = s32(0); index < count; index += s32(1)) {
                const key = u64(40410) + u64(index) * u64(4);
                const bounds: Rectangle = { x: list.x, y: view.content.y + float32(index) * 64.0, width: list.width, height: 56.0 };
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(), border: Appearance.Border(), radius: 14.0 }}/>;
                const press = (
                    <Button session={session} props={{ key: key + 1n, bounds: bounds, label: App.MineCollectionTitle(index), invisible: true }}/>
                );
                if (press) { App.MineCollectionChoose(index); }
                PlainText(session, key + 2n, App.MineCollectionTitle(index),
                    { x: bounds.x + 16.0, y: bounds.y + 15.0, width: bounds.width - 120.0, height: 26.0 }, s32(18));
                GameText(session, key + 3n, App.MineCollectionVisibility(index),
                    { x: bounds.x + bounds.width - 100.0, y: bounds.y + 18.0, width: 86.0, height: 22.0 }, s32(14), true);
            }
        }
    });
    App.MineScrollSet(scrolled.scroll_offset);
}

// My-levels level rows: select, play, reorder or delete, plus the whole
// collection delete that only fires after a second press.
export function EditorMineLevels(session: Session, list: Rectangle): void {
    const count = App.MineLevelCount();
    const armed = App.MineArmedGet();
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(40411),
            bounds: list,
            content_height: (count + s32(1)) * s32(76),
            scroll_offset: App.MineScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            if (count === s32(0)) {
                GameText(session, u64(40412), "No levels yet. Start one with New level.",
                    { x: list.x, y: view.content.y + 12.0, width: list.width, height: 24.0 }, s32(15), true, true);
            }
            for (let index = s32(0); index < count; index += s32(1)) {
                const key = u64(40500) + u64(index) * u64(10);
                const bounds: Rectangle = { x: list.x, y: view.content.y + float32(index) * 76.0, width: list.width, height: 68.0 };
                const row_armed = armed === index;
                const stage = App.MineLevelStage(index);
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(),
                    border: App.MineLevelBorder(index), radius: 14.0 }}/>;
                const open = (
                    <Button session={session} props={{ key: key + 1n, bounds: { x: bounds.x, y: bounds.y, width: bounds.width - 214.0, height: bounds.height },
                        label: App.MineLevelName(index), invisible: true }}/>
                );
                if (open) { App.MineLevelAct(s32(1), index); }
                <Image session={session} props={{ key: key + 2n, bounds: { x: bounds.x + 8.0, y: bounds.y + 8.0, width: 78.0, height: 52.0 },
                    asset_path: App.StageListCoverPath(),
                    source: { x: 0.0, y: float32(stage) * App.StageListCoverHeight(), width: 960.0, height: App.StageListCoverHeight() },
                    fit: NativeImage.ImageFit.ImageFitCover, smooth: true, radius: 10.0, alt_text: App.StageListStageName(stage) }}/>;
                PlainText(session, key + 3n, App.MineLevelName(index),
                    { x: bounds.x + 96.0, y: bounds.y + 12.0, width: bounds.width - 316.0, height: 24.0 }, s32(17));
                GameText(session, key + 4n, App.StageListStageName(stage),
                    { x: bounds.x + 96.0, y: bounds.y + 38.0, width: bounds.width - 316.0, height: 20.0 }, s32(13), true);
                const x = bounds.x + bounds.width - 208.0;
                const play = (
                    <Button session={session} props={{ key: key + 5n, bounds: { x: x, y: bounds.y + 14.0, width: 64.0, height: 40.0 },
                        label: Locale.Text("Play"), tone: ButtonTone.ButtonToneSuccess, emphasis: ButtonEmphasis.ButtonEmphasisSoft }}/>
                );
                if (play) { App.MineLevelAct(s32(2), index); }
                const up = (
                    <Button session={session} props={{ key: key + 6n, bounds: { x: x + 70.0, y: bounds.y + 14.0, width: 40.0, height: 40.0 },
                        label: Locale.Text("Move up"), icon_only: true, icon_shape: "S2rr:M6 15L12 9L18 15", disabled: index === s32(0) }}/>
                );
                if (up) { App.MineLevelAct(s32(3), index); }
                const down = (
                    <Button session={session} props={{ key: key + 7n, bounds: { x: x + 114.0, y: bounds.y + 14.0, width: 40.0, height: 40.0 },
                        label: Locale.Text("Move down"), icon_only: true, icon_shape: "S2rr:M6 9L12 15L18 9", disabled: index === count - s32(1) }}/>
                );
                if (down) { App.MineLevelAct(s32(4), index); }
                const del = (
                    <Button session={session} props={{ key: key + 8n, bounds: { x: x + 158.0, y: bounds.y + 14.0, width: 44.0, height: 40.0 },
                        label: Locale.Text(row_armed ? "Sure?" : "Delete"), icon_only: !row_armed,
                        icon_shape: "S2rr:M6 7L18 7M9 7L9 5L15 5L15 7M8 7L9 19L15 19L16 7",
                        tone: ButtonTone.ButtonToneNeutral,
                        emphasis: row_armed ? ButtonEmphasis.ButtonEmphasisFilled : ButtonEmphasis.ButtonEmphasisSoft }}/>
                );
                if (del) { App.MineLevelAct(s32(5), index); }
            }
            const whole = (
                <Button session={session} props={{ key: u64(40490),
                    bounds: { x: list.x, y: view.content.y + float32(count) * 76.0 + 8.0, width: list.width, height: 44.0 },
                    label: Locale.Text(armed === s32(-2) ? "Sure?" : "Delete collection"),
                    tone: ButtonTone.ButtonToneNeutral,
                    emphasis: armed === s32(-2) ? ButtonEmphasis.ButtonEmphasisFilled : ButtonEmphasis.ButtonEmphasisSoft }}/>
            );
            if (whole) { App.MineLevelAct(s32(6), s32(-1)); }
        }
    });
    App.MineScrollSet(scrolled.scroll_offset);
}

// Community results: title, level count and author, with one Add action.
export function EditorCommunityList(session: Session, list: Rectangle): void {
    const count = App.CommunityResultCount();
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(43106),
            bounds: list,
            content_height: count * s32(76),
            scroll_offset: App.CommunityScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let index = s32(0); index < count; index += s32(1)) {
                const key = u64(43110) + u64(index) * u64(6);
                const bounds: Rectangle = { x: list.x, y: view.content.y + float32(index) * 76.0, width: list.width, height: 68.0 };
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(), border: Appearance.Border(), radius: 14.0 }}/>;
                PlainText(session, key + 1n, App.CommunityResultTitle(index),
                    { x: bounds.x + 16.0, y: bounds.y + 10.0, width: bounds.width - 190.0, height: 24.0 }, s32(17));
                PlainText(session, key + 2n, App.CommunityResultSummary(index),
                    { x: bounds.x + 16.0, y: bounds.y + 38.0, width: bounds.width - 190.0, height: 20.0 }, s32(13));
                const add = (
                    <Button session={session} props={{ key: key + 3n, bounds: { x: bounds.x + bounds.width - 168.0, y: bounds.y + 14.0, width: 156.0, height: 40.0 },
                        label: Locale.Text("Add to My levels"), pill: true, tone: ButtonTone.ButtonToneSuccess,
                        emphasis: ButtonEmphasis.ButtonEmphasisSoft }}/>
                );
                if (add) { App.CommunityChoose(index); }
            }
        }
    });
    App.CommunityScrollSet(scrolled.scroll_offset);
}

// Campaign changes: one row per changed level with a two-press Reset.
export function EditorChangesList(session: Session, list: Rectangle): void {
    const count = App.ChangesCount();
    const armed = App.ChangesArmedGet();
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(40704),
            bounds: list,
            content_height: count * s32(60),
            scroll_offset: App.ChangesScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let index = s32(0); index < count; index += s32(1)) {
                const key = u64(40710) + u64(index) * u64(4);
                const bounds: Rectangle = { x: list.x, y: view.content.y + float32(index) * 60.0, width: list.width, height: 52.0 };
                const row_armed = armed === index;
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(), border: Appearance.Border(), radius: 12.0 }}/>;
                <Text session={session} props={{ key: key + 1n, bounds: { x: bounds.x + 16.0, y: bounds.y + 14.0, width: bounds.width - 140.0, height: 24.0 },
                    text: App.ChangesLabel(index), size: s32(16), wrap: NativeText.Wrap.TextWrapNone }}/>
                const reset = (
                    <Button session={session} props={{ key: key + 2n, bounds: { x: bounds.x + bounds.width - 116.0, y: bounds.y + 6.0, width: 108.0, height: 40.0 },
                        label: Locale.Text(row_armed ? "Sure?" : "Reset"), tone: ButtonTone.ButtonToneNeutral,
                        emphasis: row_armed ? ButtonEmphasis.ButtonEmphasisFilled : ButtonEmphasis.ButtonEmphasisSoft }}/>
                );
                if (reset) {
                    if (row_armed) { App.ChangesResetPress(index); } else { App.ChangesArm(index); }
                }
            }
        }
    });
    App.ChangesScrollSet(scrolled.scroll_offset);
}

// The editor landscape picker: one card per reached landscape, its painting
// on top, with a hint row while more landscapes are still locked.
export function EditorStagesGrid(session: Session, grid: Rectangle): void {
    const open_count = App.EditorStageShownCount();
    const columns: s32 = grid.width >= 900.0 ? s32(2) : s32(1);
    let card_width = (grid.width - float32(columns - s32(1)) * 12.0) / float32(columns);
    if (card_width > 560.0) { card_width = 560.0; }
    const left = grid.x + (grid.width - card_width * float32(columns) - float32(columns - s32(1)) * 12.0) / 2.0;
    const picture_height = (card_width - 12.0) / 3.0;
    const card_height = picture_height + 52.0;
    const rows = (open_count + columns - s32(1)) / columns;
    const hint = open_count < App.EditorStageTotal();
    const content = float32(rows) * (card_height + 12.0) + (hint ? 36.0 : 0.0);
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(40106),
            bounds: grid,
            content_height: s32(content),
            scroll_offset: App.EditorStageScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let index = s32(0); index < open_count; index += s32(1)) {
                const stage = App.EditorStageShown(index);
                const key = u64(40110) + u64(index) * u64(8);
                const bounds: Rectangle = {
                    x: left + float32(index % columns) * (card_width + 12.0),
                    y: view.content.y + float32(index / columns) * (card_height + 12.0),
                    width: card_width,
                    height: card_height
                };
                <Box session={session} props={{ key: key, bounds: bounds, fill: Appearance.Surface(),
                    border: App.EditorStageIsFurthest(stage) ? App.EditorSelectedBorder() : Appearance.Border(), radius: 16.0 }}/>;
                const press = (
                    <Button session={session} props={{ key: key + 1n, bounds: bounds, label: Locale.Text(App.StageListStageName(stage)), invisible: true }}/>
                );
                if (press) { App.EditorStageChoose(stage); }
                <Image session={session} props={{ key: key + 2n, bounds: { x: bounds.x + 6.0, y: bounds.y + 6.0, width: card_width - 12.0, height: picture_height },
                    asset_path: App.StageListCoverPath(),
                    source: { x: 0.0, y: float32(stage) * App.StageListCoverHeight(), width: 960.0, height: App.StageListCoverHeight() },
                    fit: NativeImage.ImageFit.ImageFitCover, smooth: true, radius: 12.0, alt_text: App.StageListStageName(stage) }}/>;
                GameText(session, key + 3n, App.StageListStageName(stage),
                    { x: bounds.x + 14.0, y: bounds.y + picture_height + 16.0, width: card_width - 110.0, height: 26.0 }, s32(20));
                GameText(session, key + 4n, App.EditorStageRatio(stage),
                    { x: bounds.x + card_width - 96.0, y: bounds.y + picture_height + 18.0, width: 82.0, height: 22.0 }, s32(15), true);
            }
            if (hint) {
                GameText(session, u64(40160), "Finish levels to unlock more",
                    { x: grid.x, y: view.content.y + float32(rows) * (card_height + 12.0) + 6.0, width: grid.width, height: 24.0 }, s32(15), false, true);
            }
        }
    });
    App.EditorStageScrollSet(scrolled.scroll_offset);
}

function PalettePart(
    session: Session,
    key: u64,
    content: Rectangle,
    cursor: s32,
    label: string,
    entries: NativeSlice<App.PaletteEntry>,
    stage: s32,
    press: boolean,
    pointer_x: float32,
    pointer_y: float32
): s32 {
    GameText(
        session,
        key,
        label,
        { x: content.x, y: content.y + float32(cursor), width: content.width, height: 22.0 },
        13n
    );
    const count = s32(entries.count);
    for (let index = s32(0); index < count; index += s32(1)) {
        const column = index % s32(6);
        const row = index / s32(6);
        const bounds: Rectangle = {
            x: content.x + float32(column * s32(38)),
            y: content.y + float32(cursor + s32(26) + row * s32(38)),
            width: 34.0,
            height: 34.0
        };
        const value = nativeAt(entries, index).brush;
        if (press && NativeInput.PointInBounds(pointer_x, pointer_y, bounds)) {
            App.EditorBrushChoose(value);
        }
        const selected = App.editor.brush === value;
        <Box
            session={session}
            props={{
                key: key + 10n + u64(index),
                bounds: bounds,
                fill: selected ? { r: 46n, g: 125n, b: 74n, a: 235n } : { r: 255n, g: 255n, b: 255n, a: 30n },
                radius: 6.0
            }}
        />;
        App.DrawBrush(
            session,
            key + 80n + u64(index),
            { x: bounds.x + 1.0, y: bounds.y + 1.0, width: 32.0, height: 32.0 },
            value,
            stage,
            App.ART_SPRITES
        );
    }
    const rows = (count + s32(5)) / s32(6);
    return cursor + s32(26) + rows * s32(38) + s32(10);
}

function EditorPalette(
    session: Session,
    inner: Rectangle,
    press: boolean,
    pointer_x: float32,
    pointer_y: float32
): void {
    const stage = Game.StageOf(App.editor.level);
    const scrolled = Scroll({
        session: session,
        props: { key: u64(8214), bounds: inner, content_height: s32(270), scroll_offset: App.EditorPaletteScrollGet() },
        children: (view: NativeScroll.ScrollResult): void => {
            const walls = PalettePart(
                session,
                8300n,
                view.content,
                6n,
                "FLOOR",
                App.EditorFloorPalette(),
                stage,
                press,
                pointer_x,
                pointer_y
            );
            const enemies = PalettePart(
                session,
                8400n,
                view.content,
                walls,
                "OBSTACLES",
                App.EditorWallPalette(),
                stage,
                press,
                pointer_x,
                pointer_y
            );
            PalettePart(
                session,
                8500n,
                view.content,
                enemies,
                "ENEMIES",
                App.EditorEnemyPalette(),
                stage,
                press,
                pointer_x,
                pointer_y
            );
        }
    });
    App.EditorPaletteScrollSet(scrolled.scroll_offset);
}

// Portal coin packs scroll below the store tabs.
export function PortalShopCoins(session: Session, bounds: Rectangle): void {
    const count = App.PortalCoinPackCount();
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(45111),
            bounds: bounds,
            content_height: count * s32(236),
            scroll_offset: App.ShopScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let slot = s32(0); slot < count; slot += s32(1)) {
                const index = App.PortalCoinPackStoreIndex(slot);
                PortalOffer(session, u64(45200) + u64(index) * u64(10),
                    { x: bounds.x, y: view.content.y + float32(slot) * 236.0, width: bounds.width, height: 224.0 }, index, false);
            }
        }
    });
    App.ShopScrollSet(scrolled.scroll_offset);
}

// Portal skin grid: the same cards the regular shop authors in TSX, priced
// through the portal store.
export function PortalShopSkins(session: Session, bounds: Rectangle): void {
    const columns: s32 = bounds.width >= 650.0 ? s32(3) : s32(2);
    const width = (bounds.width - 16.0 - float32(columns - s32(1)) * 12.0) / float32(columns);
    const skin_count = App.PortalSkinCount();
    const rows = (skin_count + columns - s32(1)) / columns;
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(45300),
            bounds: bounds,
            content_height: rows * s32(196),
            scroll_offset: App.ShopScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            for (let id = s32(0); id < skin_count; id += s32(1)) {
                const key = u64(45400) + u64(id) * u64(30);
                const x = bounds.x + float32(id % columns) * (width + 12.0);
                const y = view.content.y + float32(id / columns) * 196.0;
                <Box session={session} props={{ key: key, bounds: { x: x, y: y, width: width, height: 184.0 }, fill: Appearance.Surface(), radius: 16.0 }}/>;
                App.CharacterPreview(session, key + 1n, { x: x + width / 2.0 - 48.0, y: y + 10.0, width: 96.0, height: 50.0 }, id);
                GameText(session, key + 8n, App.SkinName(id),
                    { x: x + 4.0, y: y + 68.0, width: width - 8.0, height: 24.0 }, s32(17), false, true);
                if (App.PortalSkinCoin(id)) {
                    Amount(session, key + 9n, { x: x + 4.0, y: y + 96.0, width: width - 8.0, height: 28.0 },
                        false, App.PortalSkinCoinPrice(id), s32(16), true);
                } else {
                    PlainText(session, key + 9n,
                        App.PortalSkinAvailable(id) ? Locale.Text("Owned") : App.PortalSkinDetail(id),
                        { x: x + 4.0, y: y + 96.0, width: width - 8.0, height: 28.0 }, s32(14));
                }
                const wear = (
                    <Button session={session} props={{ key: key + 11n, bounds: { x: x + 10.0, y: y + 132.0, width: width - 20.0, height: 42.0 },
                        label: App.PortalSkinLabel(id), disabled: App.PortalSkinDisabled(id),
                        selected: App.PortalSkinWearing(id), class_name: s32(11) }}/>
                );
                if (wear) { App.PortalSkinPress(id); }
            }
        }
    });
    App.ShopScrollSet(scrolled.scroll_offset);
}

function JourneyBackdrop(session: Session, key: u64, area: Rectangle, stage: s32): void {
    const look = App.JourneyLookFor(stage);
    <Box
        session={session}
        props={{ key: key, bounds: area, fill: look.canvas, fill_bottom: look.canvas_bottom, has_fill_bottom: true }}
    />;
    let art_height = area.height * 0.43;
    if (art_height < 150.0) {
        art_height = 150.0;
    }
    if (art_height > 310.0) {
        art_height = 310.0;
    }
    <Image
        session={session}
        props={{
            key: key + 1n,
            bounds: { x: area.x, y: area.y, width: area.width, height: art_height },
            asset_path: App.ART_STAGE_COVERS,
            source: { x: 0.0, y: float32(stage) * App.COVER_HEIGHT, width: 960.0, height: App.COVER_HEIGHT },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            tint: u32(0xffffffb8),
            alt_text: App.StageName(stage)
        }}
    />;
    <Box
        session={session}
        props={{
            key: key + 2n,
            bounds: { x: area.x, y: area.y, width: area.width, height: art_height + 2.0 },
            fill: { r: look.canvas.r, g: look.canvas.g, b: look.canvas.b, a: 16n },
            fill_bottom: look.canvas,
            has_fill_bottom: true
        }}
    />;
    // Small path stones continue the journey motif below the illustration.
    for (let marker: s32 = 0n; marker <= 5n; marker += s32(1)) {
        const size = 8.0 + float32(marker % 2n) * 3.0;
        <Box
            session={session}
            props={{
                key: key + 10n + u64(marker),
                bounds: {
                    x: area.x + area.width * (0.1 + float32(marker) * 0.17) - size / 2.0,
                    y: area.y + area.height - 30.0 - float32(marker % 2n) * 8.0,
                    width: size,
                    height: size
                },
                fill: { r: look.paper_soft.r, g: look.paper_soft.g, b: look.paper_soft.b, a: 72n },
                radius: size / 2.0
            }}
        />;
    }
}

function PageHeading(session: Session, area: Rectangle, title: string): void {
    const chapter = App.StageOfUnlocked();
    const look = App.JourneyLookFor(chapter);
    JourneyBackdrop(session, 280900n, area, chapter);
    const heading: Rectangle = { x: area.x + 8.0, y: area.y + 8.0, width: area.width - 16.0, height: 58.0 };
    DrawCardShadow(session, 280990n, heading, 16.0, look);
    <Box
        session={session}
        props={{ key: 28100n, bounds: heading, fill: Appearance.Surface(), border: look.detail, radius: 16.0 }}
    />;
    <Box
        session={session}
        props={{
            key: 28103n,
            bounds: { x: heading.x, y: heading.y + 13.0, width: 5.0, height: heading.height - 26.0 },
            fill: look.accent,
            radius: 3.0
        }}
    />;
    GameText(
        session,
        28101n,
        title,
        { x: area.x + 108.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 },
        24n
    );
    if (
        <Button
            session={session}
            props={{
                key: 28102n,
                bounds: { x: area.x + 12.0, y: area.y + 12.0, width: 84.0, height: 44.0 },
                label: Locale.Text("Back"),
                class_name: 11n
            }}
        />
    ) {
        App.SettingsGoBack();
    }
}

function ControlsScreen(session: Session, area: Rectangle, now: s64): void {
    const chapter = Game.StageOf(App.game.level);
    const look = App.JourneyLookFor(chapter);
    JourneyBackdrop(session, 230000n, area, chapter);
    <Box
        session={session}
        props={{ key: 23000n, bounds: area, fill: { r: look.canvas.r, g: look.canvas.g, b: look.canvas.b, a: 132n } }}
    />;
    let width = area.width - 24.0;
    if (width > 560.0) {
        width = 560.0;
    }
    const height: float32 = area.height < 400.0 ? 248.0 : 342.0;
    const card: Rectangle = {
        x: area.x + (area.width - width) / 2.0,
        y: area.y + (area.height - height) / 2.0,
        width: width,
        height: height
    };
    DrawCardShadow(session, 23006n, card, 24.0, look);
    <Box
        session={session}
        props={{ key: 23001n, bounds: card, fill: Appearance.Surface(), border: look.accent, radius: 24.0 }}
    />;
    <Box
        session={session}
        props={{
            key: 23005n,
            bounds: { x: card.x + 20.0, y: card.y, width: card.width - 40.0, height: 6.0 },
            fill: look.detail,
            radius: 3.0
        }}
    />;
    CenterText(
        session,
        23002n,
        "How do you want to move?",
        { x: card.x + 12.0, y: card.y + 18.0, width: width - 24.0, height: 28.0 },
        20n
    );
    CenterText(
        session,
        23003n,
        "Change this later in Pause > Controls.",
        { x: card.x + 12.0, y: card.y + 50.0, width: width - 24.0, height: 22.0 },
        13n
    );
    const tile_width = (width - 42.0) / 2.0;
    const tile_height = height - 96.0;
    for (let choice: s32 = 0n; choice <= 1n; choice += s32(1)) {
        const tile: Rectangle = {
            x: card.x + 14.0 + float32(choice) * (tile_width + 14.0),
            y: card.y + 80.0,
            width: tile_width,
            height: tile_height
        };
        <Box
            session={session}
            props={{
                key: 23010n + u64(choice),
                bounds: tile,
                fill: Appearance.Canvas(),
                border: choice === 0n ? look.accent : look.detail,
                radius: 16.0
            }}
        />;
        const art_height = tile.height - 56.0;
        let side = art_height - 12.0;
        if (side > tile.width - 16.0) {
            side = tile.width - 16.0;
        }
        const square: Rectangle = {
            x: tile.x + (tile.width - side) / 2.0,
            y: tile.y + (art_height - side) / 2.0,
            width: side,
            height: side
        };
        if (choice === 0n) {
            <Image
                session={session}
                props={{
                    key: 23020n,
                    asset_path: App.ART_SPRITES,
                    bounds: square,
                    source: { x: 0.0, y: 96.0, width: 32.0, height: 32.0 },
                    tint: u32(0xffffffff),
                    smooth: true,
                    alt_text: "Worm artwork"
                }}
            />;
            <SvgIcon
                session={session}
                props={{
                    bounds: {
                        x: square.x + side * 0.4,
                        y: square.y + side * 0.35,
                        width: side * 0.65,
                        height: side * 0.65
                    },
                    shape: FingerSwipe.Shape,
                    color: Appearance.Surface()
                }}
            />;
        } else {
            const preview = (
                <DirectionPad
                    session={session}
                    props={{
                        key: 23021n,
                        bounds: square,
                        label: Locale.Text("Try the direction pad"),
                        now: float64(now) / 1000.0
                    }}
                />
            );
            if (preview.step) {
                App.ChooseControls(true, now);
            }
        }
        const label = choice === 0n ? "Swipe" : "Direction pad";
        if (
            <Button
                session={session}
                props={{
                    key: 23030n + u64(choice),
                    bounds: {
                        x: tile.x + 6.0,
                        y: tile.y + tile.height - 50.0,
                        width: tile.width - 12.0,
                        height: 44.0
                    },
                    label: Locale.Text(label),
                    class_name: 10n,
                    tone: ButtonTone.ButtonToneSuccess,
                    emphasis: ButtonEmphasis.ButtonEmphasisFilled
                }}
            />
        ) {
            App.ChooseControls(choice === 1n, now);
        }
    }
}

function ChallengeHud(session: Session, stage: Rectangle): void {
    if (App.game.challenge === Game.CHALLENGE_NONE || App.game.mode === Game.MODE_EDITOR) {
        return;
    }
    let width = stage.width - 16.0;
    if (width > 360.0) {
        width = 360.0;
    }
    const bounds: Rectangle = {
        x: stage.x + (stage.width - width) / 2.0,
        y: stage.y + 8.0,
        width: width,
        height: 36.0
    };
    const look = App.JourneyLookFor(Game.StageOf(App.game.level));
    <Box
        session={session}
        props={{
            key: 12200n,
            bounds: bounds,
            fill: { r: look.canvas_bottom.r, g: look.canvas_bottom.g, b: look.canvas_bottom.b, a: 225n },
            border: App.game.challenge_done ? look.detail : look.accent,
            radius: 18.0
        }}
    />;
    <SvgIcon
        session={session}
        props={{
            bounds: { x: bounds.x + 10.0, y: bounds.y + 8.0, width: 20.0, height: 20.0 },
            shape: App.game.challenge_done ? "S2rr:M5 12L10 17L20 6" : StarIcon.Shape,
            color: App.game.challenge_done ? look.detail : { r: 255n, g: 214n, b: 84n, a: 255n }
        }}
    />;
    GameText(
        session,
        12201n,
        App.ChallengeText(App.game.challenge),
        { x: bounds.x + 38.0, y: bounds.y + 7.0, width: bounds.width - 48.0, height: 22.0 },
        12n,
        true
    );
}

function SoundPopup(session: Session, hud: Rectangle, trigger: Rectangle): void {
    if (!App.sound_popup) {
        return;
    }
    let width: float32 = 248.0;
    if (width > hud.width - 16.0) {
        width = hud.width - 16.0;
    }
    let left = trigger.x + trigger.width - width;
    if (left < hud.x + 8.0) {
        left = hud.x + 8.0;
    }
    const panel: Rectangle = { x: left, y: trigger.y + trigger.height + 8.0, width: width, height: 140.0 };
    const popup = <Popup session={session} props={{ key: 24100n, bounds: panel, keep_bounds: trigger }} />;
    if (popup.closed) {
        App.CloseSoundPopup();
        return;
    }
    if (popup.panel_node < 0n || !TreePushScope(session, popup.panel_node)) {
        return;
    }
    <Box
        session={session}
        props={{ key: 24101n, bounds: panel, fill: Appearance.Surface(), border: Appearance.Border(), radius: 12.0 }}
    />;
    GameText(
        session,
        24102n,
        Locale.Text("Sound"),
        { x: panel.x + 16.0, y: panel.y + 14.0, width: panel.width - 120.0, height: 32.0 },
        16n
    );
    if (
        <Button
            session={session}
            props={{
                key: 24103n,
                bounds: { x: panel.x + panel.width - 96.0, y: panel.y + 10.0, width: 80.0, height: 40.0 },
                label: Locale.Text(App.AudioIsMuted() || App.SoundVolume() === 0n ? "Off" : "On"),
                selected: !App.AudioIsMuted() && App.SoundVolume() > 0n
            }}
        />
    ) {
        App.ToggleSound();
    }
    if (App.SoundCanSetVolume()) {
        const text = App.UiInteger(App.SoundVolume());
        const result = (
            <Slider
                session={session}
                props={{
                    key: 24104n,
                    id: 24104n,
                    bounds: { x: panel.x + 16.0, y: panel.y + 66.0, width: panel.width - 32.0, height: 58.0 },
                    label: Locale.Text("Volume"),
                    value_text: text,
                    semantic_label: Locale.Text("Volume"),
                    value: float32(App.SoundVolume()),
                    min: 0.0,
                    max: 100.0
                }}
            />
        );
        if (result.changed) {
            App.SetSoundVolume(s32(result.value + 0.5));
        }
    }
    End(session);
}

function StatusChip(session: Session, key: u64, bounds: Rectangle, shape: string, color: Color, value: string): void {
    const chapter = Game.StageOf(App.game.level);
    const look = App.JourneyLookFor(chapter);
    DrawCardShadow(session, key + 600000n, bounds, 16.0, look);
    <Box
        session={session}
        props={{ key: key, bounds: bounds, fill: Appearance.Canvas(), border: look.accent, radius: 16.0 }}
    />;
    <SvgIcon
        session={session}
        props={{
            bounds: { x: bounds.x + 10.0, y: bounds.y + (bounds.height - 21.0) / 2.0, width: 21.0, height: 21.0 },
            shape: shape,
            color: color
        }}
    />;
    GameText(
        session,
        key + 1n,
        value,
        { x: bounds.x + 37.0, y: bounds.y + (bounds.height - 24.0) / 2.0, width: bounds.width - 43.0, height: 24.0 },
        18n
    );
}

function LivesChip(session: Session, bounds: Rectangle): void {
    const chapter = Game.StageOf(App.game.level);
    const look = App.JourneyLookFor(chapter);
    DrawCardShadow(session, 617000n, bounds, 16.0, look);
    <Box
        session={session}
        props={{ key: 17n, bounds: bounds, fill: Appearance.Canvas(), border: look.accent, radius: 16.0 }}
    />;
    let slots = App.game.lives;
    if (slots < 3n) {
        slots = 3n;
    }
    let columns = slots;
    if (columns > 5n) {
        columns = 5n;
    }
    const rows = (slots + columns - 1n) / columns;
    let size = (bounds.width - 16.0) / float32(columns) - 2.0;
    if (size > 21.0) {
        size = 21.0;
    }
    const height_size = (bounds.height - 6.0) / float32(rows) - 2.0;
    if (size > height_size) {
        size = height_size;
    }
    const width = float32(columns) * (size + 2.0) - 2.0;
    const height = float32(rows) * (size + 2.0) - 2.0;
    for (let heart: s32 = 0n; heart <= slots - 1n; heart += s32(1)) {
        <SvgIcon
            session={session}
            props={{
                bounds: {
                    x: bounds.x + (bounds.width - width) / 2.0 + float32(heart % columns) * (size + 2.0),
                    y: bounds.y + (bounds.height - height) / 2.0 + float32(heart / columns) * (size + 2.0),
                    width: size,
                    height: size
                },
                shape: HeartIcon.Shape,
                color:
                    heart < App.game.lives
                        ? { r: 218n, g: 105n, b: 104n, a: 255n }
                        : { r: 201n, g: 211n, b: 185n, a: 255n }
            }}
        />;
    }
}

function TopBar(session: Session, hud: Rectangle): void {
    const look = App.JourneyLookFor(Game.StageOf(App.game.level));
    <Box session={session} props={{ key: 10n, bounds: hud, fill: Appearance.Surface(), border: look.accent_dark }} />;
    <Box
        session={session}
        props={{
            key: 15n,
            bounds: { x: hud.x, y: hud.y + hud.height - 5.0, width: hud.width, height: 5.0 },
            fill: look.accent,
            fill_bottom: look.accent_dark,
            has_fill_bottom: true
        }}
    />;
    if (App.game.mode === Game.MODE_EDITOR) {
        if (
            <Button
                session={session}
                props={{
                    key: 8228n,
                    bounds: { x: hud.x + 12.0, y: hud.y + 5.0, width: 38.0, height: 32.0 },
                    label: Locale.Text("Previous level"),
                    icon_only: true,
                    icon_shape: "S2rr:M15 6L9 12L15 18"
                }}
            />
        ) {
            App.EditorSwitch(-1n);
        }
        if (
            <Button
                session={session}
                props={{
                    key: 8229n,
                    bounds: { x: hud.x + 54.0, y: hud.y + 5.0, width: 38.0, height: 32.0 },
                    label: Locale.Text("Next level"),
                    icon_only: true,
                    icon_shape: "S2rr:M9 6L15 12L9 18"
                }}
            />
        ) {
            App.EditorSwitch(1n);
        }
        if (
            <Button
                session={session}
                props={{
                    key: 8225n,
                    bounds: { x: hud.x + 102.0, y: hud.y + 5.0, width: 88.0, height: 32.0 },
                    label: Locale.Text("Levels"),
                    tone: ButtonTone.ButtonToneSuccess
                }}
            />
        ) {
            App.EditorBrowse();
        }
        if (
            <Button
                session={session}
                props={{
                    key: 8226n,
                    bounds: { x: hud.x + 202.0, y: hud.y + 5.0, width: 96.0, height: 32.0 },
                    label: Locale.Text("Landscape"),
                    tone: !App.editor.turned ? ButtonTone.ButtonToneSuccess : ButtonTone.ButtonToneNeutral
                }}
            /> &&
            App.editor.turned
        ) {
            App.EditorTurn();
        }
        if (
            <Button
                session={session}
                props={{
                    key: 8227n,
                    bounds: { x: hud.x + 306.0, y: hud.y + 5.0, width: 86.0, height: 32.0 },
                    label: Locale.Text("Portrait"),
                    tone: App.editor.turned ? ButtonTone.ButtonToneSuccess : ButtonTone.ButtonToneNeutral
                }}
            /> &&
            !App.editor.turned
        ) {
            App.EditorTurn();
        }
        return;
    }
    const narrow = hud.width < 520.0;
    const chapter = App.StageName(Game.StageOf(App.game.level));
    const total_label = App.HudLevelTotal();
    GameText(session, 11n, chapter, { x: hud.x + 16.0, y: hud.y + 10.0, width: 100.0, height: 22.0 }, 17n);
    const level_text = App.HudLevelNumber();
    if (narrow) {
        GameText(session, 12n, level_text, { x: hud.x + 112.0, y: hud.y + 12.0, width: 26.0, height: 20.0 }, 15n);
        GameText(
            session,
            13n,
            total_label,
            { x: hud.x + 138.0, y: hud.y + 12.0, width: 38.0, height: 20.0 },
            14n,
            true
        );
    } else {
        GameText(session, 12n, level_text, { x: hud.x + 16.0, y: hud.y + 36.0, width: 26.0, height: 20.0 }, 15n);
        GameText(session, 13n, total_label, { x: hud.x + 42.0, y: hud.y + 36.0, width: 38.0, height: 20.0 }, 14n, true);
    }
    let group_x = hud.x + 124.0;
    let group_width = hud.width - 200.0;
    if (group_width > 340.0) {
        group_x += (group_width - 340.0) / 2.0;
        group_width = 340.0;
    }
    let chip_y = hud.y + 16.0;
    let chip_height: float32 = 40.0;
    if (narrow) {
        group_x = hud.x + 12.0;
        group_width = hud.width - 24.0;
        chip_y = hud.y + 60.0;
        chip_height = 34.0;
    }
    const chip_width = (group_width - 16.0) / 3.0;
    const apples_text = App.HudApplesText();
    const score_text = App.HudScoreText();
    LivesChip(session, { x: group_x, y: chip_y, width: chip_width, height: chip_height });
    StatusChip(
        session,
        19n,
        { x: group_x + chip_width + 8.0, y: chip_y, width: chip_width, height: chip_height },
        AppleIcon.Shape,
        { r: 210n, g: 78n, b: 65n, a: 255n },
        apples_text
    );
    StatusChip(
        session,
        21n,
        { x: group_x + (chip_width + 8.0) * 2.0, y: chip_y, width: chip_width, height: chip_height },
        StarIcon.Shape,
        { r: 210n, g: 152n, b: 46n, a: 255n },
        score_text
    );
    if (App.game.mode === Game.MODE_PLAYING) {
        const sound_bounds: Rectangle = { x: hud.x + hud.width - 116.0, y: hud.y + 8.0, width: 48.0, height: 48.0 };
        if (
            <Button
                session={session}
                props={{
                    key: 24110n,
                    bounds: sound_bounds,
                    label: Locale.Text("Volume"),
                    icon_only: true,
                    class_name: 10n,
                    icon_shape: "S1.8rr:M4 9H8L13 5V19L8 15H4ZM16 8C19 10 19 14 16 16M19 5C24 9 24 15 19 19",
                    tone: ButtonTone.ButtonToneSuccess,
                    emphasis: ButtonEmphasis.ButtonEmphasisFilled
                }}
            />
        ) {
            App.ToggleSoundPopup();
        }
        if (
            <Button
                session={session}
                props={{
                    key: 59n,
                    bounds: { x: hud.x + hud.width - 60.0, y: hud.y + 8.0, width: 48.0, height: 48.0 },
                    label: Locale.Text("Pause"),
                    icon_only: true,
                    class_name: 10n,
                    icon_shape: "F:M7 5H10V19H7ZM14 5H17V19H14Z",
                    tone: ButtonTone.ButtonToneSuccess,
                    emphasis: ButtonEmphasis.ButtonEmphasisFilled
                }}
            />
        ) {
            App.PauseFromHud();
        }
        SoundPopup(session, hud, sound_bounds);
    }
}

function PlainText(session: Session, key: u64, text: string, bounds: Rectangle, size: s32): void {
    <Text
        session={session}
        props={{ key: key, bounds: bounds, text: text, size: size, wrap: NativeText.Wrap.TextWrapNone }}
    />;
}

function EditorHomeScreen(session: Session, area: Rectangle, now: s64): void {
    const portrait = area.height > area.width;
    <Box session={session} props={{ key: 40000n, bounds: area, fill: { r: 34n, g: 66n, b: 39n, a: 255n } }} />;
    // Wide windows crop the lower grass, keeping the Apfelwurm Editor title.
    let source: Rectangle = nativeInit<Rectangle>({});
    if (!portrait && area.width > area.height * 1.5) {
        const art_width = App.EditorTitleWidth();
        source = { x: 0.0, y: 0.0, width: art_width, height: (art_width * area.height) / area.width };
    }
    <Image
        session={session}
        props={{
            key: 40001n,
            asset_path: App.TitleEditorArtPath(portrait),
            bounds: area,
            source: source,
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            alt_text: "Apfelwurm Editor: the little worm laying out a hedge maze on a meadow workbench"
        }}
    />;
    <Box session={session} props={{ key: 40002n, bounds: area, fill: Appearance.ArtworkShade() }} />;
    <Box
        session={session}
        props={{
            key: 40003n,
            bounds: { x: area.x, y: area.y + area.height - 380.0, width: area.width, height: 380.0 },
            fill: { r: 20n, g: 47n, b: 22n, a: 0n },
            fill_bottom: { r: 20n, g: 47n, b: 22n, a: 200n },
            has_fill_bottom: true
        }}
    />;
    if (
        !App.EditorApp() && (
            <Button
                session={session}
                props={{
                    key: 40004n,
                    bounds: { x: area.x + 12.0, y: area.y + 12.0, width: 84.0, height: 44.0 },
                    label: Locale.Text("Back"),
                    class_name: 11n
                }}
            />
        )
    ) {
        App.OpenStages();
        return;
    }
    // Installed legacy addons retain their own campaign records. The shared
    // Apps host opens the verified addon without moving or merging save data.
    if (
        App.CanOpenEditorAddon() && (
            <Button
                session={session}
                props={{
                    key: 40018n,
                    bounds: { x: area.x + area.width - 204.0, y: area.y + 12.0, width: 192.0, height: 44.0 },
                    label: "Apfelwurm Editor",
                    class_name: 11n
                }}
            />
        )
    ) {
        App.OpenEditorAddon();
        return;
    }
    let width = area.width - 48.0;
    if (width > 300.0) {
        width = 300.0;
    }
    const left = area.x + (area.width - width) / 2.0;
    // The column grows upwards from the bottom: My levels, From a level,
    // New level, then Continue when a board is open.
    let y = area.y + area.height - 84.0;
    const changes = App.editor_everything ? 0n : App.EditorChangeCount();
    if (changes > 0n) {
        if (
            <Button
                session={session}
                props={{
                    key: 40014n,
                    bounds: { x: left, y: y + 26.0, width: width, height: 40.0 },
                    label: Locale.Text("Campaign changes"),
                    tone: ButtonTone.ButtonToneNeutral,
                    emphasis: ButtonEmphasis.ButtonEmphasisSoft
                }}
            />
        ) {
            App.EditorShowChanges();
            return;
        }
        y -= 52.0;
    }
    if (App.editor_everything) {
        if (
            <Button
                session={session}
                props={{
                    key: 40015n,
                    bounds: { x: left, y: y, width: width, height: 52.0 },
                    label: Locale.Text("Edit campaign"),
                    class_name: 13n,
                    pill: true,
                    tone: ButtonTone.ButtonToneNeutral
                }}
            />
        ) {
            App.EditorPick(App.EDITOR_PICK_CAMPAIGN);
            return;
        }
        y -= 64.0;
    }
    const community_available = App.EditorCommunityAvailable();
    const half = community_available ? (width - 10.0) / 2.0 : width;
    if (
        <Button
            session={session}
            props={{
                key: 40013n,
                bounds: { x: left, y: y, width: half, height: 52.0 },
                label: Locale.Text("My levels"),
                class_name: 13n,
                pill: true,
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorOpenMine();
        return;
    }
    if (
        community_available && (
            <Button
                session={session}
                props={{
                    key: 40017n,
                    bounds: { x: left + half + 10.0, y: y, width: half, height: 52.0 },
                    label: Locale.Text("Community"),
                    class_name: 13n,
                    pill: true,
                    tone: ButtonTone.ButtonToneNeutral
                }}
            />
        )
    ) {
        App.EditorOpenCommunity(now);
        return;
    }
    y -= 64.0;
    if (
        <Button
            session={session}
            props={{
                key: 40012n,
                bounds: { x: left, y: y, width: width, height: 52.0 },
                label: Locale.Text("From a level"),
                class_name: 13n,
                pill: true,
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorPick(App.EDITOR_PICK_TEMPLATE);
        return;
    }
    y -= 72.0;
    if (
        <Button
            session={session}
            props={{
                key: 40011n,
                bounds: { x: left, y: y, width: width, height: 60.0 },
                label: Locale.Text("New level"),
                class_name: 13n,
                pill: true,
                size: ControlSize.ControlSizeLarge,
                tone: ButtonTone.ButtonToneSuccess,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    ) {
        App.EditorPick(App.EDITOR_PICK_BLANK);
        return;
    }
    y -= 72.0;
    const resume = App.EditorResumeLabel();
    if (resume !== "") {
        if (
            <Button
                session={session}
                props={{
                    key: 40010n,
                    bounds: { x: left, y: y, width: width, height: 60.0 },
                    label: resume,
                    class_name: 13n,
                    pill: true,
                    size: ControlSize.ControlSizeLarge,
                    tone: ButtonTone.ButtonToneNeutral,
                    emphasis: ButtonEmphasis.ButtonEmphasisFilled
                }}
            />
        ) {
            App.EditorResume();
            return;
        }
    }
    if (App.editor_notice !== "") {
        GameText(
            session,
            40016n,
            App.editor_notice,
            { x: area.x + 16.0, y: y - 36.0, width: area.width - 32.0, height: 24.0 },
            15n,
            false,
            true
        );
    }
}

export function EditorMineScreen(session: Session, area: Rectangle, now: s64): void {
    <Box session={session} props={{ key: 40400n, bounds: area, fill: Appearance.Canvas() }} />;
    const furthest = App.EditorFurthestStage();
    <Image
        session={session}
        props={{
            key: 40401n,
            asset_path: App.ART_STAGE_COVERS,
            bounds: area,
            source: { x: 0.0, y: float32(furthest) * App.COVER_HEIGHT, width: 960.0, height: App.COVER_HEIGHT },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            tint: u32(0xffffff30),
            alt_text: App.StageName(furthest)
        }}
    />;
    if (
        <Button
            session={session}
            props={{
                key: 40402n,
                bounds: { x: area.x + 12.0, y: area.y + 10.0, width: 84.0, height: 40.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorMineBack();
        return;
    }
    let content_width = area.width - 24.0;
    if (content_width > 640.0) {
        content_width = 640.0;
    }
    const left = area.x + (area.width - content_width) / 2.0;
    if (App.mine_list || !App.own_open) {
        CenterText(
            session,
            40403n,
            "My levels",
            { x: area.x + 104.0, y: area.y + 14.0, width: area.width - 208.0, height: 30.0 },
            22n
        );
        if (
            <Button
                session={session}
                props={{
                    key: 40404n,
                    bounds: { x: left, y: area.y + 62.0, width: content_width, height: 48.0 },
                    label: Locale.Text("New collection"),
                    pill: true,
                    tone: ButtonTone.ButtonToneSuccess,
                    emphasis: ButtonEmphasis.ButtonEmphasisFilled
                }}
            />
        ) {
            App.EditorMineCreate();
            return;
        }
        const list: Rectangle = { x: left, y: area.y + 122.0, width: content_width, height: area.height - 134.0 };
        if (Own.own_collection_count === 0n) {
            GameText(session, 40405n, "No levels yet. Start one with New level.", list, 15n, true, true);
            return;
        }
        EditorMineCollections(session, list);
        App.EditorChooseCollection();
        return;
    }
    // The open collection: rename it in place, then its levels.
    if (
        <Button
            session={session}
            props={{
                key: 40407n,
                bounds: { x: area.x + area.width - 168.0, y: area.y + 10.0, width: 156.0, height: 40.0 },
                label: Locale.Text("All collections"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorBrowseCollections();
        return;
    }
    const was_focused = App.mine_name.focused;
    const committed = NameField(
        session,
        nativeRef(App.mine_name),
        40408n,
        { x: left, y: area.y + 60.0, width: content_width, height: 52.0 },
        Locale.Text("Collection name"),
        60n
    );
    if ((committed || (was_focused && !App.mine_name.focused)) && App.mine_name.length > 0n) {
        App.EditorFinishRename();
    }
    GameText(
        session,
        40409n,
        App.VisibilityLine(Own.own_visibility),
        { x: left + 4.0, y: area.y + 118.0, width: content_width - 120.0, height: 22.0 },
        14n,
        true
    );
    if (
        Account.SharingAvailable() &&
        Own.own_level_count > 0n && (
            <Button
                session={session}
                props={{
                    key: 40420n,
                    bounds: { x: left + content_width - 104.0, y: area.y + 112.0, width: 104.0, height: 34.0 },
                    label: Locale.Text("Share"),
                    tone: ButtonTone.ButtonToneNeutral,
                    emphasis: ButtonEmphasis.ButtonEmphasisSoft
                }}
            />
        )
    ) {
        App.EditorOpenShare();
        return;
    }
    const buttons_y = area.y + area.height - 60.0;
    const half = (content_width - 12.0) / 2.0;
    if (
        <Button
            session={session}
            props={{
                key: 40480n,
                bounds: { x: left, y: buttons_y, width: half, height: 48.0 },
                label: Locale.Text("New level"),
                pill: true,
                tone: ButtonTone.ButtonToneSuccess,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    ) {
        App.EditorPick(App.EDITOR_PICK_BLANK);
        return;
    }
    if (
        <Button
            session={session}
            props={{
                key: 40481n,
                bounds: { x: left + half + 12.0, y: buttons_y, width: half, height: 48.0 },
                label: Locale.Text("From a level"),
                pill: true,
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorPick(App.EDITOR_PICK_TEMPLATE);
        return;
    }
    const list: Rectangle = { x: left, y: area.y + 148.0, width: content_width, height: buttons_y - area.y - 160.0 };
    EditorMineLevels(session, list);
    App.EditorApplyMineAction(now);
}

function EditorShareScreen(session: Session, area: Rectangle, now: s64): void {
    App.EditorSharePump(now);
    <Box session={session} props={{ key: 43000n, bounds: area, fill: Appearance.Canvas() }} />;
    const waiting = App.EditorShareWaiting();
    if (
        <Button
            session={session}
            props={{
                key: 43001n,
                bounds: { x: area.x + 12.0, y: area.y + 10.0, width: 84.0, height: 40.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorBackToMine();
        return;
    }
    CenterText(
        session,
        43002n,
        "Share collection",
        { x: area.x + 104.0, y: area.y + 14.0, width: area.width - 208.0, height: 30.0 },
        22n
    );
    let width = area.width - 24.0;
    if (width > 520.0) {
        width = 520.0;
    }
    const left = area.x + (area.width - width) / 2.0;
    PlainText(session, 43003n, App.MineTitle(), { x: left, y: area.y + 66.0, width: width, height: 28.0 }, 20n);
    GameText(
        session,
        43004n,
        App.VisibilityLine(Own.own_visibility),
        { x: left, y: area.y + 98.0, width: width, height: 22.0 },
        14n,
        true
    );
    // Private, Friends, Everyone.
    const third = (width - 20.0) / 3.0;
    for (let index: s32 = 0n; index <= 2n; index += s32(1)) {
        const value = App.EditorShareValue(index);
        const chosen = App.share_choice === value;
        if (
            <Button
                session={session}
                props={{
                    key: u64(43010n + index),
                    bounds: {
                        x: left + float32(index) * (third + 10.0),
                        y: area.y + 140.0,
                        width: third,
                        height: 48.0
                    },
                    label: Locale.Text(index === 0n ? "Only you" : App.VisibilityName(value)),
                    pill: true,
                    disabled: waiting,
                    tone: chosen ? ButtonTone.ButtonToneSuccess : ButtonTone.ButtonToneNeutral,
                    emphasis: chosen ? ButtonEmphasis.ButtonEmphasisFilled : ButtonEmphasis.ButtonEmphasisSoft
                }}
            />
        ) {
            App.EditorShareSelect(value);
        }
    }
    const published = App.EditorSharePublished();
    let action = "";
    if (App.share_choice === Collections.COLLECTION_PRIVATE) {
        if (published) {
            action = "Stop sharing";
        }
    } else {
        action = published ? "Update share" : "Share now";
    }
    if (
        action !== "" && (
            <Button
                session={session}
                props={{
                    key: 43020n,
                    bounds: { x: left, y: area.y + 206.0, width: width, height: 52.0 },
                    label: Locale.Text(action),
                    pill: true,
                    disabled: waiting,
                    size: ControlSize.ControlSizeLarge,
                    tone: ButtonTone.ButtonToneSuccess,
                    emphasis: ButtonEmphasis.ButtonEmphasisFilled
                }}
            />
        )
    ) {
        App.EditorShareApply(now);
    }
    if (App.share_notice !== "") {
        GameText(
            session,
            43021n,
            App.share_notice,
            { x: left, y: area.y + 272.0, width: width, height: 24.0 },
            15n,
            true,
            true
        );
    }
}

function EditorCommunityScreen(session: Session, area: Rectangle, now: s64): void {
    App.EditorSharePump(now);
    <Box session={session} props={{ key: 43100n, bounds: area, fill: Appearance.Canvas() }} />;
    const waiting = App.EditorShareWaiting();
    if (
        <Button
            session={session}
            props={{
                key: 43101n,
                bounds: { x: area.x + 12.0, y: area.y + 10.0, width: 84.0, height: 40.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorCommunityBack();
        return;
    }
    CenterText(
        session,
        43102n,
        "Community",
        { x: area.x + 104.0, y: area.y + 14.0, width: area.width - 208.0, height: 30.0 },
        22n
    );
    let width = area.width - 24.0;
    if (width > 640.0) {
        width = 640.0;
    }
    const left = area.x + (area.width - width) / 2.0;
    const committed = NameField(
        session,
        nativeRef(App.community_query),
        43103n,
        { x: left, y: area.y + 60.0, width: width - 120.0, height: 52.0 },
        Locale.Text("Player name"),
        40n
    );
    const search = (
        <Button
            session={session}
            props={{
                key: 43104n,
                bounds: { x: left + width - 110.0, y: area.y + 62.0, width: 110.0, height: 48.0 },
                label: Locale.Text("Search"),
                pill: true,
                disabled: waiting || !Account.SharingAvailable(),
                tone: ButtonTone.ButtonToneSuccess,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    );
    if ((committed || search) && !waiting && Account.SharingAvailable()) {
        App.EditorCommunitySearch(now);
    }
    let top = area.y + 124.0;
    if (App.share_notice !== "") {
        GameText(session, 43105n, App.share_notice, { x: left, y: top, width: width, height: 24.0 }, 15n, true, true);
        top += 32.0;
    }
    if (waiting) {
        return;
    }
    const list: Rectangle = { x: left, y: top, width: width, height: area.y + area.height - top - 12.0 };
    const count = Sharing.share_result_count;
    if (count <= 0n) {
        return;
    }
    EditorCommunityList(session, list);
    App.EditorCommunityFetch(now);
}

function EditorChangesScreen(session: Session, area: Rectangle): void {
    <Box session={session} props={{ key: 40700n, bounds: area, fill: Appearance.Canvas() }} />;
    if (
        <Button
            session={session}
            props={{
                key: 40701n,
                bounds: { x: area.x + 12.0, y: area.y + 10.0, width: 84.0, height: 40.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorOpenHomePage();
        return;
    }
    CenterText(
        session,
        40702n,
        "Campaign changes",
        { x: area.x + 104.0, y: area.y + 14.0, width: area.width - 208.0, height: 30.0 },
        22n
    );
    let content_width = area.width - 24.0;
    if (content_width > 640.0) {
        content_width = 640.0;
    }
    const left = area.x + (area.width - content_width) / 2.0;
    GameText(
        session,
        40703n,
        "These levels play as you changed them. Reset one to play the original again.",
        { x: left, y: area.y + 58.0, width: content_width, height: 40.0 },
        14n,
        true
    );
    const list: Rectangle = { x: left, y: area.y + 104.0, width: content_width, height: area.height - 116.0 };
    EditorChangesList(session, list);
    App.EditorResetChange();
}

function EditorStagesScreen(session: Session, area: Rectangle): void {
    const furthest = App.EditorFurthestStage();
    <Box session={session} props={{ key: 40100n, bounds: area, fill: { r: 34n, g: 66n, b: 39n, a: 255n } }} />;
    <Image
        session={session}
        props={{
            key: 40101n,
            asset_path: App.ART_STAGE_COVERS,
            bounds: area,
            source: { x: 0.0, y: float32(furthest) * App.COVER_HEIGHT, width: 960.0, height: App.COVER_HEIGHT },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            alt_text: App.StageName(furthest)
        }}
    />;
    <Box session={session} props={{ key: 40102n, bounds: area, fill: Appearance.ArtworkShade() }} />;
    if (
        <Button
            session={session}
            props={{
                key: 40103n,
                bounds: { x: area.x + 12.0, y: area.y + 12.0, width: 84.0, height: 44.0 },
                label: Locale.Text("Back"),
                class_name: 11n
            }}
        />
    ) {
        App.EditorOpenHomePage();
        return;
    }
    const title: Rectangle = { x: area.x + 108.0, y: area.y + 14.0, width: area.width - 216.0, height: 40.0 };
    const surface = Appearance.Surface();
    surface.a = 225n;
    <Box session={session} props={{ key: 40104n, bounds: title, fill: surface, radius: 14.0 }} />;
    CenterText(
        session,
        40105n,
        App.editor_pick === App.EDITOR_PICK_BLANK
            ? "New level"
            : App.editor_pick === App.EDITOR_PICK_TEMPLATE
              ? "From a level"
              : "Choose landscape",
        { x: title.x + 8.0, y: title.y + 6.0, width: title.width - 16.0, height: 28.0 },
        20n
    );
    const grid: Rectangle = {
        x: area.x + 12.0,
        y: area.y + 68.0,
        width: area.width - 24.0,
        height: area.height - 80.0
    };
    EditorStagesGrid(session, grid);
    App.EditorApplyStage();
}

function EditorLevelBrowser(session: Session, area: Rectangle): void {
    const chapter = App.editor_stage;
    <Box session={session} props={{ key: 8700n, bounds: area, fill: Appearance.Canvas() }} />;
    // The landscape's painting stays faintly behind its levels.
    <Image
        session={session}
        props={{
            key: 8706n,
            asset_path: App.ART_STAGE_COVERS,
            bounds: area,
            source: { x: 0.0, y: float32(chapter) * App.COVER_HEIGHT, width: 960.0, height: App.COVER_HEIGHT },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            tint: u32(0xffffff38),
            alt_text: App.StageName(chapter)
        }}
    />;
    if (
        <Button
            session={session}
            props={{
                key: 8703n,
                bounds: { x: area.x + 10.0, y: area.y + 8.0, width: 88.0, height: 36.0 },
                label: Locale.Text("Back"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorOpenStages();
        return;
    }
    const previous = App.EditorStageStep(chapter, -1n);
    const following = App.EditorStageStep(chapter, 1n);
    if (
        <Button
            session={session}
            props={{
                key: 8704n,
                bounds: { x: area.x + area.width - 94.0, y: area.y + 8.0, width: 38.0, height: 36.0 },
                label: Locale.Text("Previous landscape"),
                icon_only: true,
                icon_shape: "S2rr:M15 6L9 12L15 18",
                disabled: previous === chapter
            }}
        />
    ) {
        App.EditorSelectStage(previous);
        return;
    }
    if (
        <Button
            session={session}
            props={{
                key: 8705n,
                bounds: { x: area.x + area.width - 48.0, y: area.y + 8.0, width: 38.0, height: 36.0 },
                label: Locale.Text("Next landscape"),
                icon_only: true,
                icon_shape: "S2rr:M9 6L15 12L9 18",
                disabled: following === chapter
            }}
        />
    ) {
        App.EditorSelectStage(following);
        return;
    }
    CenterText(
        session,
        8701n,
        App.StageName(chapter),
        { x: area.x + 102.0, y: area.y + 10.0, width: area.width - 204.0, height: 28.0 },
        18n
    );
    const first = Game.StageFirst(chapter);
    const count = Game.StageLevels(chapter);
    // Cards keep the size of a full landscape; only the open levels show.
    const open = App.EditorOpenLevels(chapter);
    let columns: s32 = 8n;
    for (let candidate: s32 = 4n; candidate <= 11n; candidate += s32(1)) {
        let rows = (count + candidate - 1n) / candidate;
        let item_width = (area.width - 16.0 - float32(candidate - 1n) * 8.0) / float32(candidate);
        const total = float32(rows) * (item_width * 0.75 + 30.0) + float32(rows - 1n) * 8.0 + 56.0;
        if (total <= area.height) {
            columns = s32(candidate);
            break;
        }
    }
    const item_width = (area.width - 16.0 - float32(columns - 1n) * 8.0) / float32(columns);
    const item_height = item_width * 0.75 + 30.0;
    const pointer = App.GamePointer(session);
    for (let index: s32 = 0n; index <= open - 1n; index += s32(1)) {
        const column = index % columns;
        const row = index / columns;
        const bounds: Rectangle = {
            x: area.x + 8.0 + float32(column) * (item_width + 8.0),
            y: area.y + 56.0 + float32(row) * (item_height + 8.0),
            width: item_width,
            height: item_height
        };
        const level = first + s32(index);
        const current = App.EditorStageCurrent(level);
        const edited = App.EditorStageEdits(level);
        if (pointer.pressed && NativeInput.PointInBounds(pointer.x, pointer.y, bounds)) {
            App.EditorSelectLevel(level);
            return;
        }
        <Box
            session={session}
            props={{
                key: 8710n + u64(index),
                bounds: bounds,
                fill: current ? { r: 207n, g: 225n, b: 175n, a: 255n } : Appearance.Surface(),
                border: edited ? { r: 120n, g: 220n, b: 150n, a: 255n } : { r: 240n, g: 242n, b: 232n, a: 90n },
                radius: 10.0
            }}
        />;
        // The picture is the effective board, including a personal override.
        const thumb: Rectangle = {
            x: bounds.x + 6.0,
            y: bounds.y + 6.0,
            width: bounds.width - 12.0,
            height: (bounds.width - 12.0) * 0.75
        };
        App.DrawLevelPreview(session, 52000000n + u64(level) * 2048n, thumb, level, App.editor.turned);
        const number = App.UiInteger(index + 1n);
        CenterText(
            session,
            8760n + u64(index),
            number,
            { x: bounds.x, y: bounds.y + bounds.height - 26.0, width: bounds.width, height: 22.0 },
            15n
        );
        if (edited) {
            <Box
                session={session}
                props={{
                    key: 8850n + u64(index),
                    bounds: { x: bounds.x + bounds.width - 14.0, y: bounds.y + 6.0, width: 8.0, height: 8.0 },
                    fill: { r: 120n, g: 220n, b: 150n, a: 255n },
                    radius: 4.0
                }}
            />;
        }
    }
    if (open < count) {
        const rows = (open + columns - 1n) / columns;
        GameText(
            session,
            8707n,
            "Finish levels to unlock more",
            {
                x: area.x + 16.0,
                y: area.y + 64.0 + float32(rows) * (item_height + 8.0),
                width: area.width - 32.0,
                height: 24.0
            },
            15n,
            true,
            true
        );
    }
}

function EditorBoardScreen(session: Session, area: Rectangle, now: s64): void {
    const stage_of_level = Game.StageOf(App.editor.level);
    const tiles = App.ART_SPRITES;
    const panel: Rectangle = {
        x: area.x + area.width - App.EDITOR_PANEL_WIDTH,
        y: area.y,
        width: App.EDITOR_PANEL_WIDTH,
        height: area.height
    };
    const canvas: Rectangle = { x: area.x, y: area.y, width: area.width - App.EDITOR_PANEL_WIDTH, height: area.height };
    // The board keeps whatever orientation EditorLoad or EditorTurn last set.
    const stage = App.BoardIn(canvas);
    const pointer = App.GamePointer(session);
    App.DrawEditorBoard(session, stage, pointer, App.GameSecondaryPointer(session));
    <Box session={session} props={{ key: 8200n, bounds: panel, fill: Appearance.Surface() }} />;
    const level_text = App.EditorLevelNumber();
    GameText(session, 8202n, "LEVEL", { x: panel.x + 8.0, y: panel.y + 8.0, width: 50.0, height: 20.0 }, 14n);
    GameText(session, 8203n, level_text, { x: panel.x + 60.0, y: panel.y + 8.0, width: 30.0, height: 20.0 }, 14n);
    GameText(
        session,
        8204n,
        App.StageName(stage_of_level),
        { x: panel.x + 110.0, y: panel.y + 8.0, width: 90.0, height: 20.0 },
        14n
    );
    if (App.editor.save_failed) {
        <Box
            session={session}
            props={{
                key: 8206n,
                bounds: { x: panel.x + 168.0, y: panel.y + 6.0, width: 74.0, height: 22.0 },
                fill: { r: 170n, g: 40n, b: 40n, a: 235n },
                radius: 6.0
            }}
        />;
        GameText(
            session,
            8207n,
            "SAVE FAILED",
            { x: panel.x + 170.0, y: panel.y + 8.0, width: 72.0, height: 18.0 },
            12n
        );
    } else if (App.editor.dirty) {
        GameText(session, 8205n, "unsaved", { x: panel.x + 140.0, y: panel.y + 8.0, width: 60.0, height: 20.0 }, 13n);
    }
    <Box
        session={session}
        props={{
            key: 8208n,
            bounds: { x: panel.x + 8.0, y: panel.y + 34.0, width: 40.0, height: 40.0 },
            fill: { r: 255n, g: 255n, b: 255n, a: 30n },
            radius: 8.0
        }}
    />;
    App.DrawBrush(
        session,
        8209n,
        { x: panel.x + 9.0, y: panel.y + 35.0, width: 38.0, height: 38.0 },
        App.editor.brush,
        stage_of_level,
        tiles
    );
    GameText(session, 8210n, "BRUSH", { x: panel.x + 56.0, y: panel.y + 34.0, width: 70.0, height: 18.0 }, 13n);
    const brush_text = App.EditorBrushNumber();
    GameText(session, 8211n, brush_text, { x: panel.x + 56.0, y: panel.y + 54.0, width: 40.0, height: 18.0 }, 13n);
    if (Custom.IsMirroredLayout(App.editor.level, App.editor.turned)) {
        // A mirror that would lose a passage shows the fallback instead.
        const guessed = Custom.MirrorFallback(App.editor.level, App.editor.turned);
        GameText(
            session,
            8224n,
            guessed ? "Best guess — edit and save" : "Mirrored — edit and save",
            { x: panel.x + 8.0, y: panel.y + 80.0, width: 232.0, height: 20.0 },
            12n
        );
    }
    const blocked = App.EditorBlockages();
    if (blocked !== 0n) {
        let note = "entrance blocked";
        if (blocked === 2n) {
            note = "exit blocked";
        } else if (blocked === 3n) {
            note = "entry and exit blocked";
        }
        <Box
            session={session}
            props={{
                key: 8212n,
                bounds: { x: panel.x + 8.0, y: panel.y + 80.0, width: 232.0, height: 20.0 },
                fill: { r: 170n, g: 40n, b: 40n, a: 235n },
                radius: 6.0
            }}
        />;
        GameText(session, 8213n, note, { x: panel.x + 14.0, y: panel.y + 82.0, width: 220.0, height: 16.0 }, 12n);
    }

    const inner: Rectangle = {
        x: panel.x + 8.0,
        y: panel.y + 104.0,
        width: panel.width - 16.0,
        height: panel.height - 254.0
    };
    EditorPalette(
        session,
        inner,
        pointer.pressed && NativeInput.PointInBounds(pointer.x, pointer.y, inner),
        pointer.x,
        pointer.y
    );

    const bottom = panel.y + panel.height - 142.0;
    GameText(session, 8215n, "APPLES", { x: panel.x + 8.0, y: bottom + 8.0, width: 64.0, height: 20.0 }, 14n);
    if (
        <Button
            session={session}
            props={{
                key: 8216n,
                bounds: { x: panel.x + 76.0, y: bottom, width: 36.0, height: 32.0 },
                label: Locale.Text("Fewer apples"),
                icon_shape: "S2rr:M5 12L19 12",
                icon_only: true,
                tone: ButtonTone.ButtonToneNeutral,
                emphasis: ButtonEmphasis.ButtonEmphasisSoft
            }}
        />
    ) {
        App.EditorSetApples(-1n);
    }
    const apple_text = App.EditorAppleNumber();
    GameText(session, 8217n, apple_text, { x: panel.x + 120.0, y: bottom + 8.0, width: 28.0, height: 20.0 }, 14n);
    if (
        <Button
            session={session}
            props={{
                key: 8218n,
                bounds: { x: panel.x + 152.0, y: bottom, width: 36.0, height: 32.0 },
                label: Locale.Text("More apples"),
                icon_shape: "S2rr:M12 5L12 19",
                icon_only: true,
                tone: ButtonTone.ButtonToneNeutral,
                emphasis: ButtonEmphasis.ButtonEmphasisSoft
            }}
        />
    ) {
        App.EditorSetApples(1n);
    }
    if (
        <Button
            session={session}
            props={{
                key: 8219n,
                bounds: { x: panel.x + 8.0, y: bottom + 40.0, width: 110.0, height: 40.0 },
                label: Locale.Text("Save"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorSave();
    }
    const reset_label = App.editor.reset_armed ? "Sure?" : "Reset";
    if (
        <Button
            session={session}
            props={{
                key: 8220n,
                bounds: { x: panel.x + 130.0, y: bottom + 40.0, width: 110.0, height: 40.0 },
                label: reset_label,
                tone: ButtonTone.ButtonToneNeutral,
                disabled: App.editor.own && !App.editor.turned,
                emphasis: App.editor.reset_armed
                    ? ButtonEmphasis.ButtonEmphasisFilled
                    : ButtonEmphasis.ButtonEmphasisSoft
            }}
        />
    ) {
        App.EditorResetPress();
    }
    if (
        <Button
            session={session}
            props={{
                key: 8221n,
                bounds: { x: panel.x + 8.0, y: bottom + 88.0, width: 110.0, height: 40.0 },
                label: Locale.Text("Playtest"),
                tone: ButtonTone.ButtonToneSuccess,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled
            }}
        />
    ) {
        App.EditorPlaytest(now);
    }
    if (
        <Button
            session={session}
            props={{
                key: 8222n,
                bounds: { x: panel.x + 130.0, y: bottom + 88.0, width: 110.0, height: 40.0 },
                label: Locale.Text("Title"),
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.EditorExit();
    }
}

function EditorScreen(session: Session, area: Rectangle, now: s64): void {
    const page = App.editor_page;
    if (page === App.EDITOR_PAGE_HOME) {
        EditorHomeScreen(session, area, now);
    } else if (page === App.EDITOR_PAGE_STAGES) {
        EditorStagesScreen(session, area);
    } else if (page === App.EDITOR_PAGE_MINE) {
        EditorMineScreen(session, area, now);
    } else if (page === App.EDITOR_PAGE_CHANGES) {
        EditorChangesScreen(session, area);
    } else if (page === App.EDITOR_PAGE_SHARE) {
        EditorShareScreen(session, area, now);
    } else if (page === App.EDITOR_PAGE_COMMUNITY) {
        EditorCommunityScreen(session, area, now);
    } else if (App.editor.browsing) {
        EditorLevelBrowser(session, area);
    } else {
        EditorBoardScreen(session, area, now);
    }
}

export function NameField(
    session: Session,
    field: NativeRef<App.NameField>,
    key: u64,
    bounds: Rectangle,
    label: string,
    max_bytes: s32
): boolean {
    const raw_length = nativeDeref(field).state.length;
    const input = App.BeginNameField(session, field);
    const edited = (
        <TextField
            session={session}
            state={nativeRef(nativeDeref(field).state)}
            props={{
                key: key,
                bounds: bounds,
                label: label,
                placeholder: label,
                focus_id: s32(key),
                max_bytes: max_bytes,
                max_codepoints: max_bytes,
                input: input
            }}
        />
    );
    App.EndNameField(field, raw_length, edited.changed);
    return edited.committed;
}

function LocalScreen(
    session: Session,
    area: Rectangle,
    key: s32,
    now: s64,
    input: NativeInput.FrameInputSnapshot
): void {
    <Box session={session} props={{ key: 31000n, bounds: area, fill: Appearance.Canvas() }} />;
    if (App.local_round.phase === Local.SETUP) {
        // A focused name takes the typing; Enter or Escape only leave it.
        const editing = App.LocalSetupEditing();
        if (key === NativeInput.KeyEscape && !editing) {
            App.OpenStages();
            return;
        }
        PageHeading(session, area, "Local multiplayer");
        CenterText(
            session,
            31001n,
            "Players",
            { x: area.x + 16.0, y: area.y + 82.0, width: area.width - 32.0, height: 30.0 },
            20n
        );
        for (let count: s32 = 2n; count <= 4n; count += s32(1)) {
            let x = area.x + area.width / 2.0 - 94.0 + float32(count - 2n) * 64.0;
            if (
                <Button
                    session={session}
                    props={{
                        key: u64(31010n + count),
                        bounds: { x: x, y: area.y + 124.0, width: 60.0, height: 44.0 },
                        label: App.UiInteger(count),
                        selected: App.local_players === count
                    }}
                />
            ) {
                App.LocalSetPlayers(count);
            }
        }
        // One row a player: name, skin and keys. Narrow windows drop the
        // skin's name before anything else.
        const wide = area.width >= 760.0;
        let row_width: float32 = wide ? 712.0 : 560.0;
        if (row_width > area.width - 32.0) {
            row_width = area.width - 32.0;
        }
        const left = area.x + (area.width - row_width) / 2.0;
        const field_width: float32 = row_width >= 560.0 ? 200.0 : 150.0;
        for (let index: s32 = 0n; index <= App.local_players - 1n; index += s32(1)) {
            let id = s32(index);
            App.LocalCheckSkin(id);
            const y = area.y + 184.0 + float32(index) * 60.0;
            if (App.LocalCanEditNames()) {
                LocalNameField(session, id, { x: left, y: y, width: field_width, height: 44.0 }, key);
            } else {
                GameText(
                    session,
                    u64(31020n + id),
                    App.LocalDisplayName(id),
                    { x: left, y: y + 8.0, width: field_width, height: 28.0 },
                    18n
                );
            }
            let x = left + field_width + 12.0;
            if (
                <Button
                    session={session}
                    props={{
                        key: u64(30010n + id),
                        bounds: { x: x, y: y, width: 40.0, height: 44.0 },
                        label: Locale.Text("Previous skin"),
                        icon_only: true,
                        icon_shape: "S2rr:M15 6L9 12L15 18"
                    }}
                />
            ) {
                App.LocalCycleSkin(id, -1n);
            }
            App.CharacterPreview(
                session,
                u64(30100n + id * 32n),
                { x: x + 46.0, y: y, width: 96.0, height: 44.0 },
                App.LocalSkin(id)
            );
            if (
                <Button
                    session={session}
                    props={{
                        key: u64(30020n + id),
                        bounds: { x: x + 148.0, y: y, width: 40.0, height: 44.0 },
                        label: Locale.Text("Next skin"),
                        icon_only: true,
                        icon_shape: "S2rr:M9 6L15 12L9 18"
                    }}
                />
            ) {
                App.LocalCycleSkin(id, 1n);
            }
            x += 200.0;
            if (wide) {
                GameText(
                    session,
                    u64(30030n + id),
                    App.SkinName(App.LocalSkin(id)),
                    { x: x, y: y + 10.0, width: 140.0, height: 26.0 },
                    16n,
                    true
                );
                x += 148.0;
            }
            GameText(
                session,
                u64(31030n + id),
                App.LocalControls(id),
                { x: x, y: y + 10.0, width: left + row_width - x, height: 26.0 },
                16n
            );
        }
        CenterText(
            session,
            31040n,
            "Last worm wins. Everyone enters from the bottom.",
            { x: area.x + 16.0, y: area.y + area.height - 120.0, width: area.width - 32.0, height: 26.0 },
            15n
        );
        if (
            <Button
                session={session}
                props={{
                    key: 31041n,
                    bounds: {
                        x: area.x + (area.width - 240.0) / 2.0,
                        y: area.y + area.height - 72.0,
                        width: 240.0,
                        height: 48.0
                    },
                    label: Locale.Text("Start round"),
                    class_name: 10n
                }}
            /> ||
            (key === NativeInput.KeyEnter && !editing)
        ) {
            App.LocalStart(now);
        }
        return;
    }
    App.AdvanceLocal(input, key, now);
    const header: Rectangle = { x: area.x, y: area.y, width: area.width, height: 72.0 };
    for (let id: s32 = 0n; id <= App.local_round.count - 1n; id += s32(1)) {
        const width = (area.width - 100.0) / float32(App.local_round.count);
        const x = header.x + 8.0 + float32(id) * width;
        GameText(
            session,
            u64(31100n + id),
            App.LocalDisplayName(id),
            { x: x, y: header.y + 6.0, width: width - 8.0, height: 24.0 },
            16n
        );
        GameText(
            session,
            u64(31110n + id),
            nativeAt(App.local_round.players, id).alive
                ? App.UiInteger(nativeAt(App.local_round.players, id).score)
                : "Out",
            { x: x, y: header.y + 34.0, width: width - 8.0, height: 24.0 },
            16n,
            !nativeAt(App.local_round.players, id).alive
        );
    }
    if (
        <Button
            session={session}
            props={{
                key: 31120n,
                bounds: { x: area.x + area.width - 88.0, y: area.y + 14.0, width: 76.0, height: 42.0 },
                label: Locale.Text("Pause"),
                disabled: App.local_round.phase !== Local.PLAYING
            }}
        />
    ) {
        App.LocalPause();
    }
    const stage = App.BoardIn({ x: area.x, y: area.y + 72.0, width: area.width, height: area.height - 72.0 });
    App.DrawLocalBoard(session, stage);
    if (App.local_round.phase === Local.PAUSED || App.local_round.phase === Local.FINISHED) {
        const panel: Rectangle = {
            x: area.x + (area.width - 300.0) / 2.0,
            y: area.y + (area.height - 236.0) / 2.0,
            width: 300.0,
            height: 236.0
        };
        <Box
            session={session}
            props={{
                key: 39000n,
                bounds: panel,
                fill: Appearance.Surface(),
                border: Appearance.Border(),
                radius: 18.0
            }}
        />;
        const title =
            App.local_round.phase === Local.PAUSED ? "Paused" : App.local_round.winner < 0n ? "Draw" : "Winner";
        CenterText(session, 39001n, title, { x: panel.x + 12.0, y: panel.y + 14.0, width: 276.0, height: 32.0 }, 24n);
        if (App.local_round.phase === Local.FINISHED && App.local_round.winner >= 0n) {
            CenterText(
                session,
                39002n,
                App.LocalDisplayName(App.local_round.winner),
                { x: panel.x + 12.0, y: panel.y + 52.0, width: 276.0, height: 28.0 },
                20n
            );
        }
        if (
            <Button
                session={session}
                props={{
                    key: 39003n,
                    bounds: { x: panel.x + 16.0, y: panel.y + 100.0, width: 268.0, height: 48.0 },
                    label: Locale.Text(App.local_round.phase === Local.PAUSED ? "Resume" : "Play again"),
                    class_name: 10n
                }}
            />
        ) {
            if (App.local_round.phase === Local.PAUSED) {
                App.LocalResume(now);
            } else {
                App.LocalStart(now);
            }
        }
        if (
            <Button
                session={session}
                props={{
                    key: 39004n,
                    bounds: { x: panel.x + 16.0, y: panel.y + 164.0, width: 268.0, height: 48.0 },
                    label: Locale.Text("Back to title"),
                    class_name: 11n
                }}
            />
        ) {
            App.OpenStages();
        }
    }
}

function LocalNameField(session: Session, id: s32, bounds: Rectangle, key: s32): void {
    let state = App.LocalNameState(id);
    const input = App.LocalNameInput(session, id, key);
    const field_id = s32(30000) + id;
    const edited = (
        <TextField
            session={session}
            state={nativeRef(state)}
            props={{
                key: u64(field_id),
                bounds: bounds,
                label: Locale.Text("Name"),
                placeholder: App.LocalPlaceholder(id),
                focus_id: field_id,
                max_bytes: s32(16),
                max_codepoints: s32(16),
                input: input
            }}
        />
    );
    App.LocalNameChanged(id, nativeRef(state), edited.focused);
}

function RewardsScreen(session: Session, area: Rectangle): void {
    <Box session={session} props={{ key: 29620n, bounds: area, fill: { r: 8n, g: 18n, b: 12n, a: 150n } }} />;
    let width = area.width - 32.0;
    if (width > 440.0) {
        width = 440.0;
    }
    const guest = App.RewardsShowsSignIn();
    const height: float32 = guest ? 366.0 : 322.0;
    const card: Rectangle = {
        x: area.x + (area.width - width) / 2.0,
        y: area.y + (area.height - height) / 2.0 + 24.0,
        width: width,
        height: height
    };
    // A tap beside the card closes it.
    const pointer = App.GamePointer(session);
    if (
        pointer.pressed &&
        !NativeInput.PointInBounds(pointer.x, pointer.y, card) &&
        !NativeInput.PointInBounds(pointer.x, pointer.y, {
            x: card.x + (width - 120.0) / 2.0,
            y: card.y - 56.0,
            width: 120.0,
            height: 64.0
        })
    ) {
        App.CloseRewards();
        return;
    }
    const ready = Rewards.ClaimReady();
    <Box
        session={session}
        props={{ key: 29621n, bounds: card, fill: Appearance.Surface(), border: Appearance.Border(), radius: 24.0 }}
    />;
    const chest: Rectangle = { x: card.x + (width - 120.0) / 2.0, y: card.y - 60.0, width: 120.0, height: 120.0 };
    if (ready) {
        chest.y = chest.y + App.RewardBob();
    }
    RewardIcon(session, 29622n, chest, ready ? 1n : 0n, "Daily rewards");
    if (
        <Button
            session={session}
            props={{
                key: 29623n,
                bounds: { x: card.x + width - 48.0, y: card.y + 10.0, width: 38.0, height: 38.0 },
                label: Locale.Text("Close"),
                icon_only: true,
                icon_shape: "S2rr:M7 7L17 17M17 7L7 17",
                tone: ButtonTone.ButtonToneNeutral
            }}
        />
    ) {
        App.CloseRewards();
        return;
    }
    CenterText(
        session,
        29624n,
        "Daily rewards",
        { x: card.x + 16.0, y: card.y + 66.0, width: width - 32.0, height: 32.0 },
        24n
    );
    GameText(
        session,
        29625n,
        ready ? "Your gift is ready!" : "Come back tomorrow",
        { x: card.x + 16.0, y: card.y + 100.0, width: width - 32.0, height: 22.0 },
        15n,
        true,
        true
    );
    // Seven days: those claimed in a row, then the one to claim next.
    const claimed = Rewards.WeekClaimed();
    const streak = Rewards.Day();
    const first_day = streak - claimed + 1n;
    const gap: float32 = 6.0;
    const tile_width = (width - 32.0 - gap * 6.0) / 7.0;
    const narrow = tile_width < 44.0;
    for (let index: s32 = 0n; index <= 6n; index += s32(1)) {
        const day = first_day + s32(index);
        const done = s32(index) < claimed;
        const next = s32(index) === claimed;
        const key = u64(29630n + index * 5n);
        const tile: Rectangle = {
            x: card.x + 16.0 + float32(index) * (tile_width + gap),
            y: card.y + 136.0,
            width: tile_width,
            height: 112.0
        };
        <Box
            session={session}
            props={{
                key: key,
                bounds: tile,
                fill:
                    next && ready
                        ? { r: 255n, g: 190n, b: 64n, a: 64n }
                        : done
                          ? { r: 80n, g: 200n, b: 120n, a: 48n }
                          : Appearance.Canvas(),
                border: next || done ? App.EditorSelectedBorder() : Appearance.Border(),
                radius: 12.0
            }}
        />;
        <Text
            session={session}
            props={{
                key: key + 1n,
                bounds: { x: tile.x + 1.0, y: tile.y + 6.0, width: tile.width - 2.0, height: 18.0 },
                text: App.RewardDayLabel(index, narrow),
                size: 12n,
                align: TextAlign.TextAlignCenter,
                wrap: NativeText.Wrap.TextWrapNone
            }}
        />;
        const icon_size: float32 = tile_width < 58.0 ? tile_width - 8.0 : 50.0;
        const icon: Rectangle = {
            x: tile.x + (tile.width - icon_size) / 2.0,
            y: tile.y + 28.0,
            width: icon_size,
            height: icon_size
        };
        const skin = Rewards.DaySkin(day);
        let amount: s32 = 0n;
        if (skin > 0n) {
            App.Character(session, key + 2n, icon, skin, true);
        } else {
            // A claimed Dew day shows the coins a guest received instead.
            let dew = App.RewardDayDew(day);
            if (done && Rewards.DayCoins(day) > 0n) {
                dew = 0n;
            }
            amount = dew > 0n ? dew : Rewards.DayCoins(day);
            RewardIcon(session, key + 2n, icon, dew > 0n ? 3n : 2n, dew > 0n ? "Dew" : "Coins");
        }
        if (done) {
            <SvgIcon
                session={session}
                props={{
                    bounds: { x: tile.x + tile.width - 18.0, y: tile.y + 24.0, width: 16.0, height: 16.0 },
                    shape: "S2rr:M5 12L10 17L20 6",
                    color: App.EditorSelectedBorder()
                }}
            />;
        }
        if (skin === 0n || !narrow) {
            GameText(
                session,
                key + 3n,
                skin > 0n ? App.SkinName(skin) : App.UiInteger(amount),
                { x: tile.x + 1.0, y: tile.y + 84.0, width: tile.width - 2.0, height: 22.0 },
                skin > 0n ? 11n : narrow ? 13n : 16n,
                false,
                true
            );
        }
    }
    let y = card.y + 260.0;
    if (guest) {
        if (
            <Button
                session={session}
                props={{
                    key: 29670n,
                    bounds: { x: card.x + 16.0, y: y, width: width - 32.0, height: 36.0 },
                    label: Locale.Text("Sign in to collect Dew"),
                    icon_shape: DewIcon.Shape,
                    tone: ButtonTone.ButtonToneNeutral,
                    emphasis: ButtonEmphasis.ButtonEmphasisSoft
                }}
            />
        ) {
            Account.OpenProfile();
        }
        y += 44.0;
    }
    if (
        <Button
            session={session}
            props={{
                key: 29671n,
                bounds: { x: card.x + 16.0, y: y, width: width - 32.0, height: 52.0 },
                label: Locale.Text(ready ? "Claim" : "Come back tomorrow"),
                disabled: !ready,
                pill: true,
                tone: ButtonTone.ButtonToneSuccess,
                emphasis: ButtonEmphasis.ButtonEmphasisFilled,
                class_name: 10n
            }}
        />
    ) {
        Rewards.Claim();
    }
}

function MountainsShopOffer(session: Session, bounds: Rectangle): void {
    let width = bounds.width;
    if (width > 760.0) {
        width = 760.0;
    }
    const wide = width >= 560.0;
    let art_height = wide ? bounds.height : bounds.height - 204.0;
    if (art_height > 240.0) {
        art_height = 240.0;
    }
    if (art_height < 64.0) {
        art_height = 64.0;
    }
    const card: Rectangle = {
        x: bounds.x + (bounds.width - width) / 2.0,
        y: bounds.y,
        width: width,
        height: wide ? art_height : art_height + 204.0
    };
    <Box session={session} props={{ key: 28700n, bounds: card, fill: Appearance.Surface(), radius: 16.0 }} />;
    const cover: Rectangle = {
        x: card.x + 8.0,
        y: card.y + 8.0,
        width: wide ? width * 0.48 - 16.0 : width - 16.0,
        height: art_height - 16.0
    };
    <Image
        session={session}
        props={{
            key: 28701n,
            asset_path: App.ART_STAGE_COVERS,
            bounds: cover,
            source: { x: 0.0, y: 4.0 * App.COVER_HEIGHT, width: 960.0, height: App.COVER_HEIGHT },
            fit: NativeImage.ImageFit.ImageFitCover,
            smooth: true,
            radius: 12.0,
            alt_text: Locale.Text("Mountains")
        }}
    />;
    const x = wide ? card.x + width * 0.48 : card.x + 12.0;
    const y = wide ? card.y + 4.0 : card.y + art_height + 4.0;
    const detail_width = card.x + width - x - 12.0;
    GameText(session, 28702n, "Mountains", { x: x, y: y, width: detail_width, height: 28.0 }, 22n, false, true);
    const price = App.ShopDewPrice(9n);
    Amount(
        session,
        28703n,
        { x: x, y: y + (wide ? 28.0 : 32.0), width: detail_width, height: 28.0 },
        true,
        price,
        18n,
        true
    );
    const owned = Wardrobe.MountainsAvailable();
    if (owned) {
        App.ShopMountainsConfirmSet(false);
    }
    const pending = App.ShopWardrobeStatus() === "pending";
    const signin = App.ShopNeedsSignIn(App.ShopWardrobeStatus());
    const label = owned
        ? "Owned"
        : !App.shop_mountains_confirm
          ? "Buy"
          : signin
            ? "Sign in"
            : pending
              ? "Please wait…"
              : "Confirm purchase";
    const button_y = y + (wide ? 58.0 : 68.0);
    const button_width = wide && App.shop_mountains_confirm ? (detail_width - 8.0) / 2.0 : detail_width;
    if (
        <Button
            session={session}
            props={{
                key: 28705n,
                bounds: { x: x, y: button_y, width: button_width, height: 44.0 },
                label: Locale.Text(label),
                disabled: owned || (pending && !signin),
                class_name: 10n
            }}
        />
    ) {
        App.ShopMountainsBuy(signin);
    }
    if (App.shop_mountains_confirm) {
        const cancel: Rectangle = wide
            ? { x: x + (detail_width + 8.0) / 2.0, y: button_y, width: (detail_width - 8.0) / 2.0, height: 44.0 }
            : { x: x, y: y + 118.0, width: detail_width, height: 40.0 };
        if (
            <Button
                session={session}
                props={{
                    key: 28706n,
                    bounds: cancel,
                    label: Locale.Text("Cancel"),
                    disabled: pending && !signin,
                    class_name: 11n
                }}
            />
        ) {
            App.ShopMountainsConfirmSet(false);
        }
        if (App.ShopWardrobeStatus() === "failed" || App.ShopWardrobeStatus() === "insufficient") {
            GameText(
                session,
                28707n,
                "Purchase not confirmed. Check your Dew and retry.",
                { x: x, y: y + (wide ? 104.0 : 164.0), width: detail_width, height: 24.0 },
                12n,
                true,
                true
            );
        }
    }
    App.ShopPollReset();
}

function CoinPacks(session: Session, bounds: Rectangle): void {
    const wide = bounds.width >= 560.0;
    const gap: float32 = 12.0;
    for (let pack: s32 = 1n; pack <= ShopModel.COIN_PACKS; pack += s32(1)) {
        const key = u64(28600n + pack * 20n);
        const card: Rectangle = wide
            ? {
                  x: bounds.x + (float32(pack - 1n) * (bounds.width + gap)) / 3.0,
                  y: bounds.y,
                  width: (bounds.width - gap * 2.0) / 3.0,
                  height: 232.0
              }
            : { x: bounds.x, y: bounds.y + float32(pack - 1n) * (104.0 + gap), width: bounds.width, height: 104.0 };
        <Box session={session} props={{ key: key, bounds: card, fill: Appearance.Surface(), radius: 16.0 }} />;
        // Bigger packs show a bigger pile.
        const icon: float32 = wide ? 64.0 + float32(pack) * 12.0 : 72.0;
        const coins = App.UiInteger(ShopModel.CoinPackCoins(pack));
        let buy = nativeInit<Rectangle>({});
        if (wide) {
            RewardIcon(
                session,
                key + 1n,
                {
                    x: card.x + (card.width - icon) / 2.0,
                    y: card.y + 12.0 + (100.0 - icon) / 2.0,
                    width: icon,
                    height: icon
                },
                2n,
                ""
            );
            Amount(
                session,
                key + 2n,
                { x: card.x + 8.0, y: card.y + 124.0, width: card.width - 16.0, height: 36.0 },
                false,
                coins,
                22n,
                true
            );
            buy = { x: card.x + 12.0, y: card.y + 176.0, width: card.width - 24.0, height: 44.0 };
        } else {
            RewardIcon(session, key + 1n, { x: card.x + 12.0, y: card.y + 16.0, width: icon, height: icon }, 2n, "");
            Amount(
                session,
                key + 2n,
                { x: card.x + 96.0, y: card.y + 34.0, width: card.width - 220.0, height: 36.0 },
                false,
                coins,
                22n,
                false
            );
            buy = { x: card.x + card.width - 112.0, y: card.y + 30.0, width: 100.0, height: 44.0 };
        }
        // The Dew it costs sits on the button.
        if (
            <Button
                session={session}
                props={{
                    key: key + 6n,
                    bounds: buy,
                    label: App.ShopPackPrice(pack),
                    icon_shape: DewIcon.Shape,
                    class_name: 11n
                }}
            />
        ) {
            App.ShopPackChoose(pack);
        }
    }
}

function PackConfirm(session: Session, area: Rectangle): void {
    const pack = App.buy_pack;
    let width = area.width - 32.0;
    if (width > 360.0) {
        width = 360.0;
    }
    const x = area.x + (area.width - width) / 2.0;
    const y = area.y + 112.0;
    const coins = ShopModel.CoinPackCoins(pack);
    if (App.ShopPackCompleted(coins)) {
        App.ShopPackCancel();
        return;
    }
    RewardIcon(session, 28660n, { x: x + width / 2.0 - 32.0, y: y, width: 64.0, height: 64.0 }, 2n, "");
    Amount(session, 28661n, { x: x, y: y + 72.0, width: width, height: 32.0 }, false, App.UiInteger(coins), 22n, true);
    Amount(
        session,
        28663n,
        { x: x, y: y + 108.0, width: width, height: 28.0 },
        true,
        App.ShopPackPrice(pack),
        18n,
        true
    );
    const state = App.ShopPackState();
    const signin = App.ShopNeedsSignIn(state);
    const waiting = App.ShopPackFrom() >= 0n;
    if (
        <Button
            session={session}
            props={{
                key: 28665n,
                bounds: { x: x, y: y + 150.0, width: width, height: 48.0 },
                label: Locale.Text(signin ? "Sign in" : waiting ? "Please wait…" : "Confirm purchase"),
                disabled: !signin && waiting,
                class_name: 10n
            }}
        />
    ) {
        App.ShopPackBuy(signin);
    }
    if (
        <Button
            session={session}
            props={{
                key: 28666n,
                bounds: { x: x, y: y + 210.0, width: width, height: 44.0 },
                label: Locale.Text("Cancel"),
                class_name: 11n
            }}
        />
    ) {
        App.ShopPackCancel();
    }
    if (!waiting && state === "insufficient") {
        GameText(
            session,
            28667n,
            "Not enough Dew.",
            { x: x, y: y + 264.0, width: width, height: 24.0 },
            13n,
            true,
            true
        );
        if (
            <Button
                session={session}
                props={{
                    key: 28668n,
                    bounds: { x: x, y: y + 294.0, width: width, height: 44.0 },
                    label: Locale.Text("Top up Dew"),
                    icon_shape: DewIcon.Shape,
                    class_name: 11n
                }}
            />
        ) {
            App.ShopPackTopUp();
        }
    } else if (!waiting && state === "failed") {
        GameText(
            session,
            28667n,
            "Purchase not confirmed. Check your Dew and retry.",
            { x: x, y: y + 264.0, width: width, height: 24.0 },
            12n,
            true,
            true
        );
    }
    App.ShopPollReset();
}

function PortalOffer(session: Session, key: u64, bounds: Rectangle, index: s32, mountains: boolean): void {
    const width: float32 = bounds.width > 760.0 ? 760.0 : bounds.width;
    const wide = width >= 560.0;
    let art_height = wide ? bounds.height : bounds.height - 184.0;
    if (art_height > 240.0) {
        art_height = 240.0;
    }
    if (art_height < 64.0) {
        art_height = 64.0;
    }
    const card: Rectangle = {
        x: bounds.x + (bounds.width - width) / 2.0,
        y: bounds.y,
        width: width,
        height: wide ? art_height : art_height + 184.0
    };
    <Box session={session} props={{ key: key, bounds: card, fill: Appearance.Surface(), radius: 16.0 }} />;
    const cover: Rectangle = {
        x: card.x + 8.0,
        y: card.y + 8.0,
        width: wide ? width * 0.48 - 16.0 : width - 16.0,
        height: art_height - 16.0
    };
    let title = Locale.Text("Mountains");
    if (mountains) {
        <Image
            session={session}
            props={{
                key: key + 1n,
                asset_path: App.ART_STAGE_COVERS,
                bounds: cover,
                source: { x: 0.0, y: 4.0 * App.COVER_HEIGHT, width: 960.0, height: App.COVER_HEIGHT },
                fit: NativeImage.ImageFit.ImageFitCover,
                smooth: true,
                radius: 12.0,
                alt_text: title
            }}
        />;
    } else {
        RewardIcon(session, key + 1n, cover, 2n, "Coins");
        title = App.CoinText(App.PortalOfferAt(index).coins);
    }
    const x = wide ? card.x + width * 0.48 : card.x + 12.0;
    const y = wide ? card.y + 8.0 : card.y + art_height + 4.0;
    const detail_width = card.x + width - x - 12.0;
    GameText(session, key + 2n, title, { x: x, y: y, width: detail_width, height: 28.0 }, 22n, false, true);
    PlainText(session, key + 3n, App.PortalPrice(index), { x: x, y: y + 36.0, width: detail_width, height: 28.0 }, 18n);
    const owned = mountains && Wardrobe.MountainsAvailable();
    if (
        <Button
            session={session}
            props={{
                key: key + 4n,
                bounds: { x: x, y: y + 76.0, width: detail_width, height: 44.0 },
                label: Locale.Text(owned ? "Owned" : "Buy"),
                disabled: owned || !App.PortalBuyable(index),
                class_name: 10n
            }}
        />
    ) {
        App.PortalConfirmOffer(index);
    }
    if (
        owned && (
            <Button
                session={session}
                props={{
                    key: key + 5n,
                    bounds: { x: x, y: y + 128.0, width: detail_width, height: 40.0 },
                    label: Locale.Text("Play"),
                    class_name: 11n
                }}
            />
        )
    ) {
        App.PlayMountains();
    }
}

function PortalConfirmPurchase(session: Session, area: Rectangle): void {
    const index = App.portal_confirm;
    const coin = App.buy_skin >= 9n;
    const product = App.PortalOfferAt(index);
    if (!coin && !product.valid) {
        App.PortalClearOffer();
        return;
    }
    const mountains = product.kind === PortalStore.MOUNTAINS_CHAPTER;
    const skin = product.kind === PortalStore.DURABLE_SKIN;
    const id = coin ? App.buy_skin : product.skin;
    const name = coin || skin ? App.SkinName(id) : mountains ? "Mountains" : "Coins";
    const owned = coin ? Rewards.Owns(id) : product.owned;
    const width: float32 = area.width - 32.0 > 420.0 ? 420.0 : area.width - 32.0;
    const x = area.x + (area.width - width) / 2.0;
    const y = area.y + 164.0;
    if (coin || skin) {
        App.CharacterPreview(session, 45010n, { x: x + width / 2.0 - 48.0, y: y, width: 96.0, height: 50.0 }, id);
    } else {
        RewardIcon(
            session,
            45010n,
            { x: x + width / 2.0 - 28.0, y: y, width: 56.0, height: 50.0 },
            mountains ? 4n : 2n,
            ""
        );
    }
    GameText(session, 45011n, name, { x: x, y: y + 54.0, width: width, height: 26.0 }, 22n, false, true);
    const price: Rectangle = { x: x, y: y + 86.0, width: width, height: 28.0 };
    if (coin) {
        Amount(session, 45012n, price, false, App.UiInteger(Rewards.CoinPrice(id)), 18n, true);
    } else {
        PlainText(session, 45012n, App.PortalPrice(index), price, 18n);
    }
    const enabled = coin ? !owned && Rewards.Coins() >= Rewards.CoinPrice(id) : App.PortalBuyable(index);
    const label = owned ? "Owned" : App.PortalShopPending() ? "Please wait…" : "Confirm purchase";
    if (
        <Button
            session={session}
            props={{
                key: 45014n,
                bounds: { x: x, y: y + 124.0, width: width, height: 44.0 },
                label: Locale.Text(label),
                disabled: !enabled,
                class_name: 10n
            }}
        />
    ) {
        App.PortalPurchase(index, coin);
    }
    if (
        <Button
            session={session}
            props={{
                key: 45015n,
                bounds: { x: x, y: y + 180.0, width: width, height: 40.0 },
                label: Locale.Text("Back"),
                class_name: 11n
            }}
        />
    ) {
        App.PortalCancelPurchase();
    }
}

function PortalShopScreen(session: Session, area: Rectangle): void {
    PageHeading(session, area, "Shop");
    if (App.game.mode !== Game.MODE_SHOP) {
        App.PortalClearOffer();
        return;
    }
    if (
        <Button
            session={session}
            props={{
                key: 45001n,
                bounds: { x: area.x + area.width - 144.0, y: area.y + 12.0, width: 132.0, height: 44.0 },
                label: Locale.Text("Restore purchases"),
                disabled: App.PortalShopBusy(),
                class_name: 11n
            }}
        />
    ) {
        App.PortalRestoreShop();
    }
    Amount(
        session,
        45002n,
        { x: area.x + 20.0, y: area.y + 72.0, width: 150.0, height: 32.0 },
        false,
        App.ShopWalletCoins(),
        18n,
        false
    );
    if (
        <Button
            session={session}
            props={{
                key: 45004n,
                bounds: { x: area.x + area.width - 120.0, y: area.y + 68.0, width: 108.0, height: 40.0 },
                label: Locale.Text(App.PortalShopSignIn() ? "Sign in" : "Refresh"),
                disabled: App.PortalShopBusy(),
                class_name: 11n
            }}
        />
    ) {
        App.PortalRefreshShop();
    }
    <Text
        session={session}
        props={{
            key: 45005n,
            bounds: { x: area.x + 16.0, y: area.y + 116.0, width: area.width - 32.0, height: 40.0 },
            text: Locale.Text(App.portal_coin_error ? "Could not save. Please retry." : App.PortalShopMessage()),
            size: 14n,
            align: TextAlign.TextAlignCenter
        }}
    />;
    // Only explicit confirmation initiates an SDK purchase.
    if (App.portal_confirm >= 0n || App.buy_skin >= 9n) {
        PortalConfirmPurchase(session, area);
        return;
    }
    const tab_width = (area.width - 48.0) / 3.0;
    const width: float32 = tab_width > 160.0 ? 160.0 : tab_width;
    const left = area.x + (area.width - width * 3.0 - 16.0) / 2.0;
    for (let tab = s32(0); tab < s32(3); tab += s32(1)) {
        if (
            <Button
                session={session}
                props={{
                    key: u64(45020n + tab),
                    bounds: {
                        x: left + float32(tab) * (width + 8.0),
                        y: area.y + 160.0,
                        width: width,
                        height: 40.0
                    },
                    label: Locale.Text(App.ShopTabLabel(tab)),
                    selected: App.shop_tab === tab,
                    pill: true,
                    class_name: 11n
                }}
            />
        ) {
            App.PortalPickShopTab(tab);
        }
    }
    const bounds: Rectangle = {
        x: area.x + 16.0,
        y: area.y + 212.0,
        width: area.width - 32.0,
        height: area.height - 224.0
    };
    if (App.shop_tab === App.SHOP_STAGES) {
        PortalOffer(session, 45100n, bounds, App.PortalProduct(PortalStore.MOUNTAINS_CHAPTER), true);
    } else if (App.shop_tab === App.SHOP_COINS) {
        if (App.PortalCoinPackCount() === 0n) {
            GameText(session, 45110n, "Purchases unavailable here.", bounds, 18n, true, true);
        } else {
            PortalShopCoins(session, bounds);
        }
    } else {
        PortalShopSkins(session, bounds);
    }
}

function AccountProfile(session: Session, bounds: Rectangle, key: s32, dark: boolean): void {
    const problem = Account.ProfileFrame(session, bounds, key, dark);
    if (problem === "") {
        return;
    }
    <Text
        session={session}
        props={{
            key: 29010n,
            text: Locale.Text(problem),
            size: 18n,
            wrap: NativeText.Wrap.TextWrapAuto,
            align: TextAlign.TextAlignCenter,
            bounds: { x: bounds.x + 24.0, y: bounds.y + 48.0, width: bounds.width - 48.0, height: 120.0 }
        }}
    />;
}

function SkinPrice(session: Session, key: u64, bounds: Rectangle, id: s32, size: s32): void {
    const price = Rewards.CoinPrice(id);
    if (price > s32(0)) {
        Amount(session, key, bounds, false, App.UiInteger(price), size, true);
    } else {
        const dew = App.ShopDewPrice(id);
        if (dew !== "") {
            Amount(session, key, bounds, true, dew, size, true);
        }
    }
}
