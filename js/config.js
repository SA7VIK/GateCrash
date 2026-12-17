/* Settings. This is the only file to edit when a new exam year comes, when you switch on sign-in, or when you pass a gift on. */
GC.config = {
  /* Upcoming exams. The countdown uses the next date that has not passed. With no date left, the countdown simply goes away. */
  exams: [
    { name: 'GATE 2027', first: '2027-02-06', site: 'https://gate2027.iitm.ac.in' }
  ],
  /* Which official syllabus the topic lists were last checked against, and which papers the marks chart covers. */
  syllabus: { checked: 'GATE 2027', link: 'https://gate2027.iitm.ac.in/exam_papers_and_syllabus' },
  papers: [2020, 2026],

  /* Sign-in (free Firebase plan). Paste your own project's settings here. README.md has the steps.
     These values are meant to be public. firestore.rules is what keeps each person's data private.
     Set it to null to switch sign-in off. */
  firebase: {
    apiKey: 'AIzaSyAcEDgFFRN6hqUmDRp_nUEDBFZBKVwg4O0',
    authDomain: 'examcrash1000.firebaseapp.com',
    projectId: 'examcrash1000',
    appId: '1:836940943866:web:c05f9df815b07392c91443'
  },
  firebaseSdk: 'https://www.gstatic.com/firebasejs/13.4.0/',

  /* Daily reminders (push messages). Needs sign-in above. Paste the PUBLIC key from tools/reminders/README.md step 1 here.
     The private key never goes in this file: it is a GitHub secret. Leave it empty and reminders stay switched off. */
  push: { vapidKey: '' },

  /* Light a lamp. Add a line to passedOn each time money is handed over, newest first:
     { date: '2027-03-14', place: 'Name of the home, city', amount: 1200, note: 'What it paid for' } */
  giving: { upi: 'sa7vik@indie', name: 'Gatecrash', passedOn: [] }
};
/* the next exam whose first day has not ended yet, with days to go */
GC.nextExam = (now = new Date()) => {
  for (const e of GC.config.exams) { const [y, m, d] = e.first.split('-').map(Number), day = new Date(y, m - 1, d), days = Math.round((day - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    if (days >= 0) return { ...e, days, date: day.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }; }
  return null;
};
