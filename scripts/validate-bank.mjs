import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { bank, questionById } from '../src/bank.js'
import { CATEGORIES, DIFFICULTIES, LETTERS, TOPICS, TYPES, questionCategory } from '../src/quiz.js'

const readJson = name => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'))
const normalize = value => value.normalize('NFKC').trim().replace(/\s+/gu, ' ')
const nonempty = value => typeof value === 'string' && value.trim().length > 0
const manifest = readJson('sources')
const ids = new Set()
const prompts = new Set()
const codeSnippets = new Set()
const equivalents = new Set()
const categoryIds = { trueFalse: 'true-false', open: 'open', explain: 'explain-code' }
const languages = ['html', 'css', 'javascript', 'jsx']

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

const statsByTopic = new Map(TOPICS.map(({ id, label }) => [id, {
  tema: label, 'Escolha Múltipla': 0, 'V/F': 0, 'Abertas Adaptadas': 0, 'Explicar Código': 0, total: 0,
}]))
const categoryColumns = { multiple: 'Escolha Múltipla', trueFalse: 'V/F', open: 'Abertas Adaptadas', explain: 'Explicar Código' }

for (const question of bank) {
  const id = question.id
  const category = questionCategory(question)
  const counts = statsByTopic.get(question.topic)
  assert(counts && Object.hasOwn(CATEGORIES, category) && category !== 'mixed', id)
  const prefix = category === 'multiple' ? question.topic : categoryIds[category]
  assert(typeof id === 'string' && new RegExp(`^${prefix}-\\d+$`, 'u').test(id) && !ids.has(id), `ID inválido ou duplicado: ${id}`)
  ids.add(id)
  assert(Object.hasOwn(DIFFICULTIES, question.difficulty) && Object.hasOwn(TYPES, question.type), id)
  counts[categoryColumns[category]] += 1
  counts.total += 1
  assert(nonempty(question.prompt) && nonempty(question.explanation), id)
  const prompt = normalize(question.prompt).toLocaleLowerCase('pt-PT')
  assert(!prompts.has(prompt), `Enunciado duplicado: ${id}`)
  prompts.add(prompt)
  if (category === 'explain') {
    assert(nonempty(question.code) && languages.includes(question.language), id)
    const code = normalize(question.code)
    assert(!codeSnippets.has(code), `Excerto duplicado: ${id}`)
    codeSnippets.add(code)
  } else if (Object.hasOwn(question, 'code')) {
    assert(nonempty(question.code), id)
  }
  if (question.equivalentTo !== undefined) {
    const original = questionById.get(question.equivalentTo)
    assert(category === 'explain' && original?.topic === question.topic && questionCategory(original) === 'multiple', id)
    assert(!equivalents.has(original.id), id)
    equivalents.add(original.id)
  }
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

console.table([...statsByTopic.values()])
console.log(`${ids.size} perguntas validadas em ${TOPICS.length} temas.`)
