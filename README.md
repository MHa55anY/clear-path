# ClearPath

Campaign compliance and risk review copilot for nonprofit, donation, and crowdfunding platforms.

AI investigates crowdfunding submissions; humans always make the final decision.

## Stack

- Next.js 14, TypeScript, Tailwind CSS
- TanStack Query, raw `pg`, pgvector
- Anthropic (agents), OpenAI (embeddings)
- Docker Postgres (local), Neon (production)

## Setup

1. Copy environment variables:

```bash
cp .env.example .env.local
```

Fill in `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, and optionally `FIRECRAWL_API_KEY` (web research during analysis).

2. Start Postgres:

```bash
npm run db:up
```

3. Install dependencies:

```bash
npm install
```

4. Seed data (requires API keys for policy embeddings):

```bash
npm run db:seed:policy
npm run db:seed:sanctions   # downloads OFAC/UN lists — may take several minutes
npm run db:seed:demo
```

5. Run dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Workflow

1. **Queue** — view campaigns, click **Analyze** on submitted items
2. **Review** — read synthesis report and agent findings, submit human decision
3. **Evals** — track AI/human agreement rates

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run db:up` | Start Docker Postgres |
| `npm run db:seed:policy` | Seed policy chunks with embeddings |
| `npm run db:seed:sanctions` | Fetch and seed OFAC + UN sanctions |
| `npm run db:seed:demo` | Seed 4 demo campaigns |

## Notes

- Analysis runs synchronously in the API route (reliable on Vercel; up to 60s timeout).
- No authentication in demo — reviewer email is passed in the decision form.
- Web search falls back to simulated results if `FIRECRAWL_API_KEY` is not set.
