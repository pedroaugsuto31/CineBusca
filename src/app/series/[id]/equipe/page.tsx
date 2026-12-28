import { MediaCreditsPage, mediaCreditsMetadata } from "@/components/credits-page";
import type { RawSearchParams } from "@/lib/search-params";

type Params = Promise<{ id: string }>;

export function generateMetadata({ params }: { params: Params }) {
  return mediaCreditsMetadata("tv", "crew", params);
}

export default function SeriesCrewPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  return <MediaCreditsPage type="tv" kind="crew" params={params} searchParams={searchParams} />;
}
