import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBookSummary } from './summary.js'

test('empty book list', () => {
  assert.deepEqual(calculateBookSummary([], '2026-09-22'), {
    total: 0, reading: 0, completed: 0, overdue: 0,
  })
})

test('today is not overdue and completed is excluded', () => {
  const result = calculateBookSummary([
    { status: 'in_progress', dueDate: '2026-09-22' },
    { status: 'done', dueDate: '2026-09-20' },
    { status: 'in_progress', dueDate: '2026-09-21' },
  ], '2026-09-22')
  assert.deepEqual(result, { total: 3, reading: 2, completed: 1, overdue: 1 })
})