# consulting-transcriber

Web app to transcribe recordings of consulting sessions (Italian audio, up to 60 minutes).

- Stack: Next.js (Vercel), Supabase (PostgreSQL, Auth, Storage — EU region),
  AI models via the nexos.ai gateway (EU deployments).
- Project rules: [`CLAUDE.md`](CLAUDE.md). Decision log: [`docs/decisions.md`](docs/decisions.md).
- AI models, prices and usage limits: [`src/config/ai.ts`](src/config/ai.ts).

## Local development

```bash
cp .env.example .env.local   # then fill in the values; never commit it
npm install
npm run dev
```

Checks: `npm run lint`, `npm test`, `npm run build`.
