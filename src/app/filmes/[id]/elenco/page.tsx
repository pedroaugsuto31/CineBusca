import { MediaCreditsPage, mediaCreditsMetadata } from "@/components/credits-page";
import type { RawSearchParams } from "@/lib/search-params";

type Params = Promise<{ id: string }>;

export function generateMetadata({ params }: { params: Params }) {
  return mediaCreditsMetadata("movie", "cast", params);
}

export default function MovieCastPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  return <MediaCreditsPage type="movie" kind="cast" params={params} searchParams={searchParams} />;
}
