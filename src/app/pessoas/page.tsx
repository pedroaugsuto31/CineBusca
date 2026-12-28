import type { Metadata } from "next";
import { PeoplePage } from "@/components/people-page";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = { title: "Pessoas" };

export default function PeopleIndexPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return <PeoplePage searchParams={searchParams} />;
}
