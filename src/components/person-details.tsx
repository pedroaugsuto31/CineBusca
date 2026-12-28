import Image from "next/image";
import Link from "next/link";
import {
  departmentLabel,
  formatDate,
  imageUrl,
  imdbPersonUrl,
  jobListLabel,
  mediaHref,
} from "@/lib/media";
import { paginateItems } from "@/lib/paginate";
import { buildPersonDetailsHref } from "@/lib/search-params";
import type { PersonCredit, PersonDetails as Details } from "@/lib/tmdb-types";
import { ChevronLeftIcon, UserIcon } from "./icons";
import { PosterFallback, RatingBadge } from "./media-card";
import { Pagination } from "./pagination";

export function PersonDetails({
  details,
  actingPage = 1,
  crewPage = 1,
}: {
  details: Details;
  actingPage?: number;
  crewPage?: number;
}) {
  const facts = [
    { label: "Conhecido por", value: details.department && departmentLabel(details.department) },
    { label: "Nascimento", value: details.birthday && formatDate(details.birthday) },
    { label: "Falecimento", value: details.deathday && formatDate(details.deathday) },
    { label: "Local de nascimento", value: details.placeOfBirth },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));

  const acting = paginateItems(details.acting, actingPage);
  const crew = paginateItems(details.crew, crewPage);

  return (
    <article className="animate-fade-up">
      <header className="container-page pt-6 pb-8 sm:pt-8">
        <Link
          href="/pessoas"
          className="inline-flex items-center gap-1 rounded-md text-sm text-muted transition-colors hover:text-fg"
        >
          <ChevronLeftIcon className="size-4" />
          Pessoas
        </Link>

        <div className="mt-6 grid gap-8 sm:grid-cols-[200px_1fr] md:grid-cols-[260px_1fr] md:gap-10">
          <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:mx-0 sm:w-full">
            {details.profilePath ? (
              <Image
                src={imageUrl(details.profilePath, "w500")}
                alt={`Foto de ${details.name}`}
                fill
                preload
                sizes="(min-width: 768px) 260px, 200px"
                className="object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center text-muted/50">
                <UserIcon className="size-12" />
              </div>
            )}
          </div>

          <div className="min-w-0 self-end">
            <p className="text-sm font-medium tracking-wide text-accent uppercase">Pessoa</p>
            <h1 className="mt-2 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              {details.name}
            </h1>

            <h2 className="mt-7 text-sm font-semibold tracking-wide text-muted uppercase">Biografia</h2>
            <p className="mt-2 max-w-3xl leading-relaxed whitespace-pre-line text-fg/90">
              {details.biography || "Biografia indisponível em português."}
            </p>

            {details.imdbId && (
              <div className="mt-7">
                <a
                  href={imdbPersonUrl(details.imdbId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Ver no IMDb
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="container-page space-y-12 pt-4">
        {facts.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-white/5 bg-surface p-5 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] sm:p-6">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs font-medium tracking-wide text-muted uppercase">{fact.label}</dt>
                <dd className="mt-1.5 text-sm font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <CreditSection
          id="acting-heading"
          title="Atuação"
          items={acting.items}
          page={acting.page}
          totalPages={acting.totalPages}
          hrefFor={(page) => buildPersonDetailsHref(details.id, page, crew.page)}
        />
        <CreditSection
          id="crew-heading"
          title="Equipe"
          items={crew.items}
          page={crew.page}
          totalPages={crew.totalPages}
          hrefFor={(page) => buildPersonDetailsHref(details.id, acting.page, page)}
          translateJobs
        />
      </div>
    </article>
  );
}

function CreditSection({
  id,
  title,
  items,
  page,
  totalPages,
  hrefFor,
  translateJobs = false,
}: {
  id: string;
  title: string;
  items: PersonCredit[];
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  translateJobs?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">
        {title}
      </h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {items.map((item) => (
          <li key={`${item.type}-${item.id}`}>
            <Link href={mediaHref(item)} className="group block rounded-xl">
              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/50 group-hover:ring-accent/50">
                {item.posterPath ? (
                  <Image
                    src={imageUrl(item.posterPath, "w500")}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 230px, (min-width: 768px) 22vw, 45vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <PosterFallback title={item.title} />
                )}
                {item.rating !== null && (
                  <div className="absolute top-2 right-2">
                    <RatingBadge rating={item.rating} />
                  </div>
                )}
              </div>
              <h3 className="mt-3 line-clamp-2 text-sm leading-snug font-medium text-fg transition-colors group-hover:text-accent">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {[item.year, translateJobs ? jobListLabel(item.role) : item.role]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
    </section>
  );
}
