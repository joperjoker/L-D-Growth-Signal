'use strict';
const assert = require('node:assert/strict');

// Synthetic text, a fixed clock, local matching rules, and in-memory storage.
// Exercise the app's handlers, not a second implementation of the scoring logic.
module.exports = async function syntheticAcceptance({ run, nodes, context, element, snapshot, setPage }) {
  const verificationGoal = 'Verify the AI total against the source register';
  const unsupportedGoal = 'Protect privacy and apply safeguards to the work';
  const draftQuote = 'I checked the AI output against the original register and recalculated the total as 19.';
  const revisedQuote = 'I checked the AI output against the original register and recalculated the total as 21.';
  const revisionFeedback = 'Recalculate using both batches in the source register.';
  const fields = values => {
    for (const [key, value] of Object.entries(values)) {
      nodes[key] = { ...element(), value: String(value), checkValidity: () => true };
    }
  };
  const clearRatings = () => {
    for (let i = 0; i < 5; i++) {
      delete nodes[`score${i}`];
      delete nodes[`quote${i}`];
    }
  };
  nodes.editor.querySelectorAll = () => [];
  nodes.editor.querySelector = () => ({ ...element(), after() {} });
  Object.assign(nodes, {
    error: element(), fileMsg: element(), files: { ...element(), value: '' }, analysisStatus: element(), previewScore: element(),
    applied: { checked: false }, verified: { checked: false },
    ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`difference${i}`, element()])),
  });
  let now = '2026-12-18T05:00:00Z';
  context.Date = class extends Date { constructor(...args) { super(...(args.length ? args : [now])); } };
  context.AbortController = AbortController;
  let id = 0;
  context.crypto = { randomUUID: () => `synthetic-acceptance-${++id}` };
  run('state=fresh();state.ai=false;range="all"');
  setPage('#learner');
  const reviews = () => run("summary([state.profiles[0]],'2026-11-02','2026-12-20').events.length");
  const baseline = reviews();
  const stored = () => JSON.parse(snapshot()).profiles[0];
  const project = () => stored().projects.find(p => p.id === 'synthetic-acceptance-2');
  const importText = async (name, text) => {
    fields({ raw: '', name: '', fileMsg: '', error: '', day: now.slice(0, 10), related: '', quality: '' });
    nodes.files.files = [{ name, size: Buffer.byteLength(text), text: async () => text }];
    await nodes.files.onchange();
  };

  // Extract and save the course; a course alone awards no points.
  run('startFlow(true)');
  await importText('synthetic-course.txt', `Course: Synthetic register checks\nObjectives:\n- ${verificationGoal}\n- ${unsupportedGoal}`);
  await run('analyse()');
  assert.equal(run('flow.result.objectives'), `${verificationGoal}\n${unsupportedGoal}`);
  assert.equal(run('flow.files'), 'synthetic-course.txt');
  fields({ name: 'Synthetic register checks', objectives: run('flow.result.objectives'), outline: '', materials: '' });
  run('complete()');
  assert.deepEqual(stored().courses.find(c => c.id === 'synthetic-acceptance-1').goals, [verificationGoal, unsupportedGoal]);
  assert.equal(reviews(), baseline);

  async function submit(quote, revision = false) {
    clearRatings();
    run(`startFlow(false,${revision ? 'projects.find(p=>p.id==="synthetic-acceptance-2")' : 'null'})`);
    if (revision) {
      assert(nodes.editor.innerHTML.includes(revisionFeedback));
      fields({ raw: quote, name: 'Synthetic batch check', day: now.slice(0, 10), related: 'synthetic-acceptance-1', quality: '' });
    } else {
      // A second sentence prevents a citation that merely copies the entire file from passing.
      await importText('synthetic-work.txt', `${quote}\n\nNotes for the next class.`);
      fields({ name: 'Synthetic batch check', related: 'synthetic-acceptance-1' });
    }
    await run('analyse()');
    assert.equal(run('flow.result[2].quote'), quote, 'Match the exact passage rather than the entire file');
    assert.equal(run('flow.result[2].score'), 4);
    assert.equal(run('flow.result[3].score'), null);
    assert.equal(run('flow.result[3].quote'), '');
    const html = nodes.editor.innerHTML;
    assert(html.includes(`“${quote}”`), 'The extracted verification objective must show the citation');
    assert(html.includes(`<p>${unsupportedGoal}</p><small>No clear match in this work sample.</small>`));
    for (const [i, m] of run('flow.result').entries()) fields({ [`score${i}`]: m.score ?? '', [`quote${i}`]: m.quote });
    run('complete(true)');
    assert.equal(project().status, 'In review');
    assert.equal(project().matches[2].quote, quote, 'Submission must preserve the citation');
    assert.equal(project().matches[3].score, null);
    assert.equal(reviews(), baseline, 'A submission must not count as a review');
    setPage('#reviews');
    assert.match(nodes.page.innerHTML, /data-action="review:synthetic-acceptance-2"/);
    clearRatings();
    run('showProject("synthetic-acceptance-2",true)');
    const review = nodes.editor.innerHTML;
    assert(review.includes(`“${quote}”`), 'Review must display the submitted citation');
    assert.match(review, /id="score2"/);
    assert.doesNotMatch(review, /id="score3"/);
    assert.match(review, /Responsible AI use<\/b>\s*<b>Unassessed<\/b>\s*<\/div>\s*<p>No supporting excerpt\./);
  }
  await submit(draftQuote);
  assert.equal(project().files, 'synthetic-work.txt');
  fields({ feedback: revisionFeedback });
  run('decision("return","synthetic-acceptance-2")');
  const returned = project();
  assert.equal(returned.status, 'Revision requested');
  assert.equal(returned.feedback, revisionFeedback);
  assert.equal(reviews(), baseline);

  now = '2026-12-19T05:00:00Z';
  setPage('#learner');
  await submit(revisedQuote, true);
  fields({ score2: '4', feedback: 'Both invented batches reconcile to 21.', family: '', difficulty: '', assistance: '' });
  run('decision("confirm","synthetic-acceptance-2")');
  const reviewed = project();
  assert.equal(reviewed.status, 'Reviewed');
  assert.equal(reviewed.matches[2].quote, revisedQuote);
  assert.equal(reviewed.matches[3].score, null);
  assert.equal(reviewed.matches[3].quote, '');
  assert.deepEqual(reviewed.history.map(p => p.status), ['Revision requested', 'In review']);
  const { history, ...firstVersion } = returned;
  assert.deepEqual(reviewed.history[0], firstVersion, 'Revision must preserve the original evidence, dates, scores and feedback');
  assert.equal(reviewed.history[1].matches[2].quote, revisedQuote);
  assert.equal(stored().projects.filter(p => p.id === reviewed.id).length, 1);
  assert.equal(reviews(), baseline + 1, 'Only the confirmed review enters reporting');

  context.acceptanceSnapshot = snapshot();
  run('state=upgradeDemo(JSON.parse(acceptanceSnapshot));render()');
  setPage('#learner');
  run('showProject("synthetic-acceptance-2")');
  assert.match(nodes.editor.innerHTML, /Previous version 1/);
  assert(nodes.editor.innerHTML.includes(draftQuote));
  assert(nodes.editor.innerHTML.includes(revisionFeedback));
  assert(nodes.editor.innerHTML.includes(`“${revisedQuote}”`));
  assert.equal(run('report.events.filter(p=>p.root==="synthetic-acceptance-2").length'), 1);
  console.log('Synthetic acceptance passed: exact citation from extraction to review; missing objective stays unassessed; revision history survives reload.');
};
