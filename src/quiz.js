export const TOPICS = [
  { id: 'web', label: 'Web e HTTP', symbol: '↔' },
  { id: 'html', label: 'HTML5', symbol: '<>' },
  { id: 'css', label: 'CSS', symbol: '#' },
  { id: 'javascript', label: 'JavaScript', symbol: 'JS' },
  { id: 'dom', label: 'DOM e eventos', symbol: '⌘' },
  { id: 'react', label: 'React', symbol: '⚛' },
  { id: 'backend', label: 'Node.js, Express e dados', symbol: '≋' },
]

export const DIFFICULTIES = { facil: 'Fácil', media: 'Média', dificil: 'Difícil' }
export const TYPES = { teoria: 'Teoria', codigo: 'Leitura de código', pratica: 'Aplicação prática' }
export const CATEGORIES = {
  multiple: 'Escolha Múltipla',
  trueFalse: 'Verdadeiro/Falso com Justificação',
  open: 'Perguntas Abertas Adaptadas',
  explain: 'Explicar Código',
  mixed: 'Misto',
}
export const MODES = {
  study: { label: 'Estudo', symbol: '▤', description: 'Responde e lê a explicação logo a seguir.' },
  exam: { label: 'Frequência', symbol: '◷', description: 'Simula a prova e consulta a correção no fim.' },
  review: { label: 'Revisão', symbol: '↻', description: 'Revê erros, reforça temas ou percorre toda a matéria.' },
}
export const REVIEW_MODES = {
  mistakes: { label: 'Rever perguntas erradas', description: 'Repete as perguntas que erraste.' },
  reinforce: { label: 'Reforçar temas com dificuldades', description: 'Começa pelos temas com menor taxa de acerto.' },
  general: { label: 'Revisão geral', description: 'Pratica com perguntas de todo o banco.' },
}
export const LETTERS = ['A', 'B', 'C', 'D']
export const EXAM_COUNTS = [10, 20, 30, 50]
export const MAX_EXAM_MINUTES = 180

export function getWrongQuestionIds({ history, wrongIds }) {
  const ids = new Set(wrongIds)
  for (const result of history) {
    for (const answer of result.responses) {
      if (answer.status === 'wrong') ids.add(answer.id)
    }
  }
  return [...ids]
}

export function questionCategory(question) {
  return question.category ?? 'multiple'
}

export function questionsForCategory(pool, category) {
  if (category === 'mixed') {
    const equivalents = new Set(pool.map(question => question.equivalentTo))
    return pool.filter(question => !equivalents.has(question.id))
  }
  return pool.filter(question => questionCategory(question) === category)
}

export function eligibleQuestions(bank, { topics, difficulty, mode, reviewMode }, wrongIds = []) {
  const selected = new Set(topics)
  const wrong = mode === 'review' && reviewMode === 'mistakes' ? new Set(wrongIds) : null
  return bank.filter(question =>
    selected.has(question.topic) &&
    (difficulty === 'todos' || question.difficulty === difficulty) &&
    (!wrong || wrong.has(question.id)),
  )
}

export function shuffle(items, random = Math.random) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    const item = shuffled[index]
    shuffled[index] = shuffled[swap]
    shuffled[swap] = item
  }
  return shuffled
}

export function getTopicResults(history) {
  const topics = {}
  for (const result of history) {
    for (const answer of result.responses) {
      const totals = (topics[answer.topic] ??= { correct: 0, wrong: 0, blank: 0, total: 0 })
      totals[answer.status] += 1
      totals.total += 1
    }
  }
  return topics
}

export function selectQuestions(pool, count, { mode, reviewMode, category }, topicResults, random = Math.random) {
  const ordered = shuffle(pool, random)
  if (mode === 'review' && reviewMode !== 'general') {
    const rate = topic => {
      const result = topicResults[topic]
      if (reviewMode === 'reinforce' && !(result?.correct || result?.wrong)) return 1
      return result?.total ? result.correct / result.total : 0
    }
    ordered.sort((first, second) => rate(first.topic) - rate(second.topic))
  }
  let selected = ordered.slice(0, count)
  if (category === 'mixed') {
    const categorySizes = new Map()
    const byRound = ordered.map(question => {
      const format = questionCategory(question)
      const round = categorySizes.get(format) ?? 0
      categorySizes.set(format, round + 1)
      return { question, round }
    }).sort((first, second) => first.round - second.round)
    const selectedIds = new Set(byRound.slice(0, count).map(({ question }) => question.id))
    selected = ordered.filter(question => selectedIds.has(question.id))
  }
  return selected.map(question => ({
    ...question,
    optionOrder: shuffle(LETTERS, random),
  }))
}

export function makeResult(session, answers, endedAt, timedOut = false) {
  const responses = session.questions.map(question => {
    const selected = answers[question.id] ?? null
    return {
      id: question.id,
      topic: question.topic,
      selected,
      correct: question.answer,
      optionOrder: question.optionOrder,
      status: selected === null ? 'blank' : selected === question.answer ? 'correct' : 'wrong',
    }
  })
  const correct = responses.filter(answer => answer.status === 'correct').length
  const blank = responses.filter(answer => answer.status === 'blank').length
  return {
    id: session.id,
    mode: session.mode,
    ...(session.reviewMode && { reviewMode: session.reviewMode }),
    endedAt,
    elapsedSeconds: Math.floor(Math.max(0, endedAt - session.startedAt) / 1000),
    timedOut,
    total: responses.length,
    correct,
    wrong: responses.length - correct - blank,
    blank,
    grade: responses.length ? (20 * correct) / responses.length : 0,
    responses,
  }
}

export function addResult(profile, result) {
  if (profile.history.some(previous => previous.id === result.id)) return profile
  const wrong = new Set(profile.wrongIds)
  for (const answer of result.responses) {
    if (answer.status === 'wrong') wrong.add(answer.id)
    if (answer.status === 'correct') wrong.delete(answer.id)
  }
  return { history: [result, ...profile.history], wrongIds: [...wrong] }
}

export function getClock(session, now) {
  const remainingMs = session.deadline === null ? null : Math.max(0, session.deadline - now)
  const end = session.deadline === null ? now : Math.min(now, session.deadline)
  return {
    elapsed: Math.floor(Math.max(0, end - session.startedAt) / 1000),
    remaining: remainingMs === null ? null : Math.ceil(remainingMs / 1000),
    expired: remainingMs === 0,
  }
}

export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  return [minutes, seconds % 60].map(part => String(part).padStart(2, '0')).join(':')
}

export const gradeFormat = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 2 })
export const percentFormat = new Intl.NumberFormat('pt-PT', { style: 'percent', maximumFractionDigits: 1 })
export const dateFormat = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'medium', timeStyle: 'short' })
