const panel = document.querySelector('#panel');
const session = document.querySelector('#session');
const notice = document.querySelector('#notice');
const labels = { 'source-check': 'Source reconciliation', 'draft-check': 'Draft verification' };
const days = { '2026-12-18': '18 Dec 2026', '2026-12-19': '19 Dec 2026' };
const options = values => Object.entries(values).map(([v,l]) => `<option value="${v}">${l}</option>`).join('');
let user, generation = 0;

async function call(path, data = {}, token = user?.id) {
  const res = await fetch('/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(data), keepalive: path === 'logout'
  });
  if (!res.ok) throw new Error('Denied');
  return res.json();
}

function screen(title, detail, content, step = 'Practice review') {
  panel.innerHTML = `<div class="eyebrow">${step}</div><h1 id="heading" tabindex="-1">${title}</h1><p>${detail}</p>${content}`;
  panel.querySelector('h1').focus();
}
function reset(message = '') {
  generation++;
  const token = user?.id;
  user = null;
  session.replaceChildren();
  notice.textContent = message;
  screen('Sign in to the pilot', 'Use the test ID and PIN from your local fixture.', `
    <form id="login" autocomplete="off">
      <label>Test ID<input name="code" required maxlength="3" pattern="p[0-9]{2}" autocapitalize="off" spellcheck="false" placeholder="p00"></label>
      <label>Test PIN<input type="password" name="pin" required inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="off"></label>
      <button>Sign in</button>
    </form>`);
  if (token) call('logout', {}, token).catch(() => {
    if (!user) notice.textContent = 'Local screen cleared. Could not confirm sign-out with the server.';
  });
}

function render(row) {
  const learner = user.role === 'learner';
  session.innerHTML = `<b>${learner ? 'Learner' : 'Assigned reviewer'}</b><button type="button" class="quiet" id="exit">Sign out</button>`;
  if (!row && learner) {
    screen('Save a practice record', 'Choose the task you completed and its date. Your reviewer can see it only after you submit.', `
      <form id="draft">
        <label>Task<select name="category">${options(labels)}</select></label>
        <label>Practice date<select name="day">${options(days)}</select></label>
        <button>Save draft</button>
      </form>`, 'Step 1 of 3 · Record');
    return;
  }
  const summary = `<dl><dt>Task</dt><dd>${labels[row.category]}</dd><dt>Practice date</dt><dd>${days[row.day]}</dd><dt>Rubric</dt><dd>v1</dd></dl>`;
  if (row.state === 'draft' && learner) {
    screen('Draft saved', 'Check the details. You cannot edit this record after submission.', summary +
      '<form id="submit"><button>Submit for review</button></form>', 'Step 2 of 3 · Submit');
  } else if (row.state === 'pending' && learner) {
    screen('Pending review', 'Your assigned reviewer can now open this record. No level has been confirmed.', summary +
      '<form id="check"><button>Check for decision</button></form>', 'Step 3 of 3 · Review');
  } else if (row.state === 'pending') {
    screen('Confirm a decision', 'Use the level from the synthetic review exercise. The decision is final for this pilot.', summary + `
      <form id="confirm"><label>Observed level<select name="level" required>
        <option value="">Choose a level</option>${[1,2,3,4,5].map(n => `<option value="${n}">Level ${n}</option>`).join('')}
      </select></label><button>Confirm decision</button></form>`, 'Pending review');
  } else if (row.state === 'reviewed' && row.decision === 'confirmed' && Number.isInteger(row.level)) {
    screen('Decision confirmed', 'The assigned reviewer confirmed this practice record.', summary +
      `<dl><dt>Reviewed level</dt><dd>${row.level} / 5</dd></dl>`, 'Reviewed');
  } else throw new Error('Unavailable');
  panel.querySelector('form')?.addEventListener('submit', e => {
    e.preventDefault();
    const form = e.currentTarget;
    handle(form, async () => {
      if (form.id === 'submit') await call('write', { ...row, state: 'pending' });
      if (form.id === 'confirm') await call('write', { ...row, state: 'reviewed',
        decision: 'confirmed', level: Number(form.elements.level.value) });
    });
  });
}
async function handle(form, action) {
  const version = generation;
  const button = form.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  notice.textContent = '';
  try {
    await action();
    if (version !== generation) return;
    const row = await call('read');
    if (version !== generation) return;
    render(row);
    if (form.id === 'check' && row.state === 'pending') notice.textContent = 'Still waiting for review.';
  } catch {
    if (version === generation) reset('Unable to open this record. Check your test access and try again.');
  }
}

panel.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  if (form.id === 'login') {
    const version = generation;
    handle(form, async () => {
      const result = await call('login', data);
      if (version !== generation) return call('logout', {}, result.id);
      user = result;
    });
  }
  if (form.id === 'draft') handle(form, () => call('write', { ...data, rubric: 'v1', state: 'draft' }));
});
session.addEventListener('click', e => { if (e.target.id === 'exit') reset('Signed out.'); });
window.addEventListener('pagehide', () => reset());
reset();
