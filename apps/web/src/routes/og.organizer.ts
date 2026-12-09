import { fetchTournamentOrganizerSummary, toDiscriminator } from "../api";
import { RECAP_YEAR } from "../config";
import { formatNumber } from "../lib/stats";
import { cardResponse, inlineImage } from "../og/card.server";
import type { Route } from "./+types/og.organizer";

/** Previews fetch the image after the page, so it can wait a little longer for a fresh recap. */
const SUMMARY_TIMEOUT_MS = 6000;

export async function loader({ params }: Route.LoaderArgs) {
  const result = await fetchTournamentOrganizerSummary(toDiscriminator(params.discriminator), SUMMARY_TIMEOUT_MS);
  const kicker = `Organiser recap ${RECAP_YEAR}`;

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
        accent: `${RECAP_YEAR} of brackets`,
        subtitle: "Every tournament run on start.gg this year, cut into one video.",
      },
      "pending",
    );
  }

  const summary = result.data;
  return cardResponse(
    {
      layout: "profile",
      kicker: `Season ${RECAP_YEAR}`,
      name: summary.gamerTag,
      slot: "TO",
      caption: "Tournament organizer",
      avatarUrl: await inlineImage(summary.avatarUrl),
      stats: [
        { label: "Tournaments run", value: formatNumber(summary.totalTournaments) },
        { label: "Events", value: formatNumber(summary.totalEvents) },
        { label: "Games run", value: formatNumber(summary.gamesRun) },
      ],
    },
    "final",
  );
}
