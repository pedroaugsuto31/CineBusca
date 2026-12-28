import type { PersonSummary } from "@/lib/tmdb-types";
import { GRID_CLASS } from "./media-grid";
import { PersonCard } from "./person-card";

export function PersonGrid({ people }: { people: PersonSummary[] }) {
  return (
    <ul className={`${GRID_CLASS} animate-fade-up`}>
      {people.map((person, index) => (
        <li key={person.id}>
          <PersonCard person={person} eager={index < 5} />
        </li>
      ))}
    </ul>
  );
}
