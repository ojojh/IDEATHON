'use strict';

const $ = (selector) => document.querySelector(selector);
const main = $('#main');
const hero = main.querySelector('.hero').outerHTML;
const dialog = $('#dialog');
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const categories = ['Campus', 'Academic', 'Technical Clubs', 'Cultural Clubs', 'Competitions', 'Hackathons', 'Workshops', 'Sports', 'Internships', 'Events'];
const topics = ['Coding', 'Robotics', 'Sports', 'Entrepreneurship', 'Culture', 'Design'];
const noticeTypes = ['General', 'Room change', 'Cancellation', 'Extra class', 'Faculty substitution', 'Lab rescheduling', 'Assignment', 'Quiz', 'Exam'];
const cohortOptions = {
  branch: ['CSE', 'ECE', 'Electrical', 'Mechanical', 'Civil', 'Aerospace', 'Materials', 'Production'],
  semester: ['1', '2', '3', '4', '5', '6', '7', '8'],
  section: ['A', 'B', 'C']
};

const formats = { timeZone: 'Asia/Kolkata' };
const dateLabel = (date, options) => new Intl.DateTimeFormat('en-IN', { ...formats, ...options }).format(new Date(date));
const shortDate = (date) => dateLabel(`${date}T12:00:00+05:30`, { day: 'numeric', month: 'short' });
const dateKey = (date) => new Intl.DateTimeFormat('en-CA', { ...formats, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
const today = () => dateLabel(Date.now(), { weekday: 'long' });
const future = (days) => dateKey(new Date(Date.now() + days * 86400000));
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function httpsURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function put(key, value) {
  try {
    localStorage.setItem(`campusconnect-vanilla-${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function get(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`campusconnect-vanilla-${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

const themeToggle = $('#theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const savedTheme = get('theme', null);
let themeOverride = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : null;

const themeOptions = [
  { key: 'light', name: 'Light', description: 'Keep the light palette on at all times.' },
  { key: 'dark', name: 'Dark', description: 'Keep the dark palette on at all times.' },
  { key: 'system', name: 'System', description: 'Match your device’s appearance setting.' }
];

function renderTheme() {
  const theme = themeOverride ?? (systemTheme.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  const activeChoice = document.querySelector(`input[name="appearance-theme"][value="${themeOverride ?? 'system'}"]`);
  if (activeChoice) activeChoice.checked = true;
  const status = $('#appearance-status');
  if (status) status.textContent = `Active theme: ${theme === 'dark' ? 'Dark' : 'Light'}${themeOverride ? '' : ' (from your device)'}.`;
  if ($('#sidebar').classList.contains('open')) setMenu(true);
}

function setTheme(preference) {
  if (!themeOptions.some(({ key }) => key === preference)) return;
  themeOverride = preference === 'system' ? null : preference;
  put('theme', themeOverride);
  renderTheme();
}

themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
main.addEventListener('change', ({ target }) => {
  if (target.matches('input[name="appearance-theme"]')) setTheme(target.value);
});
systemTheme.addEventListener('change', renderTheme);
renderTheme();

const sampleCohort = { branch: 'CSE', semester: '4', section: 'A' };
const seed = [
  { id: 'room', title: 'Data Structures moved to Room C-204', category: 'Academic', kind: 'Room change', publisher: 'CSE Department', body: 'The Data Structures lecture for CSE Semester 4, Section A has moved from C-102 to C-204. The lecture time remains unchanged.', priority: true, ...sampleCohort },
  { id: 'robotics', title: 'RoboRumble: Line Follower Challenge', category: 'Competitions', publisher: 'Robotics Club', body: 'Build an autonomous robot and test it on a timed obstacle course. Teams of two to four are welcome. The registration button opens the PEC website as a demo.', venue: 'Innovation Lab', topics: ['Robotics', 'Coding'], event: future(7), deadline: future(4), link: 'https://pec.ac.in/' },
  { id: 'assignment', title: 'DBMS Assignment 2', category: 'Academic', kind: 'Assignment', publisher: 'CSE Department', body: 'Submit your normalized schema, query file, and a short explanation through the course submission portal.', deadline: future(2), ...sampleCohort },
  { id: 'library', title: 'Extended Library Hours', category: 'Campus', publisher: 'Central Library', body: 'The central library will remain open until 10 PM on weekdays during assessment preparation. Carry your student ID for entry after 6 PM.' },
  { id: 'design', title: 'Design Your First App in Figma', category: 'Workshops', publisher: 'Design Club', topics: ['Design'], body: 'Build your first interactive prototype at this beginner workshop.', event: future(11), venue: 'Seminar Hall' },
  { id: 'sports', title: 'Inter-Branch Futsal Trials', category: 'Sports', publisher: 'Sports Committee', topics: ['Sports'], body: 'Bring indoor shoes and your college ID to the open futsal trials.', event: future(12) },
  { id: 'build', title: 'Build Night: From Idea to Prototype', category: 'Hackathons', publisher: 'ACM Student Chapter', topics: ['Coding', 'Entrepreneurship'], event: future(9), body: 'Bring a laptop or team up with peers to build and present a prototype.' },
  { id: 'culture', title: 'Open Mic at the Amphitheatre', category: 'Cultural Clubs', publisher: 'Dramatics Club', topics: ['Culture'], event: future(15), body: 'An evening of acoustic sets, poetry, and stand-up.' },
  { id: 'hardware', title: 'Open Hardware Lab', category: 'Technical Clubs', publisher: 'Robotics Club', topics: ['Robotics'], body: 'Try the soldering stations or get help debugging a microcontroller.' },
  { id: 'intern', title: 'Summer Research Opportunities', category: 'Internships', publisher: 'Career Development Centre', topics: ['Entrepreneurship'], deadline: future(16), body: 'Explore short research placements across engineering labs.' },
  { id: 'welcome', title: 'Campus Club Showcase', category: 'Events', publisher: 'Student Affairs', topics: ['Culture', 'Design'], event: future(18), body: 'Meet student clubs and discover ways to get involved this semester.' }
];

const baseClasses = dayNames.slice(0, 5).flatMap((day, i) => [
  { id: `lecture-${i}`, day, subject: i % 2 ? 'Discrete Mathematics' : 'Data Structures', faculty: i % 2 ? 'Dr. Neha Bansal' : 'Dr. Meenakshi Sharma', room: i % 2 ? 'C-103' : 'C-204', start: '09:00', end: '10:00', kind: 'Lecture', status: i % 2 ? 'Scheduled' : 'Room changed', ...sampleCohort },
  { id: `lab-${i}`, day, subject: i % 2 ? 'Operating Systems Lab' : 'Database Management Systems', faculty: i % 2 ? 'Prof. Aditi Verma' : 'Dr. Rajesh Kumar', room: i % 2 ? 'CS Lab 2' : 'C-105', start: '10:15', end: '11:15', kind: i % 2 ? 'Lab' : 'Lecture', status: 'Scheduled', ...sampleCohort }
]);

let posts = get('posts', seed);
let classes = get('classes', baseClasses);
let profile = get('profile', { name: 'Student', role: 'student', ...sampleCohort, topics: [] });
let readAlerts = get('read', []);
let day = today(), week = false, academic = 'timetable', category = 'All', feed = 'latest', note = '';
let view = 'home';

const matches = (record) => ['branch', 'semester', 'section'].every((key) => !record[key] || record[key] === profile[key]);
const visiblePosts = () => posts.filter(matches);
const visibleClasses = () => classes.filter(matches).sort((a, b) => a.start.localeCompare(b.start));
const alerts = () => visiblePosts().filter((post) => post.category === 'Academic' && post.priority);
const alertID = (post) => `${post.id}:${post.updated ?? 0}`;
const personalized = (post) => !profile.topics.length || ['Academic', 'Campus'].includes(post.category) || post.topics?.some((item) => profile.topics.includes(item));

const chip = (value, warm = false) => `<span class="chip${warm ? ' warm' : ''}">${escapeHTML(value)}</span>`;
const empty = (text) => `<p class="empty">${escapeHTML(text)}</p>`;
const button = (label, data, value, active = false) => `<button type="button" class="button" data-${data}="${escapeHTML(value)}" aria-pressed="${active}">${escapeHTML(label)}</button>`;
const title = (kicker, heading, copy) => `<section class="page-heading"><p class="eyebrow">${kicker}</p><h1>${heading}</h1><p>${copy}</p></section>`;
const glyphs = { Academic: '◷', Competitions: '★', Hackathons: '⌘', Sports: '◆', Workshops: '▦', 'Cultural Clubs': '♪', 'Technical Clubs': '⚙' };

const card = (post) => `
  <button type="button" class="post" data-post="${escapeHTML(post.id)}">
    <span class="post-icon" aria-hidden="true">${glyphs[post.category] ?? '◈'}</span>
    <span class="post-body">
      <span class="row">${chip(post.kind && post.kind !== 'General' ? post.kind : post.category, post.priority)} <small>${escapeHTML(post.publisher)}</small></span>
      <strong>${escapeHTML(post.title)}</strong>
      <span class="summary">${escapeHTML(post.body)}</span>
    </span>
  </button>`;

const cards = (records) => records.length ? records.map(card).join('') : empty('No announcements match this view.');
const timetable = (items) => items.length ? `<ul class="class-list">${items.map((item) => `
  <li>
    <strong>${escapeHTML(item.start)}<small>${escapeHTML(item.end)}</small></strong>
    <div>
      <strong>${escapeHTML(item.subject)}</strong>
      <small>${escapeHTML(item.faculty)} · ${escapeHTML(item.room)}</small>
      ${chip(item.kind)} ${item.status !== 'Scheduled' ? chip(item.status, true) : ''}
    </div>
  </li>`).join('')}</ul>` : empty('No classes scheduled for this day.');

const cohortText = () => `${escapeHTML(profile.branch)} · Semester ${escapeHTML(profile.semester)} · Section ${escapeHTML(profile.section)}`;

function home() {
  const list = visiblePosts(), alert = alerts()[0], schedule = visibleClasses();
  const nextDay = [...dayNames.slice(dayNames.indexOf(today()) + 1), ...dayNames].find((value) => schedule.some((item) => item.day === value));
  const todayItems = schedule.filter((item) => item.day === today());
  const deadlines = list.filter((post) => post.deadline && post.deadline >= future(0)).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const shown = feed === 'personal' ? list.filter(personalized) : list;
  return `${hero}
    <div class="section-bar">
      <div><p class="eyebrow">Your campus at a glance</p><h2>Welcome, ${escapeHTML(profile.name)}</h2></div>
      <span class="badge">${dateLabel(Date.now(), { weekday: 'short', day: 'numeric', month: 'long' })}</span>
    </div>
    ${alert ? `<button type="button" class="notice" data-post="${escapeHTML(alert.id)}"><span class="eyebrow">${escapeHTML(alert.kind)} · Demo alert</span><strong>${escapeHTML(alert.title)} →</strong></button>` : ''}
    <div class="grid">
      <section>
        <div class="section-bar"><h2>Campus feed</h2><div class="row">${button('Latest', 'feed', 'latest', feed === 'latest')}${button('For you', 'feed', 'personal', feed === 'personal')}</div></div>
        <div class="stack">${cards(shown.slice(0, 6))}</div>
      </section>
      <div class="stack">
        <section class="card">
          <h2>Today’s schedule</h2><p class="muted">${cohortText()}</p>
          ${todayItems.length || !nextDay ? timetable(todayItems) : `<p class="notice">No classes today. Next up: ${nextDay}.</p>${timetable(schedule.filter((item) => item.day === nextDay))}`}
          <a class="text-button" href="#academics">Full timetable →</a>
        </section>
        <section class="card">
          <h2>Important deadlines</h2>
          ${deadlines.length ? deadlines.slice(0, 4).map((post) => `<button type="button" class="deadline" data-post="${escapeHTML(post.id)}"><strong>${escapeHTML(post.title)}</strong>${chip(shortDate(post.deadline), true)}</button>`).join('') : empty('No upcoming deadlines.')}
        </section>
      </div>
    </div>`;
}

function academics() {
  const schedule = visibleClasses();
  return `${title('Your coursework', 'My Academics', 'See your timetable, class changes, and assignment deadlines.')}
    <div class="row filters">${button('Timetable', 'academic', 'timetable', academic === 'timetable')}${button('Academic announcements', 'academic', 'announcements', academic === 'announcements')}<button type="button" class="button" data-open="profile">Edit cohort</button></div>
    ${academic === 'announcements' ? `<div class="stack">${cards(visiblePosts().filter((post) => post.category === 'Academic'))}</div>` : `
      <section class="card">
        <div class="section-bar">
          <div><h2>${week ? 'Weekly timetable' : `${day} timetable`}</h2><p class="muted">${cohortText()}</p></div>
          <div class="row">${button('Daily', 'week', 'daily', !week)}${button('Weekly', 'week', 'weekly', week)}</div>
        </div>
        ${week ? `<div class="two">${dayNames.map((value) => `<div class="card"><h3>${value}</h3>${timetable(schedule.filter((item) => item.day === value))}</div>`).join('')}</div>` : `
          <div class="row filters">${dayNames.map((value) => button(value.slice(0, 3), 'day', value, value === day)).join('')}</div>
          ${timetable(schedule.filter((item) => item.day === day))}`}
      </section>`}`;
}

function explore() {
  const filters = ['All', 'For you', ...categories.slice(2)];
  const list = visiblePosts().filter((post) => categories.slice(2).includes(post.category) && (category === 'All' || (category === 'For you' ? personalized(post) : post.category === category)));
  return `${title('Campus discovery', 'Explore Campus', 'Find a club, join a competition, or make time for something new.')}
    <div class="row filters">${filters.map((item) => button(item, 'category', item, item === category)).join('')}</div>
    <div class="two">${cards(list)}</div>`;
}

function interestsView() {
  return `${title('Make it yours', 'My Interests', 'Choose what you’d like to see in the For you feed. Academic updates are always included.')}
    <form data-form="interests" class="stack">
      <div class="two">${topics.map((topic) => `<label class="card interest"><input type="checkbox" name="topics" value="${topic}" ${profile.topics.includes(topic) ? 'checked' : ''}><strong>${topic}</strong></label>`).join('')}</div>
      <div><button class="button primary">Save interests</button></div>
    </form>`;
}

function appearance() {
  return `${title('Settings', 'Appearance', 'Choose how CampusConnect looks on this device.')}
    <fieldset class="appearance-options">
      <legend>Color theme</legend>
      <div class="theme-grid">${themeOptions.map(({ key, name, description }) => `
        <label class="theme-option">
          <span class="theme-preview theme-preview-${key}" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="theme-option-label"><input type="radio" name="appearance-theme" value="${key}" ${(themeOverride ?? 'system') === key ? 'checked' : ''}><strong>${name}</strong></span>
          <span class="muted">${description}</span>
        </label>`).join('')}</div>
    </fieldset>
    <p class="theme-status muted" id="appearance-status" role="status"></p>`;
}

function publisher() {
  const intro = title('Local demo', 'Publisher dashboard', 'Create demo announcements and update class schedules in this browser.');
  if (profile.role !== 'publisher') {
    return `${intro}<div class="card stack"><h2>Try the publisher demo</h2><p class="muted">Switch to the demo publisher profile to try posting. This static version does not authenticate staff or share posts with other users.</p><div><button type="button" class="button primary" data-open="profile">Switch demo profile</button></div></div>`;
  }
  return `${intro}
    <div class="row filters"><button type="button" class="button primary" data-edit-post="">New announcement</button><button type="button" class="button" data-edit-class="">Add class</button></div>
    <div class="two">
      <section class="stack"><h2>Announcements</h2>${posts.map((post) => `<article class="card"><h3>${escapeHTML(post.title)}</h3><div class="row"><button type="button" class="text-button" data-edit-post="${escapeHTML(post.id)}">Edit</button><button type="button" class="text-button" data-remove-post="${escapeHTML(post.id)}">Delete</button></div></article>`).join('')}</section>
      <section class="stack"><h2>Classes</h2>${classes.map((item) => `<article class="card"><h3>${escapeHTML(item.subject)}</h3><p class="muted">${escapeHTML(item.day)} · ${escapeHTML(item.start)} · ${escapeHTML(item.room)}</p><button type="button" class="text-button" data-edit-class="${escapeHTML(item.id)}">Edit class</button></article>`).join('')}</section>
    </div>`;
}

const views = { home, academics, explore, interests: interestsView, appearance, publisher };

function render() {
  const page = location.hash.slice(1);
  view = Object.hasOwn(views, page) ? page : 'home';
  for (const nav of document.querySelectorAll('[data-nav]')) {
    if (nav.dataset.nav === view) {
      nav.setAttribute('aria-current', 'page');
      $('#location').textContent = nav.textContent;
    } else {
      nav.removeAttribute('aria-current');
    }
  }
  const unread = alerts().filter((post) => !readAlerts.includes(alertID(post))).length;
  $('#alerts-button').textContent = unread ? `Alerts (${unread})` : 'Alerts';
  $('#profile-button').textContent = profile.role === 'publisher' ? 'Demo publisher' : 'Demo profile';
  main.innerHTML = `${note ? `<p class="notice" role="status">${escapeHTML(note)}</p>` : ''}${views[view]()}`;
  if (view === 'appearance') renderTheme();
}

function setMenu(open) {
  $('#sidebar').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', String(open));
  document.documentElement.style.setProperty('--header-height', `${$('.topbar').offsetHeight}px`);
}

function show(heading, html) {
  $('#dialog-title').textContent = heading;
  $('#dialog-content').innerHTML = html;
  if (!dialog.open) dialog.showModal();
  (dialog.querySelector('[autofocus]') ?? dialog.querySelector('[data-close]')).focus();
}

const input = (name, label, value = '', type = 'text', required = false) => `<label>${label}<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${required ? 'required' : ''}></label>`;
const select = (name, label, values, value, any = false) => `<label>${label}<select name="${name}">${any ? '<option value="">All</option>' : ''}${values.map((item) => `<option value="${escapeHTML(item)}" ${item === value ? 'selected' : ''}>${escapeHTML(item)}</option>`).join('')}</select></label>`;
const cohortForm = (record, any = false) => `<div class="three">${Object.entries(cohortOptions).map(([key, values]) => select(key, key[0].toUpperCase() + key.slice(1), values, record[key], any)).join('')}</div>`;
const save = (label) => `<div><button class="button primary" type="submit">${label}</button></div>`;

function showPost(post) {
  if (post.priority && !readAlerts.includes(alertID(post))) {
    readAlerts.push(alertID(post));
    put('read', readAlerts);
    const unread = alerts().filter((item) => !readAlerts.includes(alertID(item))).length;
    $('#alerts-button').textContent = unread ? `Alerts (${unread})` : 'Alerts';
  }

  const poster = /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(post.poster ?? '') ? post.poster : '';
  const link = httpsURL(post.link);
  show(post.title, `
    <div class="stack">
      ${poster ? `<img class="poster" src="${poster}" alt="Event poster">` : ''}
      <p class="row">${chip(post.category)} ${chip('Local demo')}</p>
      <p class="muted">${escapeHTML(post.publisher)}</p>
      <p class="detail-copy">${escapeHTML(post.body)}</p>
      ${post.venue ? `<p>Venue: ${escapeHTML(post.venue)}</p>` : ''}
      ${post.event ? `<p>Event: ${escapeHTML(shortDate(post.event))}</p>` : ''}
      ${post.deadline ? `<p>Deadline: ${escapeHTML(shortDate(post.deadline))}</p>` : ''}
      ${link ? `<div><a class="button primary" href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">${post.id === 'robotics' ? 'Open demo registration link' : 'Open registration link'}</a></div>` : ''}
    </div>`);
}

function openDialog(name) {
  if (name === 'profile') show('Demo profile', `
    <form class="stack" data-form="profile">
      <p class="muted">This is a local prototype. Choose a demo role rather than entering a password or real college email.</p>
      ${input('name', 'Display name', profile.name, 'text', true)}
      ${select('role', 'Demo role', ['student', 'publisher'], profile.role)}
      ${cohortForm(profile)}
      ${save('Apply demo profile')}
    </form>`);
  if (name === 'alerts') show('Academic alerts', `<div class="stack">${cards(alerts())}${alerts().length ? '<div><button class="button" type="button" data-mark>Mark all read</button></div>' : ''}</div>`);
  if (name === 'search') show('Search campus updates', `<div class="stack"><label>Search announcements<input type="search" id="search" placeholder="Try robotics or assignment" autofocus></label><div class="stack" id="results">${cards(visiblePosts().slice(0, 8))}</div></div>`);
  if (name === 'files') show('Download the frontend files', `<div class="file-list">${['index.html', 'styles.css', 'app.js', 'campus-hero.webp', 'campus-mark.svg'].map((file) => `<a href="${file}" download>${file}</a>`).join('')}</div><p class="muted">Save all five files in one folder and open index.html. No build step required.</p>`);
}

function editPost(id) {
  const post = posts.find((item) => item.id === id) ?? {};
  show(id ? 'Edit announcement' : 'New announcement', `
    <form class="stack" data-form="post">
      <input type="hidden" name="id" value="${escapeHTML(id)}">
      ${input('title', 'Title', post.title, 'text', true)}
      <label>Message<textarea name="body" required>${escapeHTML(post.body)}</textarea></label>
      <div class="two">${select('category', 'Category', categories, post.category)}${select('kind', 'Notice type', noticeTypes, post.kind)}</div>
      ${cohortForm(post, true)}
      ${input('venue', 'Venue', post.venue)}
      <div class="two">${input('event', 'Event date', post.event, 'date')}${input('deadline', 'Deadline', post.deadline, 'date')}</div>
      ${input('link', 'Registration link (HTTPS)', post.link, 'url')}
      <label>Poster (PNG, JPEG or WebP, up to 600 KB)<input type="file" name="poster" accept="image/png,image/jpeg,image/webp"></label>
      <div class="row">${topics.map((topic) => `<label class="interest"><input type="checkbox" name="topics" value="${topic}" ${post.topics?.includes(topic) ? 'checked' : ''}>${topic}</label>`).join('')}</div>
      <label class="interest"><input type="checkbox" name="priority" ${post.priority ? 'checked' : ''}>Priority academic alert</label>
      <p id="form-error" role="alert"></p>
      ${save('Save announcement')}
    </form>`);
}

function editClass(id) {
  const item = classes.find((entry) => entry.id === id) ?? profile;
  show(id ? 'Edit class' : 'Add class', `
    <form class="stack" data-form="class">
      <input type="hidden" name="id" value="${escapeHTML(id)}">
      ${input('subject', 'Subject', item.subject, 'text', true)}
      ${input('faculty', 'Faculty', item.faculty, 'text', true)}
      ${input('room', 'Classroom', item.room, 'text', true)}
      ${cohortForm(item)}
      <div class="three">${select('day', 'Weekday', dayNames, item.day ?? today())}${input('start', 'Start time', item.start, 'time', true)}${input('end', 'End time', item.end, 'time', true)}</div>
      <div class="two">${select('kind', 'Type', ['Lecture', 'Lab', 'Tutorial'], item.kind)}${select('status', 'Status', ['Scheduled', 'Room changed', 'Cancelled', 'Rescheduled'], item.status)}</div>
      <p id="form-error" role="alert"></p>
      ${save('Save class')}
    </form>`);
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('button, a');
  if (!target) return;
  const data = target.dataset;

  if (target.id === 'menu') setMenu(target.getAttribute('aria-expanded') !== 'true');
  if (target.matches('[data-nav]') || target.matches('.brand')) setMenu(false);
  if (data.close !== undefined) dialog.close();
  if (data.open) openDialog(data.open);
  if (data.post) {
    const post = posts.find((item) => item.id === data.post);
    if (post) showPost(post);
  }
  if (data.mark !== undefined) {
    readAlerts = [...new Set([...readAlerts, ...alerts().map(alertID)])];
    put('read', readAlerts);
    dialog.close();
    render();
    $('#alerts-button').focus();
  }
  if (data.editPost !== undefined && profile.role === 'publisher') editPost(data.editPost);
  if (data.editClass !== undefined && profile.role === 'publisher') editClass(data.editClass);
  if (data.removePost && profile.role === 'publisher') {
    show('Delete this demo announcement?', `<form class="stack" data-form="delete"><input type="hidden" name="id" value="${escapeHTML(data.removePost)}"><p>This only changes data in this browser.</p>${save('Delete announcement')}</form>`);
  }

  const toggles = {
    feed: (value) => feed = value,
    day: (value) => day = value,
    week: (value) => week = value === 'weekly',
    category: (value) => category = value,
    academic: (value) => academic = value
  };
  for (const [key, selectValue] of Object.entries(toggles)) {
    if (data[key]) {
      selectValue(data[key]);
      note = '';
      render();
      main.querySelector(`button[data-${key}="${CSS.escape(data[key])}"]`)?.focus();
    }
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id !== 'search') return;
  const filter = event.target.value.trim().toLowerCase();
  $('#results').innerHTML = cards(visiblePosts().filter((post) => `${post.title} ${post.body} ${post.category}`.toLowerCase().includes(filter)).slice(0, 8));
});

document.addEventListener('submit', async (event) => {
  const type = event.target.dataset.form;
  if (!type) return;
  event.preventDefault();

  const form = new FormData(event.target);
  const data = Object.fromEntries(form);
  const persist = (key, value, message) => {
    note = put(key, value) ? message : `${message} Browser storage is unavailable, so this change will only last until refresh.`;
  };

  if (type === 'profile') {
    profile = { ...profile, ...data, name: data.name.trim().slice(0, 60) || 'Student' };
    persist('profile', profile, 'Demo profile updated.');
  }
  if (type === 'interests') {
    profile.topics = form.getAll('topics');
    feed = 'personal';
    persist('profile', profile, 'Interests saved for this browser.');
  }
  if (['post', 'class', 'delete'].includes(type) && profile.role !== 'publisher') return;
  if (type === 'delete') {
    posts = posts.filter((post) => post.id !== data.id);
    persist('posts', posts, 'Demo announcement deleted.');
  }
  if (type === 'post') {
    if (data.link && !httpsURL(data.link)) {
      $('#form-error').textContent = 'Use a valid HTTPS registration link.';
      return;
    }
    const existing = posts.find((post) => post.id === data.id);
    let poster = existing?.poster;
    if (data.poster.size) {
      if (data.poster.size > 600000 || !['image/png', 'image/jpeg', 'image/webp'].includes(data.poster.type)) {
        $('#form-error').textContent = 'Choose a PNG, JPEG, or WebP file under 600 KB.';
        return;
      }
      try {
        poster = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(data.poster);
        });
      } catch {
        $('#form-error').textContent = 'Could not read the poster image.';
        return;
      }
    }
    const post = {
      ...data,
      title: data.title.trim().slice(0, 160),
      body: data.body.trim().slice(0, 5000),
      id: data.id || uid(),
      publisher: existing?.publisher ?? 'Demo publisher',
      updated: Date.now(),
      topics: form.getAll('topics'),
      priority: form.has('priority'),
      poster
    };
    if (!post.title || !post.body) {
      $('#form-error').textContent = 'Enter a title and message.';
      return;
    }
    posts = [post, ...posts.filter((item) => item.id !== post.id)];
    persist('posts', posts, 'Demo announcement saved.');
  }
  if (type === 'class') {
    if (data.start >= data.end) {
      $('#form-error').textContent = 'End time must be after start time.';
      return;
    }
    const old = classes.find((item) => item.id === data.id);
    const item = { ...data, id: data.id || uid() };
    classes = [...classes.filter((row) => row.id !== item.id), item];
    persist('classes', classes, 'Class schedule saved.');
    if (item.status !== 'Scheduled' && (old?.status !== item.status || old?.room !== item.room || old?.start !== item.start)) {
      const change = {
        id: `change-${item.id}`,
        title: `${item.subject}: ${item.status}`,
        category: 'Academic',
        kind: item.status,
        publisher: 'Demo publisher',
        branch: item.branch,
        semester: item.semester,
        section: item.section,
        body: `${item.day} · ${item.start} · ${item.room}`,
        priority: true,
        updated: Date.now()
      };
      posts = [change, ...posts.filter((post) => post.id !== change.id)];
      put('posts', posts);
    }
  }

  if (dialog.open) dialog.close();
  if (type === 'interests' && location.hash !== '#home') location.hash = 'home';
  else render();
  main.focus();
});

window.addEventListener('hashchange', () => {
  setMenu(false);
  render();
  window.scrollTo(0, 0);
  main.focus();
});

window.addEventListener('resize', () => {
  if (innerWidth > 950) setMenu(false);
});

render();
