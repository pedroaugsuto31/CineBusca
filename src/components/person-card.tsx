import Image from "next/image";
import Link from "next/link";
import { departmentLabel, imageUrl, personHref } from "@/lib/media";
import type { PersonSummary } from "@/lib/tmdb-types";
import { UserIcon } from "./icons";

export function PersonCard({
  person,
  eager = false,
}: {
  person: PersonSummary;
  eager?: boolean;
}) {
  const meta = [
    person.department ? departmentLabel(person.department) : null,
    person.knownFor.length > 0 ? person.knownFor.join(", ") : null,
  ].filter(Boolean);

  return (
    <Link href={personHref(person.id)} className="group block rounded-xl">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/50 group-hover:ring-accent/50">
        {person.profilePath ? (
          <Image
            src={imageUrl(person.profilePath, "w500")}
            alt=""
            fill
            sizes="(min-width: 1280px) 230px, (min-width: 768px) 22vw, 45vw"
            loading={eager ? "eager" : "lazy"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted/50">
            <UserIcon className="size-10" />
          </div>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm leading-snug font-medium text-fg transition-colors group-hover:text-accent">
        {person.name}
      </h3>
      {meta.length > 0 && <p className="mt-1 line-clamp-2 text-xs text-muted">{meta.join(" · ")}</p>}
    </Link>
  );
}
