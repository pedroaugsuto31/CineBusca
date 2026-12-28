import Link from "next/link";
import { FilmIcon } from "@/components/icons";
import { StatePanel } from "@/components/states";

export default function NotFound() {
  return (
    <div className="container-page">
      <StatePanel
        headingLevel="h1"
        icon={<FilmIcon className="size-6" />}
        title="Página não encontrada"
        description="O título ou a página que você procura não existe ou foi removido."
      >
        <Link href="/" className="btn-primary">
          Voltar ao início
        </Link>
        <Link href="/filmes" className="btn-secondary">
          Ver filmes
        </Link>
      </StatePanel>
    </div>
  );
}
