# Daily reminders

Students pick a time in the profile menu (Daily reminder). Every 15 minutes a GitHub Action
(`.github/workflows/reminders.yml`) runs `send.mjs`, which finds the reminders that are due, reads each person's
saved progress, writes the message (`compose.mjs`: mistakes due, today's plan, time already studied) and sends it
as a web push. A second, optional message at 8:30 pm goes out only on days the person has not studied.

It costs nothing: GitHub Actions is free for public repositories, and the reads and writes fit Firebase's free plan.
It needs sign-in (already set up in `js/config.js`).

## Switch it on (once, about 10 minutes)

1. **Make the push keys.** On your computer, run:

   ```
   npx web-push generate-vapid-keys
   ```

   It prints a public key and a private key. Paste the **public** key into `js/config.js`, in
   `push: { vapidKey: '...' }`. The private key never goes in a file.

2. **Get a key for the sender to read Firestore.** Firebase console, your project, Project settings,
   Service accounts, Generate new private key. A JSON file downloads. Keep it out of this folder and never commit it.

3. **Give the keys to GitHub.** On GitHub: the repository, Settings, Secrets and variables, Actions.
   - Secrets: `FIREBASE_SERVICE_ACCOUNT` (the whole JSON file's text), `VAPID_PUBLIC`, `VAPID_PRIVATE`.
   - Variables: `REMINDERS` with the value `on`. Until this is set the schedule does nothing.

4. **Publish the new database rules.** Firebase console, Firestore Database, Rules: paste `firestore.rules`
   from this repository and Publish. They add the `reminders` collection, where each device can write only its own record.

Then commit and push `js/config.js` (run `python3 tools/stamp.py` first, or let the hook do it).

## Check that it works

- On the site, sign in, open the profile menu, Daily reminder, and press **Send a test now**: a notification
  should appear. That checks the browser side.
- Save a reminder for 20 minutes from now. Then on GitHub, Actions, Daily reminders, **Run workflow** once
  the time has passed. The log ends with a line like `1 sent, 0 not needed`. That checks the sending side.
- Set the repository variable `REMINDERS_DRY_RUN` to `1` to log each message instead of sending it. Delete it to send again.

## Good to know

- On iPhone and iPad, reminders work only once Gatecrash is added to the home screen (iOS 16.4 or later).
- Each device has its own reminder. Signing out, or deleting the account, removes them.
- GitHub pauses scheduled workflows in a repository with no commits for 60 days. Any commit starts them again.
- GitHub can start scheduled runs late when it is busy. Each run also sends what fell due in the 45 minutes before it.
