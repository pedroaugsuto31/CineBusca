import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog-page";

export const metadata: Metadata = { title: "Séries" };

export default function SeriesPage({ searchParams }: PageProps<"/series">) {
  return <CatalogPage type="tv" searchParams={searchParams} />;
}
