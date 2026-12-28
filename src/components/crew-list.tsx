import Image from "next/image";
import Link from "next/link";
import { imageUrl, jobLabel, personHref } from "@/lib/media";
import { CREW_PREVIEW_LIMIT, type CrewMember } from "@/lib/tmdb-types";
import { UserIcon } from "./icons";

function crewJobs(member: CrewMember, translateJobs: boolean): string {
  const jobs = translateJobs ? member.jobs.map(jobLabel) : member.jobs;
  return jobs.join(", ");
}

export function CrewCard({
  member,
  translateJobs = false,
}: {
  member: CrewMember;
  translateJobs?: boolean;
}) {
  const jobs = crewJobs(member, translateJobs);
  const content = (
    <>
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
      {jobs && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{jobs}</p>}
    </>
  );

  if (!member.id) return <div className="group block rounded-xl">{content}</div>;

  return (
    <Link href={personHref(member.id)} className="group block rounded-xl">
      {content}
    </Link>
  );
}

export function CrewList({
  crew,
  totalCount,
  seeAllHref,
}: {
  crew: CrewMember[];
  totalCount?: number;
  seeAllHref?: string;
}) {
  if (crew.length === 0) return null;

  const preview = crew.slice(0, CREW_PREVIEW_LIMIT);
  const available = totalCount ?? crew.length;
  const showAll = Boolean(seeAllHref) && available > CREW_PREVIEW_LIMIT;

  return (
    <section aria-labelledby="crew-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <h2 id="crew-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
          Equipe
        </h2>
        {showAll && seeAllHref && (
          <Link href={seeAllHref} className="text-sm font-medium text-accent transition-colors hover:text-accent-strong">
            Ver todos
          </Link>
        )}
      </div>
      <ul className="scroll-row" tabIndex={0} aria-label="Equipe principal">
        {preview.map((member) => (
          <li key={member.id ?? member.name} className="w-28 sm:w-32">
            <CrewCard member={member} />
          </li>
        ))}
      </ul>
    </section>
  );
}
