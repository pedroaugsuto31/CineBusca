import { DetailsPage, detailsMetadata } from "@/components/details-page";

export function generateMetadata({ params }: PageProps<"/filmes/[id]">) {
  return detailsMetadata("movie", params);
}

export default function MovieDetailsPage({ params }: PageProps<"/filmes/[id]">) {
  return <DetailsPage type="movie" params={params} />;
}
