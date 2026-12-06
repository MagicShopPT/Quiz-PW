import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { EXAM_COUNTS, LETTERS, TOPICS, addResult, eligibleQuestions, getClock, getTopicResults, getWrongQuestionIds, makeResult, selectQuestions } from '../src/quiz.js'

const bank = TOPICS.flatMap(topic => JSON.parse(readFileSync(new URL(`../src/data/${topic.id}.json`, import.meta.url))))
const at = 100_000
const sessionWith = (questions, mode = 'exam') => ({ id: 'sessão-1', mode, questions, startedAt: at, deadline: at + 60_000 })
const deterministic = () => .15
const exam = { mode: 'exam' }
const mistakes = { mode: 'review', reviewMode: 'mistakes' }
const reinforce = { mode: 'review', reviewMode: 'reinforce' }
const general = { mode: 'review', reviewMode: 'general' }
const allTopics = TOPICS.map(topic => topic.id)

test('todos os modos de frequência respeitam o número de perguntas e não repetem identificadores', () => {
  for (const count of EXAM_COUNTS) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const questions = selectQuestions(bank, count, exam, {})
      assert.equal(questions.length, count)
      assert.equal(new Set(questions.map(question => question.id)).size, count)
    }
  }
})

test('o baralhamento das opções conserva a resposta correta em toda a base', () => {
  const questions = selectQuestions(bank, bank.length, exam, {}, deterministic)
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
  const questions = selectQuestions(bank, 10, exam, {}, deterministic)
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
  const config = { ...mistakes, topics: ['css'], difficulty: 'dificil' }
  const match = bank.find(q => q.topic === 'css' && q.difficulty === 'dificil')
  const otherDifficulty = bank.find(q => q.topic === 'css' && q.difficulty === 'facil')
  const otherTopic = bank.find(q => q.topic === 'javascript' && q.difficulty === 'dificil')
  assert.deepEqual(eligibleQuestions(bank, config, [match.id, otherDifficulty.id, otherTopic.id]), [match])
})

test('a revisão prioriza a menor taxa acumulada e permite remover uma resposta recuperada', () => {
  const web = bank.find(question => question.topic === 'web')
  const css = bank.find(question => question.topic === 'css')
  const initial = { history: [], wrongIds: [web.id] }
  const questions = selectQuestions([web, css], 2, mistakes, {
    web: { correct: 7, total: 10 },
    css: { correct: 4, total: 10 },
  }, deterministic)
  assert.deepEqual(questions.map(q => q.id), [css.id, web.id])
  const wrong = LETTERS.find(letter => letter !== css.answer)
  const result = makeResult({ ...sessionWith(questions), ...mistakes }, { [web.id]: web.answer, [css.id]: wrong }, at + 2000)
  const saved = addResult(initial, result)
  assert.deepEqual(saved.wrongIds, [css.id])
  assert.equal(saved.history[0].reviewMode, 'mistakes')
  assert.equal(addResult(saved, result).history.length, 1)
  const skipped = { ...result, id: 'sessão-2', responses: [{ id: css.id, status: 'blank' }] }
  assert.deepEqual(addResult(saved, skipped).wrongIds, [css.id])
})

test('erro corrigido sai da lista pendente e continua disponível a partir do histórico existente', () => {
  const [recovered, pending, skipped] = bank
  const oldResult = { id: 'sessão-antiga', responses: [
    { id: recovered.id, status: 'wrong' },
    { id: pending.id, status: 'wrong' },
    { id: skipped.id, status: 'blank' },
  ] }
  const legacyProfile = { history: [oldResult], wrongIds: [recovered.id, pending.id] }
  const saved = addResult(legacyProfile, { id: 'sessão-nova', responses: [{ id: recovered.id, status: 'correct' }] })
  const config = { ...mistakes, topics: allTopics, difficulty: 'todos' }
  assert.deepEqual(saved.history.slice(1), [oldResult])
  assert.deepEqual(eligibleQuestions(bank, config, saved.wrongIds), [pending])
  assert.deepEqual(eligibleQuestions(bank, config, getWrongQuestionIds(saved)), [recovered, pending])
  assert.deepEqual(legacyProfile.wrongIds, [recovered.id, pending.id])
})

test('reforço e revisão geral disponibilizam todo o banco e respeitam os filtros', () => {
  for (const mode of [reinforce, general]) {
    const config = { ...mode, topics: allTopics, difficulty: 'todos' }
    const available = eligibleQuestions(bank, config, [bank[0].id])
    assert.deepEqual(available, bank)
    const filter = { ...config, topics: ['react', 'dom'], difficulty: 'media' }
    const filtered = eligibleQuestions(bank, filter)
    assert.deepEqual(filtered, bank.filter(q => filter.topics.includes(q.topic) && q.difficulty === filter.difficulty))
    const session = selectQuestions(available, available.length, mode, {}, deterministic)
    assert.equal(new Set(session.map(q => q.id)).size, bank.length)
  }
})

test('o reforço prioriza dados de acerto e usa todos os temas quando faltam respostas', () => {
  const pool = allTopics.slice(0, 3).map(topic => bank.find(q => q.topic === topic))
  const topicResults = {
    web: { correct: 7, wrong: 3, total: 10 },
    html: { correct: 2, wrong: 3, total: 5 },
  }
  const order = (config, results) => selectQuestions(pool, 3, config, results, deterministic).map(q => q.topic)
  assert.deepEqual(order(reinforce, topicResults), ['html', 'web', 'css'])
  assert.deepEqual(order(reinforce, { web: { correct: 0, wrong: 0, total: 4 } }), order(general, {}))
  assert.deepEqual(order(general, topicResults), order(general, {}))
})

test('o relógio não desconta duas vezes nem avança depois do prazo', () => {
  const session = sessionWith([])
  assert.deepEqual(getClock(session, at + 1500), { elapsed: 1, remaining: 59, expired: false })
  assert.deepEqual(getClock(session, at + 60_000), { elapsed: 60, remaining: 0, expired: true })
  assert.deepEqual(getClock(session, at + 90_000), { elapsed: 60, remaining: 0, expired: true })
  assert.deepEqual(getClock({ ...session, deadline: null }, at + 90_000), { elapsed: 90, remaining: null, expired: false })
})
