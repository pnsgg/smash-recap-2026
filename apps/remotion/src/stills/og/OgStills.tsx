import { useEffect, useState } from "react";
import { continueRender, delayRender, Folder, staticFile, Still } from "remotion";
import { findGame, type PlayerRecapProps, type TournamentOrganizerRecapProps } from "@shared";
import { loadFonts } from "../../lib/fonts";
import { OG_SIZE, OgCard, SCREEN, siteCard, type CardContent } from "./design";
import { arslanAshTekken8Recap, everbloomOrganizerRecap, misterCrimsonSf6Recap } from "./fixtures";
import { OgSiteVideo } from "./OgSiteVideo";
import { FrozenVideo, ScaledVideo, SCREENS, VIDEO } from "./screens";

loadFonts();

const YEAR = 2026;

const useLoaded = (urls: (string | null | undefined)[]) => {
  const [handle] = useState(() => delayRender("Loading the preview's pictures"));
  useEffect(() => {
    Promise.all(
      urls.filter(Boolean).map(
        (url) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => resolve();
            img.src = url!;
          }),
      ),
    ).then(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

const Card: React.FC<{ card: CardContent }> = ({ card }) => {
  useLoaded(card.layout === "profile" ? [card.avatarUrl, card.renderUrl] : []);
  return (
    <OgCard
      {...card}
      logo={staticFile("favicon.svg")}
      screens={SCREENS.map((screen) => (
        <ScaledVideo key={screen.id} screen={screen} size={SCREEN} />
      ))}
    />
  );
};

const playerCard = (recap: PlayerRecapProps, videogameId: string): CardContent => {
  const main = recap.mostPlayedCharacters[0];
  const game = findGame(videogameId);
  const ranking = recap.rankings[0] ?? null;
  return {
    layout: "profile",
    kicker: `Season ${YEAR} · ${game?.short ?? ""}`,
    prefix: recap.prefix,
    name: recap.gamerTag,
    slot: "1P",
    caption: main?.characterName ?? null,
    avatarUrl: recap.avatarUrl,
    renderUrl: main?.renderUrl ?? null,
    stats: [
      { label: "Tournaments", value: recap.totalTournaments.toLocaleString("en-US") },
      { label: "Sets won-lost", value: `${recap.setRecord.won}-${recap.setRecord.lost}` },
      ...(ranking ? [{ label: "Rank", value: String(ranking.rank) }] : []),
    ],
  };
};

const organizerCard = (recap: TournamentOrganizerRecapProps): CardContent => ({
  layout: "profile",
  kicker: `Season ${YEAR}`,
  name: recap.gamerTag,
  slot: "TO",
  caption: "Tournament organizer",
  avatarUrl: recap.avatarUrl,
  stats: [
    { label: "Tournaments run", value: recap.totalTournaments.toLocaleString("en-US") },
    { label: "Events", value: recap.gamesOrganized.reduce((sum, game) => sum + game.count, 0).toLocaleString("en-US") },
    { label: "Games run", value: String(recap.gamesOrganized.length) },
  ],
});

const CARDS: { id: string; card: CardContent }[] = [
  { id: "OgSite", card: siteCard(YEAR) },
  { id: "OgPlayerTekken8", card: playerCard(arslanAshTekken8Recap, "49783") },
  { id: "OgPlayerSf6", card: playerCard(misterCrimsonSf6Recap, "43868") },
  { id: "OgOrganizer", card: organizerCard(everbloomOrganizerRecap) },
];

export const OgStills: React.FC = () => (
  <Folder name="link-previews">
    {CARDS.map(({ id, card }) => (
      <Still key={id} id={id} component={Card} defaultProps={{ card }} width={OG_SIZE.width} height={OG_SIZE.height} />
    ))}
    <OgSiteVideo />
    <Folder name="screens">
      {SCREENS.map((screen) => (
        <Still key={screen.id} id={screen.id} component={FrozenVideo} defaultProps={{ screen }} width={VIDEO} height={VIDEO} />
      ))}
    </Folder>
  </Folder>
);
