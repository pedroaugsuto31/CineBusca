import { MediaCreditsPage, mediaCreditsMetadata } from "@/components/credits-page";
import type { RawSearchParams } from "@/lib/search-params";

type Params = Promise<{ id: string }>;

export function generateMetadata({ params }: { params: Params }) {
  return mediaCreditsMetadata("movie", "crew", params);
}

export default function MovieCrewPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  return <MediaCreditsPage type="movie" kind="crew" params={params} searchParams={searchParams} />;
}
