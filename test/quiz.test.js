import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { EXAM_COUNTS, LETTERS, TOPICS, addResult, eligibleQuestions, getClock, getTopicResults, makeResult, selectQuestions } from '../src/quiz.js'

const bank = TOPICS.flatMap(topic => JSON.parse(readFileSync(new URL(`../src/data/${topic.id}.json`, import.meta.url))))
const at = 100_000
const sessionWith = (questions, mode = 'exam') => ({ id: 'sessão-1', mode, questions, startedAt: at, deadline: at + 60_000 })
const deterministic = () => .15

test('todos os modos de frequência respeitam o número de perguntas e não repetem identificadores', () => {
  for (const count of EXAM_COUNTS) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const questions = selectQuestions(bank, count, 'exam', {})
      assert.equal(questions.length, count)
      assert.equal(new Set(questions.map(question => question.id)).size, count)
    }
  }
})

test('o baralhamento das opções conserva a resposta correta em toda a base', () => {
  const questions = selectQuestions(bank, bank.length, 'exam', {}, deterministic)
  const original = new Map(bank.map(question => [question.id, question]))
  const selected = {}
  for (const question of questions) {
    const record = original.get(question.id)
    assert.deepEqual([...question.optionOrder].sort(), LETTERS)
    const index = question.optionOrder.findIndex(letter => question.options[letter] === record.options[record.answer])
    assert.notEqual(index, -1)
    selected[question.id] = question.optionOrder[index]
  }
  const result = makeResult(sessionWith(questions), selected, at + 4000)
  assert.equal(result.correct, bank.length)
  assert.equal(result.grade, 20)
})

test('classificação e estatísticas incluem perguntas por responder no denominador', () => {
  const questions = selectQuestions(bank, 10, 'exam', {}, deterministic)
  const answers = Object.fromEntries(questions.slice(0, 7).map(question => [question.id, question.answer]))
  const wrong = questions[7]
  answers[wrong.id] = LETTERS.find(letter => letter !== wrong.answer)
  const session = sessionWith(questions)
  const result = makeResult(session, answers, at + 9000)
  assert.equal(result.correct, 7)
  assert.equal(result.wrong, 1)
  assert.equal(result.blank, 2)
  assert.equal(result.grade, 14)
  assert.equal(result.elapsedSeconds, 9)
  assert.equal(Object.values(getTopicResults([result])).reduce((sum, topic) => sum + topic.total, 0), 10)
  assert.equal(makeResult(session, {}, at).grade, 0)
})

test('filtros de tema, dificuldade e respostas erradas aplicam-se em conjunto', () => {
  const config = { mode: 'review', topics: ['css'], difficulty: 'dificil' }
  const match = bank.find(q => q.topic === 'css' && q.difficulty === 'dificil')
  const otherDifficulty = bank.find(q => q.topic === 'css' && q.difficulty === 'facil')
  const otherTopic = bank.find(q => q.topic === 'javascript' && q.difficulty === 'dificil')
  assert.deepEqual(eligibleQuestions(bank, config, [match.id, otherDifficulty.id, otherTopic.id]), [match])
})

test('a revisão prioriza a menor taxa acumulada e permite remover uma resposta recuperada', () => {
  const web = bank.find(question => question.topic === 'web')
  const css = bank.find(question => question.topic === 'css')
  const initial = { history: [], wrongIds: [web.id] }
  const questions = selectQuestions([web, css], 2, 'review', {
    web: { correct: 7, total: 10 },
    css: { correct: 4, total: 10 },
  }, deterministic)
  assert.deepEqual(questions.map(q => q.id), [css.id, web.id])
  const wrong = LETTERS.find(letter => letter !== css.answer)
  const result = makeResult(sessionWith(questions, 'review'), { [web.id]: web.answer, [css.id]: wrong }, at + 2000)
  const saved = addResult(initial, result)
  assert.deepEqual(saved.wrongIds, [css.id])
  assert.equal(addResult(saved, result).history.length, 1)
  const skipped = { ...result, id: 'sessão-2', responses: [{ id: css.id, status: 'blank' }] }
  assert.deepEqual(addResult(saved, skipped).wrongIds, [css.id])
})

test('o relógio não desconta duas vezes nem avança depois do prazo', () => {
  const session = sessionWith([])
  assert.deepEqual(getClock(session, at + 1500), { elapsed: 1, remaining: 59, expired: false })
  assert.deepEqual(getClock(session, at + 60_000), { elapsed: 60, remaining: 0, expired: true })
  assert.deepEqual(getClock(session, at + 90_000), { elapsed: 60, remaining: 0, expired: true })
  assert.deepEqual(getClock({ ...session, deadline: null }, at + 90_000), { elapsed: 90, remaining: null, expired: false })
})
