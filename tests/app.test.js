// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const PRACTICE = require('../practice.js');
const handler = require('../api/feedback.js');

const source = fs.readFileSync(path.join(__dirname, '../data.js'), 'utf8');
const { ROLES, QUESTIONS, RETEST, CONTENT } = new Function(`${source}; return { ROLES, QUESTIONS, RETEST, CONTENT };`)();

test('every skill in every course has questions, resources and practice', () => {
  for (const role of Object.values(ROLES)) for (const { id } of role.skills) {
    for (const tier of ['t1', 't2', 't3']) assert.strictEqual(new Set(QUESTIONS[id][tier].o).size, 4, `${id} ${tier}`);
    assert.strictEqual(RETEST[id].length, 6, id);
    for (const [, ...options] of RETEST[id]) assert.strictEqual(new Set(options).size, 4, id);
    assert.ok(CONTENT[id].every(c => c.url.startsWith('https://')), id);
    assert.strictEqual(PRACTICE[id].rubric.length, 3, id);
  }
});

async function call(body, { method = 'POST', reply } = {}) {
  const out = {};
  const res = { status(code) { out.status = code; return this; }, json(data) { out.data = data; return this; } };
  if (reply !== undefined) global.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: reply } }] }) });
  await handler({ method, body }, res);
  return out;
}
const good = { skillId: 'sql', answer: 'The join repeats each customer once per order.' };

test('feedback endpoint', async t => {
  await t.test('says when it is not configured', async () => {
    delete process.env.AI_API_KEY;
    assert.strictEqual((await call(good)).status, 503);
  });
  Object.assign(process.env, { AI_API_KEY: 'test', AI_BASE_URL: 'https://example.invalid/v1', AI_MODEL: 'test' });
  await t.test('rejects bad input', async () => {
    assert.strictEqual((await call(good, { method: 'GET' })).status, 405);
    assert.strictEqual((await call({ skillId: 'constructor', answer: good.answer })).status, 400);
    assert.strictEqual((await call({ skillId: 'sql', answer: 'x'.repeat(2001) })).status, 400);
  });
  await t.test('returns a graded reply', async () => {
    const out = await call(good, { reply: '```json\n{"met":[true,false,false],"feedback":"Good start.","nextStep":"Try EXISTS."}\n```' });
    assert.strictEqual(out.status, 200);
    assert.deepStrictEqual(out.data.met, [true, false, false]);
  });
  await t.test('handles an unusable reply', async () => {
    assert.strictEqual((await call(good, { reply: 'no json here' })).status, 502);
  });
});
