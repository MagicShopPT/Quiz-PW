import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DIFFICULTIES, LETTERS, TOPICS, TYPES } from '../src/quiz.js'

const readJson = name => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'))
const normalize = value => value.normalize('NFKC').trim().replace(/\s+/gu, ' ')
const nonempty = value => typeof value === 'string' && value.trim().length > 0
const manifest = readJson('sources')
const ids = new Set()
const prompts = new Set()
const stats = []

for (const [file, info] of Object.entries(manifest)) {
  const segments = file.split('/')
  assert(segments.every(segment => segment && segment !== '.' && segment !== '..' && !/[\\:]/u.test(segment)) && /\.pdf$/iu.test(file), file)
  assert(Number.isInteger(info.pages) && info.pages > 0 && /^[\da-f]{64}$/u.test(info.sha256), file)
  if (process.argv.includes('--verify-pdfs')) {
    const url = new URL(`../materia/${segments.map(encodeURIComponent).join('/')}`, import.meta.url)
    const hash = createHash('sha256').update(readFileSync(url)).digest('hex')
    assert.equal(hash, info.sha256, `O PDF difere do original analisado: ${file}`)
  }
}

for (const topic of TOPICS) {
  const rows = readJson(topic.id)
  assert(Array.isArray(rows) && rows.length, topic.label)
  const counts = { tema: topic.label, facil: 0, media: 0, dificil: 0, teoria: 0, codigo: 0, pratica: 0, total: rows.length }
  for (const question of rows) {
    const id = question.id
    assert(typeof id === 'string' && new RegExp(`^${topic.id}-\\d+$`, 'u').test(id) && !ids.has(id), `ID inválido ou duplicado: ${id}`)
    ids.add(id)
    assert.equal(question.topic, topic.id, id)
    assert(Object.hasOwn(DIFFICULTIES, question.difficulty) && Object.hasOwn(TYPES, question.type), id)
    counts[question.difficulty] += 1
    counts[question.type] += 1
    assert(nonempty(question.prompt) && nonempty(question.explanation), id)
    const prompt = normalize(question.prompt).toLocaleLowerCase('pt-PT')
    assert(!prompts.has(prompt), `Enunciado duplicado: ${id}`)
    prompts.add(prompt)
    if (Object.hasOwn(question, 'code')) assert(nonempty(question.code), id)
    assert.deepEqual(Object.keys(question.options).sort(), LETTERS, id)
    assert(Object.values(question.options).every(nonempty), id)
    assert.equal(new Set(Object.values(question.options).map(normalize)).size, LETTERS.length, id)
    assert(LETTERS.includes(question.answer), `Resposta inválida: ${id}`)
    assert(Array.isArray(question.sources) && question.sources.length > 0, id)
    const references = new Set()
    for (const { pdf, page } of question.sources) {
      assert(Object.hasOwn(manifest, pdf) && Number.isInteger(page) && page >= 1 && page <= manifest[pdf].pages, `Referência inválida: ${id} (${pdf}, p. ${page})`)
      const reference = `${pdf}:${page}`
      assert(!references.has(reference), `Referência duplicada: ${id} (${reference})`)
      references.add(reference)
    }
  }
  stats.push(counts)
}

console.table(stats)
console.log(`${ids.size} perguntas validadas em ${TOPICS.length} temas.`)
