// Loopback-only test fixtures. Neither these bindings nor the fixture logins are served as assets.
export const main = { partition: 'z51', slot: 's79' };
export const other = { partition: 'z51', slot: 's08' };
export const isolated = { partition: 'z94', slot: 's79' };
export const slots = [
  { ...main, learner: 'a71', reviewer: 'a32' },
  { ...other, learner: 'a67', reviewer: 'a45' },
  // Repeat the IDs on purpose. Only the partition distinguishes these grants.
  { ...isolated, learner: 'a71', reviewer: 'a32' }
];

function account(code, pin, actor, role, route, active = true) {
  return { code, pin, actor, role, route, active, email: code + '@example.invalid' };
}
export const fixtures = {
  learner: account('p41', '804196', 'a71', 'learner', main),
  reviewer: account('p62', '751803', 'a32', 'reviewer', main),
  peer: account('p73', '205817', 'a67', 'learner', other),
  unassigned: account('p04', '310694', 'a45', 'reviewer', other),
  remoteLearner: account('p36', '624190', 'a71', 'learner', isolated),
  remoteReviewer: account('p09', '857134', 'a32', 'reviewer', isolated),
  disabled: account('p58', '318502', 'a71', 'learner', main, false),
  unknown: account('p27', '827460', null, null, null, false)
};
export const accounts = Object.values(fixtures);
export const binding = f => ({
  actor: f.actor, role: f.role, partition: f.route.partition, active: f.active
});
export const key = ({partition, slot}) => 'zones/' + partition + '/records/' + slot;
