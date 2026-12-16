import test from 'node:test'
import assert from 'node:assert/strict'
import {schedule} from './schedule.mjs'

test('out-of-order join waits for the slower branch', () => {
  const {duration, order} = schedule('Ship,1,QA,Docs\nQA,4,API\nDocs,2,API\nAPI,3')
  assert.equal(duration, 8)
  assert.deepEqual(order.map(t => t.slack), [0,0,2,0])
})
test('float propagates across disconnected chains', () => {
  assert.deepEqual(schedule('A,2\nB,1,A\nC,6').order.map(t => t.slack), [3,3,0])
})
test('both equal paths are critical', () => {
  assert.ok(schedule('A,2\nB,2\nC,1,A,B').order.every(t => !t.slack))
})
for (const input of ['', 'A,0', 'A,2.5', 'A,1,B', 'A,1\nA,2', 'A,2,B\nB,1,A']) {
  test('reject ' + JSON.stringify(input), () => assert.throws(() => schedule(input)))
}

test('report only the cycle and reject duplicate edges', () => {
  assert.throws(() => schedule('C,1,A\nA,1,B\nB,1,A'), /Cycle: A → B → A/)
  assert.throws(() => schedule('A,1\nB,2,A,A'), /repeated dependency/)
})
