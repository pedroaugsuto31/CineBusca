import { SeasonCastPage, seasonCastMetadata } from "@/components/credits-page";
import type { RawSearchParams } from "@/lib/search-params";

type Params = Promise<{ id: string; season: string }>;

export function generateMetadata({ params }: { params: Params }) {
  return seasonCastMetadata(params);
}

export default function SeriesSeasonCastPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  return <SeasonCastPage params={params} searchParams={searchParams} />;
}
