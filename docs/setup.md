# Configurazione dei servizi (da fare una volta)

Le chiavi si inseriscono **solo** nelle impostazioni dei servizi: mai in chat, mai nel codice.

## A. Vercel (pubblicazione)
1. Vai su vercel.com e accedi con GitHub.
2. **Add New… → Project** → importa `consulting-transcriber`.
3. Non inserire ancora variabili: premi **Deploy** (la prima pubblicazione darà errore
   perché mancano le chiavi Supabase: è normale).
4. Annota l'indirizzo del progetto, per esempio `consulting-transcriber.vercel.app`.

## B. Supabase (database e accesso)
1. Vai su supabase.com → **New project**.
   - Region: **Central EU (Frankfurt)**.
   - Database password: generala e salvala nel tuo gestore di password.
2. **SQL Editor → New query**: incolla tutto il file
   `supabase/migrations/20261204000001_access_allowlist.sql` e premi **Run**.
3. Sempre nello **SQL Editor**, aggiungi il tuo indirizzo (scrivilo tu):
   ```sql
   insert into public.allowed_emails (email) values ('il.tuo.indirizzo@gmail.com');
   ```
4. **Authentication → Hooks → Add hook → Before User Created**
   → tipo **Postgres** → schema `public` → funzione `hook_before_user_created` → salva.
5. **Authentication → Sign In / Providers**: disattiva **Email** (si entra solo con Google).

## C. Google (credenziali per "Accedi con Google")
1. Vai su console.cloud.google.com → crea un progetto (es. "Trascrizioni").
2. **APIs & Services → OAuth consent screen**: tipo **External**, nome app,
   tua email di supporto; in **Test users** aggiungi il tuo indirizzo Gmail.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   - Application type: **Web application**.
   - Authorized redirect URIs: `https://<ID-PROGETTO>.supabase.co/auth/v1/callback`
     (l'indirizzo esatto lo trovi in Supabase → Authentication → Sign In / Providers → Google).
4. Copia **Client ID** e **Client secret** e incollali in
   Supabase → **Authentication → Sign In / Providers → Google** → attiva → salva.

## D. Collegare Supabase e Vercel
1. Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://consulting-transcriber.vercel.app` (il tuo indirizzo Vercel).
   - Redirect URLs: aggiungi
     - `https://consulting-transcriber.vercel.app/auth/callback`
     - `https://consulting-transcriber-*-<nome-team-vercel>.vercel.app/auth/callback`
       (per le anteprime; il nome del team è nell'indirizzo delle anteprime su Vercel).
2. Supabase → **Project Settings → API Keys**: copia **Project URL** e **Publishable key**.
3. Vercel → progetto → **Settings → Environment Variables**, per Production e Preview:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = Publishable key
4. Vercel → **Deployments** → ultima pubblicazione → **Redeploy**.

Fatto: apri l'indirizzo Vercel e prova "Accedi con Google".
