import { fetchStats } from "../api";
import { Analytics } from "../pages/Analytics";
import type { Route } from "./+types/backstage";

export const meta: Route.MetaFunction = () => [
  { title: "Backstage · StartRecap" },
  { name: "robots", content: "noindex, nofollow" },
];

export async function loader() {
  return { stats: await fetchStats() };
}

export default function BackstageRoute({ loaderData }: Route.ComponentProps) {
  return <Analytics stats={loaderData.stats} />;
}
