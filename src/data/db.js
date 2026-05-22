// ─────────────────────────────────────────────────────────────
//  SafeReport  ·  LocalStorage Data Layer
//  All data lives under "sr_*" keys
// ─────────────────────────────────────────────────────────────

const KEYS = {
  USERS:     'sr_users',
  REPORTS:   'sr_reports',
  NOTIFS:    'sr_notifications',
  SESSION:   'sr_session',
  AWARENESS: 'sr_awareness',
};

// ── Seed default data (runs once on first load) ──────────────
export function seedData() {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify([
      { id:'u1', name:'Maria Santos',   email:'student@cnhs.edu', password:'password', role:'student', grade:'Grade 10 — Sampaguita', status:'active' },
      { id:'u2', name:'Juan Reyes',     email:'juan@cnhs.edu',    password:'password', role:'student', grade:'Grade 9 — Rosal',       status:'active' },
      { id:'u3', name:'Ana Gomez',      email:'ana@cnhs.edu',     password:'password', role:'student', grade:'Grade 11 — Gumamela',   status:'active' },
      { id:'u4', name:'Carlo Bautista', email:'carlo@cnhs.edu',   password:'password', role:'student', grade:'Grade 8 — Ilang-Ilang', status:'active' },
      { id:'u5', name:'Lea Fernandez',  email:'lea@cnhs.edu',     password:'password', role:'student', grade:'Grade 12 — Jasmine',    status:'active' },
      { id:'a1', name:'Mr. Dela Cruz',  email:'admin@cnhs.edu',   password:'password', role:'admin',   title:'Prefect of Discipline',  status:'active' },
    ]));
  }

  if (!localStorage.getItem(KEYS.REPORTS)) {
    localStorage.setItem(KEYS.REPORTS, JSON.stringify([
      {
        id:'RPT-001', studentId:'u1', studentName:'Maria Santos', grade:'Grade 10',
        type:'Verbal', location:'Cafeteria',
        description:'A classmate repeatedly mocked my appearance in front of others during the lunch break. This has been happening for over a week and affects my ability to enjoy school.',
        date:'2025-05-10', status:'Resolved', photo:null,
        remarks:'Counseling session conducted. Both students reconciled. Parents notified.',
        history:[
          { from:'Pending',     to:'In Progress', by:'Mr. Dela Cruz', date:'2025-05-11', note:'Called both parties for mediation session.' },
          { from:'In Progress', to:'Resolved',    by:'Mr. Dela Cruz', date:'2025-05-13', note:'Counseling done. Students reconciled.' },
        ],
        submittedAt:'2025-05-10T08:30:00',
      },
      {
        id:'RPT-002', studentId:'u2', studentName:'Juan Reyes', grade:'Grade 9',
        type:'Physical', location:'Corridor',
        description:'Was pushed and hit by three students near the comfort room after dismissal. This is not the first time this has happened.',
        date:'2025-05-14', status:'In Progress', photo:null,
        remarks:'Parents of involved students contacted. Investigation ongoing.',
        history:[
          { from:'Pending', to:'In Progress', by:'Mr. Dela Cruz', date:'2025-05-15', note:'Contacting parents. Witnesses interviewed.' },
        ],
        submittedAt:'2025-05-14T14:20:00',
      },
      {
        id:'RPT-003', studentId:'u3', studentName:'Ana Gomez', grade:'Grade 11',
        type:'Cyberbullying', location:'Online (Social Media)',
        description:'Someone created a fake account using my name and is posting embarrassing and false content about me. Several classmates have seen it.',
        date:'2025-05-17', status:'Pending', photo:null, remarks:'', history:[],
        submittedAt:'2025-05-17T09:10:00',
      },
      {
        id:'RPT-004', studentId:'u4', studentName:'Carlo Bautista', grade:'Grade 8',
        type:'Social', location:'Classroom',
        description:'My group members excluded me from the project without reason and told other students not to include me in activities. I feel very isolated.',
        date:'2025-05-19', status:'Pending', photo:null, remarks:'', history:[],
        submittedAt:'2025-05-19T10:45:00',
      },
      {
        id:'RPT-005', studentId:'u1', studentName:'Maria Santos', grade:'Grade 10',
        type:'Verbal', location:'Gymnasium',
        description:'A senior student shouted insults at me during PE class while others watched. I was humiliated in front of the whole class.',
        date:'2025-05-20', status:'In Progress', photo:null,
        remarks:'Meeting with PE teacher and senior student scheduled.',
        history:[
          { from:'Pending', to:'In Progress', by:'Mr. Dela Cruz', date:'2025-05-21', note:'Meeting scheduled for May 23.' },
        ],
        submittedAt:'2025-05-20T15:00:00',
      },
    ]));
  }

  if (!localStorage.getItem(KEYS.NOTIFS)) {
    localStorage.setItem(KEYS.NOTIFS, JSON.stringify([
      { id:'n1', userId:'u1', message:'Your report RPT-001 has been resolved. A counseling session was conducted.', time:'2 days ago', timestamp:Date.now()-172800000, read:false },
      { id:'n2', userId:'u1', message:'Your report RPT-005 is now In Progress. A meeting has been scheduled.',    time:'1 hour ago',  timestamp:Date.now()-3600000,   read:false },
      { id:'n3', userId:'u2', message:'Your report RPT-002 is under active investigation.',                        time:'1 day ago',   timestamp:Date.now()-86400000,  read:true  },
      { id:'n4', userId:'a1', message:'New report RPT-004 submitted by Carlo Bautista (Grade 8).',                time:'2 hours ago', timestamp:Date.now()-7200000,   read:false },
      { id:'n5', userId:'a1', message:'New report RPT-003 submitted by Ana Gomez (Grade 11).',                    time:'1 day ago',   timestamp:Date.now()-86400000,  read:true  },
    ]));
  }

  if (!localStorage.getItem(KEYS.AWARENESS)) {
    localStorage.setItem(KEYS.AWARENESS, JSON.stringify([
      { id:'aw1', emoji:'🤝', bg:'#fef9c3', type:'Guide',   title:'What is Bullying?',     desc:'Learn to identify the different forms of bullying and understand their impact on students.',       content:'Bullying is repeated harmful behavior that involves a real or perceived power imbalance. It can be verbal (name-calling, threats), physical (hitting, pushing), social (exclusion, rumor-spreading), or cyberbullying (online harassment). Recognizing these forms early helps us respond and protect everyone in our school community. Remember: one incident may be a conflict, but repeated harmful behavior is bullying. If you are unsure, report it — our team will help assess the situation.' },
      { id:'aw2', emoji:'📣', bg:'#dcfce7', type:'Tip',     title:'How to Report Safely',  desc:'A step-by-step guide to reporting bullying incidents confidently and securely.',                   content:'Reporting bullying is an act of courage that helps protect everyone. Here\'s how: (1) Stay calm and do not retaliate. (2) Document what happened — write down the date, time, location, and exactly what was said or done. (3) Use SafeReport to file your incident report — your submission is only visible to the Prefect of Discipline. (4) Include any evidence you have, such as photos or screenshots. (5) Track your report\'s status on your dashboard. You will be notified when actions are taken.' },
      { id:'aw3', emoji:'💛', bg:'#fce7f3', type:'Support', title:'You Are Not Alone',     desc:'Resources and support channels available for all students at Casinglot NHS.',                     content:'Experiencing bullying can feel isolating, but you are never alone. The following support is available to you at Casinglot NHS: (1) Guidance Counselor — available during school hours for confidential counseling sessions. (2) Prefect of Discipline — handles all disciplinary cases and ensures your safety. (3) Class Adviser — your first contact for immediate concerns inside the classroom. (4) Parents/Guardians — always a trusted source of support and protection. Asking for help is a sign of strength.' },
      { id:'aw4', emoji:'🧠', bg:'#dbeafe', type:'Wellness',title:'Mental Health Matters', desc:'Understanding the emotional effects of bullying and healthy ways to cope.',                        content:'Bullying can cause anxiety, depression, low self-esteem, and reduced interest in school. These are real and valid responses. Healthy coping strategies: (1) Talk to someone you trust — a friend, family member, or counselor. (2) Journal your feelings — writing can help process difficult emotions. (3) Engage in activities you enjoy to rebuild confidence. (4) Practice breathing exercises when you feel overwhelmed. (5) Avoid isolating yourself — stay connected with supportive people.' },
      { id:'aw5', emoji:'🛡️', bg:'#ede9fe', type:'Policy',  title:'Anti-Bullying Policy', desc:'Know your rights and the school\'s official stance against all forms of bullying.',               content:'Under RA 10627 (Anti-Bullying Act of 2013), all schools in the Philippines are legally required to adopt anti-bullying policies. At Casinglot NHS: (1) All forms of bullying are strictly prohibited. (2) Every student has the right to a safe, respectful learning environment. (3) Reports are handled with confidentiality and professionalism. (4) Perpetrators are subject to disciplinary action proportionate to the offense. (5) Victims and witnesses are protected from retaliation. Know your rights.' },
      { id:'aw6', emoji:'🌱', bg:'#f0fdf4', type:'Guide',   title:'Building Respect',      desc:'Practical tips for creating a kinder, more inclusive classroom every day.',                       content:'A respectful school starts with each of us. Here\'s how you can make a difference every day: (1) Greet your classmates warmly — a simple "good morning" can change someone\'s day. (2) Include others — if you notice someone sitting alone, invite them to join. (3) Stand up (safely) for those being mistreated — even saying "that\'s not cool" matters. (4) Report what you see — silence enables bullying to continue. (5) Celebrate differences — diversity in backgrounds makes our school richer.' },
    ]));
  }
}

// ── Session ──────────────────────────────────────────────────
export const sessionDB = {
  get:   ()  => { try { return JSON.parse(localStorage.getItem(KEYS.SESSION)); } catch { return null; } },
  set:   (u) => localStorage.setItem(KEYS.SESSION, JSON.stringify(u)),
  clear: ()  => localStorage.removeItem(KEYS.SESSION),
};

// ── Auth ─────────────────────────────────────────────────────
export function loginUser(email, password) {
  const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
  return users.find(u => u.email === email && u.password === password && u.status === 'active') || null;
}

// ── Reports ──────────────────────────────────────────────────
export const reportDB = {
  getAll:   ()      => JSON.parse(localStorage.getItem(KEYS.REPORTS) || '[]'),
  save:     (list)  => localStorage.setItem(KEYS.REPORTS, JSON.stringify(list)),
  add:      (r)     => { const a = reportDB.getAll(); a.unshift(r); reportDB.save(a); },
  update:   (id,ch) => {
    const a = reportDB.getAll();
    const i = a.findIndex(r => r.id === id);
    if (i !== -1) { a[i] = { ...a[i], ...ch }; reportDB.save(a); }
  },
  getById:  (id)    => reportDB.getAll().find(r => r.id === id) || null,
  nextId:   ()      => {
    const nums = reportDB.getAll().map(r => parseInt(r.id.replace('RPT-', '')));
    return 'RPT-' + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0');
  },
};

// ── Notifications ────────────────────────────────────────────
export const notifDB = {
  getAll:     ()    => JSON.parse(localStorage.getItem(KEYS.NOTIFS) || '[]'),
  save:       (n)   => localStorage.setItem(KEYS.NOTIFS, JSON.stringify(n)),
  add:        (n)   => { const a = notifDB.getAll(); a.unshift(n); notifDB.save(a); },
  markRead:   (id)  => {
    const a = notifDB.getAll();
    const n = a.find(x => x.id === id);
    if (n) { n.read = true; notifDB.save(a); }
  },
  markAllRead:(uid) => {
    const a = notifDB.getAll();
    a.filter(x => x.userId === uid).forEach(x => x.read = true);
    notifDB.save(a);
  },
  unreadCount:(uid) => notifDB.getAll().filter(n => n.userId === uid && !n.read).length,
};

// ── Users / Students ─────────────────────────────────────────
export const userDB = {
  getAll:      () => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
  getStudents: () => userDB.getAll().filter(u => u.role === 'student'),
};

// ── Awareness ────────────────────────────────────────────────
export const awarenessDB = {
  getAll: () => JSON.parse(localStorage.getItem(KEYS.AWARENESS) || '[]'),
};

// ── Helpers ──────────────────────────────────────────────────
export const fmtDate = (iso) => {
  try { return new Date(iso).toLocaleDateString('en-PH', { year:'numeric', month:'short', day:'numeric' }); }
  catch { return iso; }
};

export const getInitials = (name) =>
  name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
