/* Sends the daily reminders that are due. Runs on GitHub every 15 minutes (.github/workflows/reminders.yml).
   For each reminder whose time has come and that has not gone out today, it reads that person's saved progress,
   writes the message (compose.mjs) and sends it as a web push. Setup: tools/reminders/README.md. */
import { run } from './compose.mjs';

const { FIREBASE_SERVICE_ACCOUNT: SA, VAPID_PUBLIC: PUB, VAPID_PRIVATE: PRIV, VAPID_SUBJECT: SUBJ, DRY_RUN } = process.env;
if (!SA || !PUB || !PRIV) { console.log('Reminders are not set up yet: a secret is missing. Nothing sent.'); process.exit(0); }

const { initializeApp, cert } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
const { default: webpush } = await import('web-push');
initializeApp({ credential: cert(JSON.parse(SA)) });
webpush.setVapidDetails(SUBJ || 'https://sa7vik.github.io/GateCrash/', PUB, PRIV);

await run({ db: getFirestore(), dry: !!DRY_RUN, push: (sub, json, kind) => webpush.sendNotification(sub, json, { TTL: 3 * 3600, urgency: 'normal', topic: kind }) });
