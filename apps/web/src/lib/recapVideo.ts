import {
  canRenderMediaOnWeb,
  renderMediaOnWeb,
  type WebRendererContainer,
  type WebRendererVideoCodec,
} from "@remotion/web-renderer";
import { PLAYER_RECAP_ARCADE, TOURNAMENT_ORGANIZER_RECAP_ARCADE } from "@video/constants";
import { PlayerRecapArcadeComponent } from "@video/compositions/PlayerRecapArcade";
import { timeline } from "@video/compositions/PlayerRecapArcade/timing";
import { TournamentOrganizerRecapArcadeComponent } from "@video/compositions/TournamentOrganizerRecapArcade";
import type { RecapData } from "../pages/Recap";
import { fileSafe, recapGameSuffix } from "./recapImage";

export class VideoUnsupportedError extends Error {
  constructor() {
    super("This browser cannot encode video");
    this.name = "VideoUnsupportedError";
  }
}

const FORMATS: { container: WebRendererContainer; videoCodec: WebRendererVideoCodec }[] = [
  { container: "mp4", videoCodec: "h264" },
  { container: "webm", videoCodec: "vp8" },
];

async function pickVideoFormat(width: number, height: number) {
  for (const format of FORMATS) {
    const check = await canRenderMediaOnWeb({ ...format, width, height, muted: true, videoBitrate: "high" });
    if (check.canRender) return format;
  }
  return null;
}

/**
 * Renders a recap's video in the browser, frame by frame, and returns the file. Browser only and heavy:
 * the recap page imports this module on the first click. MP4 (H.264) where the browser can encode it,
 * WebM otherwise. The recap is silent, so there is no audio track.
 */
export async function renderRecapVideo(
  input: RecapData,
  { onProgress, signal }: { onProgress: (progress: number) => void; signal?: AbortSignal },
) {
  const config = input.kind === "player" ? PLAYER_RECAP_ARCADE : TOURNAMENT_ORGANIZER_RECAP_ARCADE;
  const { width, height } = config;
  const format = await pickVideoFormat(width, height);
  if (!format) throw new VideoUnsupportedError();
  const { container, videoCodec } = format;
  const options = {
    container,
    videoCodec,
    videoBitrate: "high",
    muted: true,
    licenseKey: "free-license",
    signal: signal ?? null,
    onProgress: ({ progress }: { progress: number }) => onProgress(progress),
  } as const;
  const composition = {
    id: config.id,
    durationInFrames: input.kind === "player" ? timeline(input.recap).duration : config.durationInFrames,
    fps: config.fps,
    width,
    height,
  };
  const result =
    input.kind === "player"
      ? await renderMediaOnWeb({
          ...options,
          composition: { ...composition, component: PlayerRecapArcadeComponent, defaultProps: input.recap },
          inputProps: input.recap,
        })
      : await renderMediaOnWeb({
          ...options,
          composition: { ...composition, component: TournamentOrganizerRecapArcadeComponent, defaultProps: input.recap },
          inputProps: input.recap,
        });
  return { blob: await result.getBlob(), extension: container };
}

/** `startrecap-2026-licane.mp4`, `startrecap-2026-zain-melee.mp4`, `startrecap-2026-licane-organizer.webm`. */
export const recapVideoName = (input: RecapData, extension: string, year: number) => {
  const tag = fileSafe(input.recap.gamerTag);
  const kind = input.kind === "organizer" ? "-organizer" : recapGameSuffix(input);
  return `startrecap-${year}-${tag || "player"}${kind}.${extension}`;
};
