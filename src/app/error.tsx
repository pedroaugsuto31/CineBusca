"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertIcon } from "@/components/icons";
import { StatePanel } from "@/components/states";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page" role="alert">
      <StatePanel
        headingLevel="h1"
        icon={<AlertIcon className="size-6" />}
        title="Algo deu errado"
        description="Não foi possível exibir esta página. Tente novamente."
      >
        <button type="button" onClick={() => retry()} className="btn-primary">
          Tentar novamente
        </button>
        <Link href="/" className="btn-secondary">
          Voltar ao início
        </Link>
      </StatePanel>
    </div>
  );
}
