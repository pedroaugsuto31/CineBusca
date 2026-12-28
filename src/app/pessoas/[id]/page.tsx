import { PersonPage, personMetadata } from "@/components/person-page";
import type { RawSearchParams } from "@/lib/search-params";

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return personMetadata(params);
}

export default function PersonDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  return <PersonPage params={params} searchParams={searchParams} />;
}
