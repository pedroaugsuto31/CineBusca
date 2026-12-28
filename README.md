# Cinebusca

Aplicação para pesquisar e explorar filmes e séries com dados do [TMDB](https://www.themoviedb.org/).

## Como executar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie uma conta no [TMDB](https://www.themoviedb.org/signup) e gere uma credencial nas [configurações da API](https://www.themoviedb.org/settings/api).

3. Configure o ambiente:

   ```bash
   cp .env.example .env.local
   ```

   Preencha `TMDB_ACCESS_TOKEN` (recomendado) ou `TMDB_API_KEY`. A credencial é usada apenas no servidor.

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   Acesse [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev`: desenvolvimento
- `npm run build` e `npm run start`: produção
- `npm run lint`: análise estática
- `npm run typecheck`: verificação de tipos
- `npm test`: testes unitários

Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
