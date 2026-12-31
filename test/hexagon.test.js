import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connectAgent, toAgentState } from '../src/agent.js';

test('a runner can finish a task before the run finishes', async () => {
  const states = [];
  const pal = { setState: (state) => states.push(state) };
  async function* events() {
    for (const [index, type] of [
      'run.started', 'agent.tool_call', 'agent.tool_result', 'runner.queued',
      'runner.running', 'runner.review', 'runner.succeeded', 'run.completed', 'stream.end',
    ].entries()) yield { id: String(index + 1), type, data: {} };
  }
  const stop = connectAgent(pal, events());
  await new Promise((resolve) => setImmediate(resolve));
  stop();
  assert.deepEqual(states, [
    'thinking', 'working', 'thinking', 'working', 'working', 'waiting', 'thinking', 'done',
  ]);
});

test('do not put the patch in the bubble or treat a cancelled run as success', () => {
  const data = { text: 'private patch', message: 'internal reason' };
  const event = (type) => toAgentState({ id: '7', type, data });
  assert.deepEqual(event('runner.review'), { state: 'waiting' });
  assert.deepEqual(event('run.failed'), { state: 'error' });
  assert.deepEqual(event('run.cancelled'), { state: 'idle' });
  assert.equal(event('agent.done'), null);
  assert.equal(event('runner.rejected'), null);
  assert.equal(event('runner.failed'), null);
  assert.equal(toAgentState({ type: 'run.started' }), null);
  assert.equal(event('warehouse.pick'), null);
  assert.equal(event('stream.end'), null);
});
