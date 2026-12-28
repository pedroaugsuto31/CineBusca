import { SeasonPage, seasonMetadata } from "@/components/season-page";

type Params = Promise<{ id: string; season: string }>;

export function generateMetadata({ params }: { params: Params }) {
  return seasonMetadata(params);
}

export default function SeriesSeasonPage({ params }: { params: Params }) {
  return <SeasonPage params={params} />;
}
