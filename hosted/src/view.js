import { tasks, dates } from './adapter.js';

const options = entries => [...entries].map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
const refresh = '<button id="refresh">Check access</button>';
const verify = '<button id="reveal" class="quiet">Show session UID</button>';
const cancel = '<button type="button" id="cancel" class="quiet">Cancel</button>';

export function mount(api) {
  const panel = document.querySelector('#panel');
  const session = document.querySelector('#session');
  const notice = document.querySelector('#notice');
  let generation = 0;
  let busy = false;
  let attempt;

  function clearPrivateFields() {
    const input = panel.querySelector('#code');
    const uid = panel.querySelector('#uid');
    if (input) input.value = '';
    if (uid) uid.textContent = '';
  }

  function show(title, message, body = '', step = 'Practice review') {
    clearPrivateFields();
    panel.innerHTML = `<div class="eyebrow">${step}</div><h1 id="heading" tabindex="-1">${title}</h1><p>${message}</p>${body}`;
    panel.querySelector('h1').focus();
  }
  if (!api) {
    show('Configuration required', 'This pilot needs verified test app settings. No session has started.');
    return;
  }

  function home() {
    session.replaceChildren();
    show('Start a test session', 'Access requires a separate assignment. Keep this page open. Reloading, signing out or moving to another device ends access to this session.',
      '<button id="start">Start anonymous session</button>');
  }
  function unavailable() {
    show('Access unavailable', 'Check your assignment with the test operator. Only reveal your UID in an approved private test session.', refresh + verify);
  }
  function reveal() {
    if (busy) return;
    try {
      const uid = api.sessionUid();
      show('Verify this tab', 'Share this UID only with the operator in your private test channel. Keep this tab open. Do not take screenshots.', `
        <p class="privateUid">Session UID<code id="uid" translate="no"></code></p>
        <form id="ticket" autocomplete="off">
          <label>One-time code<input id="code" type="password" autocomplete="off" autocapitalize="none"
            spellcheck="false" required></label>
          <button>Confirm session</button>
        </form>` + cancel, 'Private check');
      panel.querySelector('#uid').textContent = uid;
    } catch { unavailable(); }
  }
  function cancelCheck() {
    ++generation;
    attempt?.abort();
    attempt = undefined;
    busy = false;
    show('Check cancelled', 'Tell the operator to discard this attempt. No access was granted by this check.', refresh);
  }
  async function verifyTab() {
    if (busy) return;
    busy = true;
    const version = ++generation;
    attempt = new AbortController();
    const request = api.confirmSession(panel.querySelector('#code').value, attempt.signal);
    show('Checking session', 'Keep this tab open.', cancel, 'Private check');
    try {
      await request;
      if (version === generation) show('Session confirmed',
        'This check grants no access. Keep the tab open while the operator checks the ticket.', refresh);
    } catch {
      if (version === generation) show('Session not confirmed',
        'Stop and ask the operator to discard this attempt. No access was granted by this check.', refresh);
    } finally {
      if (version === generation) { attempt = undefined; busy = false; }
    }
  }
  function toolbar(role) {
    session.innerHTML = (role ? `<b>${role === 'learner' ? 'Learner' : 'Assigned reviewer'}</b>` : '') +
      '<button id="exit" class="quiet">Sign out</button>';
  }
  function render({ role, data }) {
    toolbar(role);
    if (!data) {
      show('Save a practice record', 'Choose a task and date. The reviewer can open it once you submit.', `
        <form id="draft">
          <label>Task<select name="category">${options(tasks)}</select></label>
          <label>Practice date<select name="day">${options(dates)}</select></label>
          <button>Save draft</button>
        </form>`, 'Step 1 of 3 · Record');
      return;
    }
    const detail = `<dl><dt>Task</dt><dd>${tasks.get(data.category)}</dd><dt>Practice date</dt>
      <dd>${dates.get(data.day)}</dd><dt>Rubric</dt><dd>v1</dd></dl>`;
    if (data.state === 'draft') {
      show('Draft saved', 'Check the details before submitting.', detail +
        '<button id="submit">Submit for review</button>', 'Step 2 of 3 · Submit');
    } else if (data.state === 'reviewed') {
      show('Decision confirmed', 'The assigned reviewer confirmed this practice record.', detail +
        `<dl><dt>Reviewed level</dt><dd>${data.level} / 5</dd></dl><button id="refresh">Refresh record</button>`, 'Reviewed');
    } else if (role === 'learner') {
      show('Pending review', 'No level has been confirmed. Keep this page open to check for a decision.', detail +
        '<button id="refresh">Check for decision</button>', 'Step 3 of 3 · Review');
    } else {
      show('Confirm a decision', 'Choose the level from the synthetic exercise. Confirmation is final.', detail +
        `<form id="review"><label>Observed level<select name="level" required><option value="">Choose a level</option>
          ${options([1,2,3,4,5].map(i => [i, 'Level ' + i]))}</select></label><button>Confirm decision</button></form>`,
        'Pending review');
    }
  }

  async function perform(action, starting = false) {
    if (busy) return;
    busy = true;
    const version = generation;
    notice.textContent = '';
    panel.setAttribute('aria-busy','true');
    panel.replaceChildren();
    session.replaceChildren();
    if (!starting) toolbar();
    notice.textContent = starting ? 'Starting session…' : 'Checking access…';
    let connected = !starting;
    try {
      await action();
      if (generation !== version) return;
      connected = true;
      toolbar();
      const current = await api.read();
      if (generation === version) render(current);
    } catch {
      if (generation !== version) return;
      if (connected) {
        toolbar();
        unavailable();
      } else {
        home();
        notice.textContent = 'The session could not start. Try again later.';
      }
    } finally {
      if (generation === version) {
        if (connected) notice.textContent = '';
        busy = false;
        panel.removeAttribute('aria-busy');
      }
    }
  }
  async function leave() {
    attempt?.abort();
    attempt = undefined;
    const version = ++generation;
    busy = false;
    panel.removeAttribute('aria-busy');
    home();
    notice.textContent = 'Session cleared.';
    try { await api.close(); } catch {
      if (generation === version) notice.textContent = 'Screen cleared. Close this tab to end the session.';
    }
  }
  panel.addEventListener('click', event => {
    if (event.target.id === 'reveal') reveal();
    if (event.target.id === 'cancel') cancelCheck();
    if (event.target.id === 'start') perform(api.start, true);
    if (event.target.id === 'refresh') perform(() => {});
    if (event.target.id === 'submit') perform(api.submit);
  });
  panel.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === 'ticket') return verifyTab();
    const values = new FormData(form);
    if (form.id === 'draft') perform(() => api.save(values.get('category'), values.get('day')));
    if (form.id === 'review') perform(() => api.confirm(Number(values.get('level'))));
  });
  session.addEventListener('click', event => { if (event.target.id === 'exit') leave(); });
  window.addEventListener('pagehide', leave);
  home();
}
