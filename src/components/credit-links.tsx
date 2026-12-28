import Link from "next/link";
import { personHref } from "@/lib/media";
import type { CreditPerson } from "@/lib/tmdb-types";

export function CreditLinks({ people }: { people: CreditPerson[] }) {
  return people.map((person, index) => (
    <span key={person.id ?? person.name}>
      {index > 0 && ", "}
      {person.id ? (
        <Link href={personHref(person.id)} className="transition-colors hover:text-accent">
          {person.name}
        </Link>
      ) : (
        person.name
      )}
    </span>
  ));
}
