import { DEFAULT_GAME } from "@shared";
import { previewCutout } from "@video/lib/characters";
import { fetchPlayerSummary, gameFromUrl, toDiscriminator } from "../api";
import { RECAP_YEAR } from "../config";
import { formatNumber } from "../lib/stats";
import { cardResponse, inlineImage } from "../og/card.server";
import type { Route } from "./+types/og.player";

/** Previews fetch the image after the page, so it can wait a little longer for a fresh recap. */
const SUMMARY_TIMEOUT_MS = 6000;

export async function loader({ params, request }: Route.LoaderArgs) {
  // The page sends a game it doesn't cover to the default one; so does its picture.
  const game = gameFromUrl(new URL(request.url)) ?? DEFAULT_GAME;
  const result = await fetchPlayerSummary(toDiscriminator(params.discriminator), SUMMARY_TIMEOUT_MS, game);
  const kicker = `${game.short} player recap ${RECAP_YEAR}`;

  if (result.status === "not-found") {
    return cardResponse(
      { layout: "poster", kicker, title: "No signal", subtitle: "There is no start.gg account at this address." },
      "not-found",
    );
  }
  if (result.status === "unavailable") {
    return cardResponse(
      {
        layout: "poster",
        kicker,
        title: "Replay a",
        accent: `${RECAP_YEAR} season`,
        subtitle: `Every ${game.short} set fought on start.gg this year, cut into one video.`,
      },
      "pending",
    );
  }

  const summary = result.data;
  const cutout = summary.mainCharacter ? previewCutout(summary.mainCharacter.characterId) : null;
  const [avatarUrl, renderUrl] = await Promise.all([
    inlineImage(summary.avatarUrl),
    (cutout ? inlineImage(new URL(`/${cutout}`, request.url).href) : Promise.resolve(null)).then(
      (picture) => picture ?? inlineImage(summary.mainCharacter?.renderUrl),
    ),
  ]);
  const ranking = summary.ranking;
  return cardResponse(
    {
      layout: "profile",
      kicker: `Season ${RECAP_YEAR} · ${game.short}`,
      prefix: summary.prefix,
      name: summary.gamerTag,
      slot: "1P",
      caption: summary.mainCharacter?.characterName ?? null,
      avatarUrl,
      renderUrl,
      stats: [
        { label: "Tournaments", value: formatNumber(summary.totalTournaments) },
        { label: "Sets won-lost", value: `${summary.setsWon}-${summary.setsLost}` },
        ...(ranking ? [{ label: "Rank", value: String(ranking.rank) }] : []),
      ],
    },
    "final",
  );
}
