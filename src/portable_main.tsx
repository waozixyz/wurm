import * as App from "kryon/app";
import { Session } from "kryon/session";
import * as Wurm from "app_ui";

export function Frame(frame: App.Frame): void {
    const session: Session = { slot: frame.slot, epoch: frame.epoch };
    Wurm.Frame(session, frame.viewport);
}

export function main(): s32 {
    return App.Run({ title: "Apfelwurm", width: s32(1280), height: s32(760) }, Frame);
}
