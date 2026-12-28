import { DetailsPage, detailsMetadata } from "@/components/details-page";

export function generateMetadata({ params }: PageProps<"/series/[id]">) {
  return detailsMetadata("tv", params);
}

export default function SeriesDetailsPage({ params }: PageProps<"/series/[id]">) {
  return <DetailsPage type="tv" params={params} />;
}
