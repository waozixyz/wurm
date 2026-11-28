// The title screen as authored Kryon TSX over the native App facts.
import * as NativeImage from "kryon/image";
import * as NativeText from "kryon/text";
import * as NativeTextField from "kryon/text_field";
import { ButtonEmphasis, ButtonTone, ControlSize } from "kryon/control_props";
import * as NativeInput from "kryon/input_protocol";
import { Rectangle } from "kryon/geometry";
import { Session } from "kryon/session";
import { TextAlign } from "kryon/text_align";
import { Box } from "kryon/tsx/box";
import { Button } from "kryon/tsx/button";
import { Image } from "kryon/tsx/image";
import { Text } from "kryon/tsx/text";
import { ControlledTextField } from "kryon/tsx/text_field";
import * as App from "app";
import * as Appearance from "appearance";
import * as Locale from "localization";
import * as Progress from "progress";
import * as Rewards from "rewards";
import * as Account from "account";

// A controlled text field drawn from explicit props. Native callers use
// this public wrapper instead of the widget's package-private Draw.
export function ControlledField(session: Session, props: NativeTextField.Props): NativeTextField.Result {
    return ControlledTextField({ session: session, props: props });
}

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
    if (App.TitleShowsAccounts()) {
        App.TitleDewFrame();
        if (TitleIcon(session, u64(28002), { x: right - icon * 3.0 - 16.0, y: top, width: icon, height: icon }, s32(2), "Profile")) {
            App.TitleOpenProfile();
        }
        if (TitleIcon(session, u64(28004), { x: right - icon * 2.0 - 8.0, y: top, width: icon, height: icon }, s32(1), "Leaderboard")) {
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

// Settings: a real TSX screen over native state and actions.
import * as NativeScroll from "kryon/scroll";
import * as NativeSlider from "kryon/slider";
import * as NativeSvgIcon from "kryon/svg_icon";
import * as NativeDirectionPad from "kryon/direction_pad";
import { Scroll } from "kryon/tsx/scroll";
import { Slider } from "kryon/tsx/slider";
import { SvgIcon } from "kryon/tsx/svg_icon";
import { DirectionPad } from "kryon/tsx/direction_pad";
import { End, TreePushScope } from "kryon/tree";
import { DismissibleOverlay } from "kryon/tsx/overlay";
import * as NativeCarousel from "kryon/carousel";
import { Carousel } from "kryon/tsx/carousel";
import * as FingerSwipe from "mingcute/mingcute_filled_finger_swipe";

function SettingsGameText(session: Session, key: u64, text: string, bounds: Rectangle, size: s32,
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
    SettingsGameText(session, u64(26102), "Stages", { x: area.x + 112.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 }, s32(24));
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
                SettingsGameText(session, key + 4n, App.StageNumberText(stage),
                    { x: bounds.x + 16.0, y: picture.y + picture.height + 8.0, width: 90.0, height: 20.0 }, s32(13), true);
                SettingsGameText(session, key + 5n, App.StageListStageName(stage),
                    { x: bounds.x + 16.0, y: picture.y + picture.height + 26.0, width: card_width - 132.0, height: 28.0 }, s32(21));
                if (!open) {
                    <SvgIcon session={session} props={{ bounds: { x: picture.x + (picture.width - 40.0) / 2.0,
                        y: picture.y + (picture.height - 40.0) / 2.0 - 12.0, width: 40.0, height: 40.0 },
                        shape: App.StageListLockShape(), color: { r: 255n, g: 255n, b: 255n, a: 235n }}}/>;
                } else if (stage === s32(4) && !App.StageListUnlockAll() && !App.StageListMountainsOwned()) {
                    const price: Rectangle = { x: picture.x + picture.width - 112.0, y: picture.y + 10.0, width: 100.0, height: 34.0 };
                    <Box session={session} props={{ key: key + 6n, bounds: price, fill: Appearance.Surface(), radius: 17.0 }}/>;
                    if (App.StageListCrazyGamesShop()) {
                        SettingsGameText(session, key + 7n, "Shop", price, s32(16), false, true);
                    } else {
                        App.Amount(session, key + 7n, { x: price.x + 6.0, y: price.y + 3.0, width: price.width - 12.0, height: 28.0 }, true, "20", s32(16), true);
                    }
                }
                const total = App.StageListStageLevels(stage);
                const done = App.StageListStageCompleted(stage);
                SettingsGameText(session, key + 10n, !open ? "Locked" : done === total ? "Completed" : "Finished levels",
                    { x: bounds.x + card_width - 116.0, y: picture.y + picture.height + 8.0, width: 100.0, height: 20.0 }, s32(13), true);
                SettingsGameText(session, key + 11n, App.StageCountText(done, total),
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
    SettingsGameText(session, u64(26002), "Choose level", { x: area.x + 112.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 }, s32(24));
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
    SettingsGameText(session, u64(26005), App.StageListStageName(chapter),
        { x: area.x + 68.0, y: area.y + 72.0, width: area.width - 136.0, height: 26.0 }, s32(20), false, true);
    if (chapter !== s32(4) && !App.StageListUnlockAll()) {
        SettingsGameText(session, u64(26006), "Finish levels to unlock more",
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
            SettingsGameText(session, u64(26011), "20 Dew", { x: grid.x + 12.0, y: grid.y + 12.0, width: grid.width - 24.0, height: 32.0 }, s32(24), false, true);
            if (App.LevelsMountainsFailed()) {
                SettingsGameText(session, u64(26012), "Purchase not confirmed. Check your Dew and retry.",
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
                    App.LevelsPreview(session, u64(56000000) + u64(level) * u64(2048),
                        { x: bounds.x + 8.0, y: bounds.y + 8.0, width: width - 16.0, height: height - 44.0 },
                        level, App.LevelsPortrait());
                    SettingsGameText(session, key + 3n, label, { x: bounds.x + 8.0, y: bounds.y + height - 30.0, width: width - 16.0, height: 22.0 }, s32(15), false, true);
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
    SettingsGameText(session, u64(28101), title, { x: area.x + 108.0, y: area.y + 20.0, width: area.width - 124.0, height: 32.0 }, s32(24));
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
    SettingsGameText(session, u64(28220), "Controls", { x: x, y: y + 150.0, width: width, height: 28.0 }, s32(20));
    const half: float32 = (width - 8.0) / 2.0;
    let lower: float32 = 0.0;
    if (keyboard_only) {
        lower = 26.0;
        SettingsGameText(session, u64(28223), "Arrow keys and W A S D always steer.", { x: x, y: y + 368.0, width: width, height: 20.0 }, s32(13), true);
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
    SettingsGameText(session, u64(28230), "Sound", { x: x, y: y + 402.0, width: width - 104.0, height: 32.0 }, s32(20));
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
    SettingsGameText(session, u64(28240), "Version", { x: x, y: y + 470.0, width: width - 104.0, height: 24.0 }, s32(14), true);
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
    App.PageHeading(session, area, "Shop");
    if (App.ShopBuyPackGet() > s32(0)) { App.DrawPackConfirm(session, area); return; }
    const buy_skin = App.ShopBuySkinGet();
    if (buy_skin > s32(0)) {
        const id = buy_skin;
        let width = area.width - 32.0;
        if (width > 360.0) { width = 360.0; }
        const x = area.x + (area.width - width) / 2.0;
        const y = area.y + 112.0;
        App.Character(session, u64(28320), { x: x + width / 2.0 - 26.0, y: y, width: 52.0, height: 52.0 }, id, true);
        App.GameText(session, u64(28311), App.SkinName(id), { x: x, y: y + 68.0, width: width, height: 28.0 }, s32(22), false, true);
        App.SkinPrice(session, u64(28316), { x: x, y: y + 104.0, width: width, height: 28.0 }, id, s32(18));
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
            App.GameText(session, u64(28315), "Purchase not confirmed. Check your Dew and retry.", { x: x, y: y + 264.0, width: width, height: 24.0 }, s32(12), true, true);
        }
        App.ShopPollReset();
        return;
    }
    // The wallet: coins, and Dew for a signed-in account.
    const coins = App.ShopWalletCoins();
    const badge: Rectangle = { x: area.x + 16.0, y: area.y + 78.0, width: App.AmountWidth(coins, s32(18)) + 24.0, height: 40.0 };
    <Box session={session} props={{ key: u64(28330), bounds: badge, fill: Appearance.Surface(), radius: 20.0 }}/>;
    App.Amount(session, u64(28331), { x: badge.x + 10.0, y: badge.y + 4.0, width: badge.width - 12.0, height: 32.0 }, false, coins, s32(18), false);
    if (App.ShopShowsDewWallet()) {
        const dew = App.DewText();
        const wallet: Rectangle = { x: badge.x + badge.width + 10.0, y: badge.y, width: App.AmountWidth(dew, s32(18)) + 24.0, height: 40.0 };
        <Box session={session} props={{ key: u64(28333), bounds: wallet, fill: Appearance.Surface(), radius: 20.0 }}/>;
        App.Amount(session, u64(28334), { x: wallet.x + 10.0, y: wallet.y + 4.0, width: wallet.width - 12.0, height: 32.0 }, true, dew, s32(18), false);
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
    if (tab_now === s32(1)) { App.DrawMountainsShopOffer(session, content); return; }
    if (tab_now === s32(2)) { App.DrawCoinPacks(session, content); return; }
    if (tab_now === s32(3)) { Account.DrawProfile(session, content, s32(0), Appearance.mode !== s32(2)); return; }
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
                App.GameText(session, key + u64(8), App.SkinName(id), { x: x + 4.0, y: y + 68.0, width: card_width - 8.0, height: 24.0 }, s32(17), false, true);
                if (!App.ShopSkinAvailable(id)) {
                    if (App.ShopSkinBuyable(id)) {
                        App.SkinPrice(session, key + u64(12), { x: x + 4.0, y: y + 96.0, width: card_width - 8.0, height: 28.0 }, id, s32(16));
                    } else {
                        App.GameText(session, key + u64(9), App.ShopSkinDetail(id), { x: x + 4.0, y: y + 99.0, width: card_width - 8.0, height: 22.0 }, s32(12), true, true);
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
    App.ShadowForChapter(session, u64(63), card, 28.0, chapter);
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
    App.GameText(session, u64(54), title, { x: card.x + 12.0, y: card.y + title_y, width: card.width - 24.0, height: 36.0 }, s32(28), false, true);
    App.GameText(session, u64(55), message, { x: card.x + 16.0, y: card.y + title_y + 42.0, width: card.width - 32.0, height: 24.0 }, s32(15), true, true);
    if (score >= s32(0)) {
        const score_y = card.y + title_y + 80.0;
        App.GameText(session, u64(56), "SCORE", { x: card.x + 22.0, y: score_y + 4.0, width: card.width / 2.0 - 22.0, height: 22.0 }, s32(12), true);
        App.GameText(session, u64(60), App.OverlayScoreText(), { x: card.x + card.width / 2.0, y: score_y, width: card.width / 2.0 - 22.0, height: 32.0 }, s32(24));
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
    App.ShadowForChapter(session, u64(24208), card, 24.0, chapter);
    <Box session={session} props={{ key: u64(24201), bounds: card, fill: Appearance.Surface(), border: App.LookAccent(chapter), radius: 24.0 }}/>;
    <Box session={session} props={{ key: u64(24207), bounds: { x: card.x + 20.0, y: card.y, width: card.width - 40.0, height: 6.0 }, fill: App.LookDetail(chapter), radius: 3.0 }}/>;
    App.CentreText(session, u64(24202), "Level", { x: card.x + 12.0, y: card.y + 12.0, width: width - 24.0, height: 22.0 }, s32(16));
    App.CentreText(session, u64(24203), App.ReadyLevelNumber(), { x: card.x + 12.0, y: card.y + 36.0, width: width - 24.0, height: 32.0 }, s32(28));
    const challenge = App.ReadyChallenge();
    if (challenge !== s32(0)) {
        if (!compact) { App.CentreText(session, u64(24205), "Stage challenge", { x: card.x + 12.0, y: card.y + 76.0, width: width - 24.0, height: 22.0 }, s32(13)); }
        const challenge_y: float32 = compact ? 76.0 : 100.0;
        App.CentreText(session, u64(24206), App.ChallengeText(challenge), { x: card.x + 18.0, y: card.y + challenge_y, width: width - 36.0, height: 38.0 }, s32(14));
    }
    if (!compact && App.ChallengeNotice() !== s32(0)) {
        App.CentreText(session, u64(24209), App.ChallengeNotice() === s32(1) ? "Challenge complete" : "Challenge missed", { x: card.x + 18.0, y: card.y + 140.0, width: width - 36.0, height: 24.0 }, s32(14));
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

// The Kryon application entry keeps the frame signature the desktop, modal
// test and capture hosts call; the native frame logic stays in src/app.zi.
export function Frame(session: Session, viewport: Rectangle): s32 {
    return App.Frame(session, viewport);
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
                App.PlainText(session, key + 2n, App.MineCollectionTitle(index),
                    { x: bounds.x + 16.0, y: bounds.y + 15.0, width: bounds.width - 120.0, height: 26.0 }, s32(18));
                App.GameText(session, key + 3n, App.MineCollectionVisibility(index),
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
                App.GameText(session, u64(40412), "No levels yet. Start one with New level.",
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
                App.PlainText(session, key + 3n, App.MineLevelName(index),
                    { x: bounds.x + 96.0, y: bounds.y + 12.0, width: bounds.width - 316.0, height: 24.0 }, s32(17));
                App.GameText(session, key + 4n, App.StageListStageName(stage),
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
                App.PlainText(session, key + 1n, App.CommunityResultTitle(index),
                    { x: bounds.x + 16.0, y: bounds.y + 10.0, width: bounds.width - 190.0, height: 24.0 }, s32(17));
                App.PlainText(session, key + 2n, App.CommunityResultSummary(index),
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
                App.GameText(session, key + 3n, App.StageListStageName(stage),
                    { x: bounds.x + 14.0, y: bounds.y + picture_height + 16.0, width: card_width - 110.0, height: 26.0 }, s32(20));
                App.GameText(session, key + 4n, App.EditorStageRatio(stage),
                    { x: bounds.x + card_width - 96.0, y: bounds.y + picture_height + 18.0, width: 82.0, height: 22.0 }, s32(15), true);
            }
            if (hint) {
                App.GameText(session, u64(40160), "Finish levels to unlock more",
                    { x: grid.x, y: view.content.y + float32(rows) * (card_height + 12.0) + 6.0, width: grid.width, height: 24.0 }, s32(15), false, true);
            }
        }
    });
    App.EditorStageScrollSet(scrolled.scroll_offset);
}

// The editor brush palette is custom tile drawing; the typed Scroll carries
// it and the native side keeps the brush catalogue and its hit testing.
export function EditorPalette(session: Session, inner: Rectangle, press: boolean,
        pointer_x: float32, pointer_y: float32): void {
    const scrolled = Scroll({
        session: session,
        props: {
            key: u64(8214),
            bounds: inner,
            content_height: s32(270),
            scroll_offset: App.EditorPaletteScrollGet()
        },
        children: (view: NativeScroll.ScrollResult): void => {
            App.EditorPaletteContent(session, view.content, press, pointer_x, pointer_y);
        }
    });
    App.EditorPaletteScrollSet(scrolled.scroll_offset);
}

// Portal coin packs: one native store card per pack inside the typed Scroll.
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
                App.PortalCoinOfferRow(session, u64(45200) + u64(index) * u64(10),
                    { x: bounds.x, y: view.content.y + float32(slot) * 236.0, width: bounds.width, height: 224.0 }, index);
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
                App.GameText(session, key + 8n, App.SkinName(id),
                    { x: x + 4.0, y: y + 68.0, width: width - 8.0, height: 24.0 }, s32(17), false, true);
                if (App.PortalSkinCoin(id)) {
                    App.Amount(session, key + 9n, { x: x + 4.0, y: y + 96.0, width: width - 8.0, height: 28.0 },
                        false, App.PortalSkinCoinPrice(id), s32(16), true);
                } else {
                    App.PlainText(session, key + 9n,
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
