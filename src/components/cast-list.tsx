import Image from "next/image";
import Link from "next/link";
import { imageUrl, personHref, pluralize } from "@/lib/media";
import { CAST_PREVIEW_LIMIT, type CastMember } from "@/lib/tmdb-types";
import { UserIcon } from "./icons";

export function CastCard({ member }: { member: CastMember }) {
  return (
    <Link href={personHref(member.id)} className="group block rounded-xl">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:ring-accent/50">
        {member.profilePath ? (
          <Image
            src={imageUrl(member.profilePath, "w185")}
            alt=""
            fill
            sizes="128px"
            className="object-cover"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted/50">
            <UserIcon className="size-8" />
          </div>
        )}
      </div>
      <p className="mt-2.5 line-clamp-2 text-sm font-medium transition-colors group-hover:text-accent">
        {member.name}
      </p>
      {member.character && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{member.character}</p>}
      {member.episodeCount ? (
        <p className="mt-0.5 text-xs text-muted">{pluralize(member.episodeCount, "episódio", "episódios")}</p>
      ) : null}
    </Link>
  );
}

export function CastList({
  cast,
  label = "Elenco principal",
  seeAllHref,
}: {
  cast: CastMember[];
  label?: string;
  seeAllHref?: string;
}) {
  if (cast.length === 0) return null;

  const preview = cast.slice(0, CAST_PREVIEW_LIMIT);
  const showAll = Boolean(seeAllHref) && cast.length > CAST_PREVIEW_LIMIT;

  return (
    <section aria-labelledby="cast-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <h2 id="cast-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
          Elenco
        </h2>
        {showAll && seeAllHref && (
          <Link href={seeAllHref} className="text-sm font-medium text-accent transition-colors hover:text-accent-strong">
            Ver todos
          </Link>
        )}
      </div>
      <ul className="scroll-row" tabIndex={0} aria-label={label}>
        {preview.map((member) => (
          <li key={member.id} className="w-28 sm:w-32">
            <CastCard member={member} />
          </li>
        ))}
      </ul>
    </section>
  );
}
