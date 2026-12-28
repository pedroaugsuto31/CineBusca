import { CollectionPage, collectionMetadata } from "@/components/collection-page";

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return collectionMetadata(params);
}

export default function MovieCollectionPage({ params }: { params: Promise<{ id: string }> }) {
  return <CollectionPage params={params} />;
}
