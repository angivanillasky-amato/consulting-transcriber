# Registro delle decisioni

Ogni voce riporta: cosa si è deciso, perché, cosa costa se è sbagliata.

---

## 2026-12-04 — Scopo dell'applicazione
- **Deciso:** app per trascrivere le registrazioni delle consulenze fiscali del titolare.
  Audio caricato (mp3, m4a, wav, ogg, webm, mp4) o registrato dall'app, fino a 60 minuti,
  in italiano. Circa 5 consulenze al mese.
- **Funzioni:** tempi accanto ai paragrafi, correzione del testo nell'app, copia e download
  Word, storico con data/titolo/cliente, ognuno vede solo le proprie trascrizioni.
  Niente riassunto per ora.
- **Se sbagliata:** basso costo, le funzioni si aggiungono per passi.

## 2026-12-04 — D1: servizio di trascrizione = Whisper su Azure EU tramite nexos.ai
- **Perché:** dati fiscali dei clienti → elaborazione in UE, nessun addestramento,
  conservazione 0 giorni presso il fornitore; rispetta la regola "tutto tramite nexos.ai".
- **Costo:** ~0,44 $/ora di audio (~2,2 $/mese; ~440 $ per 1.000 trascrizioni da 60 min).
- **Limiti noti:** non distingue chi parla; limite di dimensione per file (da verificare,
  di norma 25 MB) → l'audio va compresso/diviso prima dell'invio. Limiti in `AUDIO_LIMITS`
  di `src/config/ai.ts`.
- **Se sbagliata:** qualità insufficiente sull'italiano → si cambia modello nel file
  `src/config/ai.ts` e si ripete la prova.

## 2026-12-04 — D2: etichette Consulente/Cliente con GPT-4.1 mini su Azure EU
- **Perché:** Whisper non distingue le voci; un secondo passaggio economico in UE
  assegna le battute in base al contenuto.
- **Costo:** ~0,03 $ a consulenza (~26 $ per 1.000 utilizzi). Ipotesi: per 60 min di audio
  ~15.000 token in ingresso e ~11.000 in uscita.
- **Se sbagliata:** etichette imprecise → si correggono a mano (funzione di correzione);
  in alternativa servizio con riconoscimento della voce (fuori da nexos).

## 2026-12-04 — D3: l'audio resta salvato finché il titolare non lo cancella
- **Perché:** scelta del titolare, per poter riascoltare.
- **Costo:** ~3 GB/anno; il piano gratuito Supabase (1 GB) si esaurisce in 4–8 mesi →
  cancellare audio vecchi o passare a Supabase Pro (25 $/mese).
- **Mitigazione:** indicatore dello spazio usato con avviso nel pannello di controllo.
- **Rischio GDPR:** registrazioni con dati fiscali conservate a tempo indeterminato;
  il titolare resta responsabile di cancellarle quando non servono più.

## 2026-12-04 — D4: piani gratuiti in sviluppo, a pagamento prima dell'uso reale
- **Perché:** Supabase gratuito va in pausa dopo 7 giorni di inattività; Vercel Hobby è
  solo per uso non commerciale.
- **Costo:** ~45 $/mese dal passaggio all'uso reale (Supabase Pro + Vercel Pro).
- **Se sbagliata:** dimenticare il passaggio → app in pausa o non conforme ai termini.

## 2026-12-04 — D5: limiti di spesa stretti
- **Deciso:** budget 5 $/mese su nexos.ai, avviso all'80%, massimo 10 trascrizioni
  al giorno per utente. Valori in `src/config/ai.ts`.
- **Il budget mensile è un blocco, non solo un avviso:** prima di ogni chiamata l'app somma
  il costo stimato alla spesa del mese e rifiuta la chiamata se si supererebbe il limite.
  Serve perché il limite giornaliero da solo permetterebbe fino a ~4,4 $ al giorno.
- **Se sbagliata:** in un mese eccezionale l'app si blocca → si alza il valore.

## 2026-12-04 — D6: Next.js
- **Perché:** standard per Vercel, integrazione ufficiale con Supabase.
- **Se sbagliata:** costo alto di migrazione, ma rischio basso.

## 2026-12-04 — Accesso con Gmail personale (eccezione alla regola Workspace)
- **Deciso:** il titolare usa un indirizzo Gmail personale, non Google Workspace.
  L'accesso è limitato a un elenco esplicito di indirizzi autorizzati, non a un dominio.
- **Perché:** non esiste un dominio aziendale da autorizzare.
- **Se sbagliata:** se in futuro si passa a Workspace, si cambia la regola in "dominio".

## 2026-12-04 — Caratteri di sistema invece di Google Fonts
- **Perché:** nessuno scaricamento esterno di font, più privacy e velocità.
- **Se sbagliata:** solo aspetto grafico, si cambia in un punto (`globals.css`).

## 2026-12-04 — D7: regola "Accesso" di CLAUDE.md aggiornata
- **Deciso:** accesso con Google tramite Supabase Auth, limitato a un elenco di indirizzi.
- **Perché:** la regola precedente (dominio aziendale Workspace/365) contraddiceva l'uso di Gmail.
- **Se sbagliata:** nessun rischio; se si passa a Workspace si torna alla regola sul dominio.

## 2026-12-04 — D8: chiavi Supabase solo nelle impostazioni di Vercel
- **Deciso:** il titolare inserisce le chiavi nel progetto Vercel; le prove con chiavi vere
  si fanno sull'indirizzo Vercel di produzione (vedi passo 1: niente asterischi nei Redirect URLs). Le chiavi non passano dalla chat né
  dall'ambiente di sviluppo cloud.
- **Se sbagliata:** prove più lente (~1 minuto per pubblicazione), nessun rischio di sicurezza.

## 2026-12-04 — Passo 1: scelte tecniche dell'accesso
- **Elenco indirizzi nel database** (`allowed_emails`), controllato due volte: alla creazione
  dell'account (hook "Before User Created" di Supabase) e a ogni pagina protetta
  (`is_current_user_allowed()`), così togliere un indirizzo blocca anche un account esistente.
- **Cache Components di Next.js disattivato:** tutte le pagine sono private e personali, quindi
  la cache statica non porta vantaggi e complicherebbe il codice dell'accesso.
- **Server Vercel a Francoforte** (`vercel.json`, regione `fra1`): elaborazione in UE.
- **Regola per tutte le tabelle future:** ogni policy RLS deve richiedere sia il proprietario
  dei dati (`user_id = auth.uid()`) sia `public.is_current_user_allowed()`, non solo
  `to authenticated`. La chiave pubblica di Supabase è nota a chiunque: senza questa regola un
  account rimosso dall'elenco potrebbe ancora leggere i propri dati tramite l'API del database.
- **Nessun indirizzo con asterisco tra i Redirect URLs di Supabase:** un sito estraneo su
  vercel.app con un nome simile potrebbe ricevere il codice di accesso. Il login si prova
  sull'indirizzo di produzione; se serviranno le anteprime, si userà un dominio proprio.
- **"Esci"** chiude la sessione solo sul dispositivo in uso; un indirizzo tolto dall'elenco
  perde invece le sessioni su tutti i dispositivi.
- **Se sbagliate:** basso costo; si cambiano in un punto.
