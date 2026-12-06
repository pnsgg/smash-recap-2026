import { siteCard } from "@video/stills/og/design";
import { RECAP_YEAR } from "../config";
import { cardResponse } from "../og/card.server";

export function loader() {
  return cardResponse(siteCard(RECAP_YEAR), "final");
}
