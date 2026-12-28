import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog-page";

export const metadata: Metadata = { title: "Filmes" };

export default function MoviesPage({ searchParams }: PageProps<"/filmes">) {
  return <CatalogPage type="movie" searchParams={searchParams} />;
}
