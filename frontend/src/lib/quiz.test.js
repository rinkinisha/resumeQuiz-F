import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { calculateScore } from './quiz.js'

describe('calculateScore', () => {
  const questions = [
    { answer: 'Option A' },
    { answer: 'Option B' },
    { answer: 'Option C' },
  ]

  it('counts correct answers regardless of surrounding whitespace', () => {
    assert.equal(calculateScore(questions, { 0: ' Option A ', 1: 'Option B' }), 2)
  })

  it('does not count missing or incorrect answers', () => {
    assert.equal(calculateScore(questions, { 0: 'Option A', 1: 'Option C' }), 1)
  })
})
