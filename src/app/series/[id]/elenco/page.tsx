import { MediaCreditsPage, mediaCreditsMetadata } from "@/components/credits-page";
import type { RawSearchParams } from "@/lib/search-params";

type Params = Promise<{ id: string }>;

export function generateMetadata({ params }: { params: Params }) {
  return mediaCreditsMetadata("tv", "cast", params);
}

export default function SeriesCastPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  return <MediaCreditsPage type="tv" kind="cast" params={params} searchParams={searchParams} />;
}
