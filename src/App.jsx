import React, { useEffect, useRef, useState } from 'react'
import { bank } from './bank.js'
import { Quiz } from './Quiz.jsx'
import { History, Results } from './Results.jsx'
import {
  CATEGORIES, DIFFICULTIES, EXAM_COUNTS, MAX_EXAM_MINUTES, MODES, REVIEW_MODES, TOPICS,
  addResult, eligibleQuestions, getTopicResults, getWrongQuestionIds, gradeFormat, percentFormat, questionsForCategory, selectQuestions,
} from './quiz.js'
import { emptyProfile, loadProfile, saveProfile } from './storage.js'

const initialSettings = {
  mode: 'study',
  reviewMode: 'mistakes',
  includeRecovered: false,
  category: 'multiple',
  topics: TOPICS.map(topic => topic.id),
  difficulty: 'todos',
  studyCount: '10',
  reviewCount: '10',
  examCount: 20,
  timed: true,
  minutes: '30',
}

function Setup({ settings, setSettings, profile, onStart }) {
  const { mode, reviewMode, includeRecovered, category, topics, difficulty, studyCount, reviewCount, examCount, timed, minutes } = settings
  const reviewingMistakes = mode === 'review' && reviewMode === 'mistakes'
  const pastErrors = reviewingMistakes ? getWrongQuestionIds(profile) : []
  const wrongIds = includeRecovered ? pastErrors : profile.wrongIds
  const pool = eligibleQuestions(bank, { ...settings, topics: initialSettings.topics }, wrongIds)
  const categoryPool = questionsForCategory(pool, category)
  const selectedTopics = pool.filter(question => topics.includes(question.topic))
  const available = categoryPool.filter(question => topics.includes(question.topic))
  const examCounts = EXAM_COUNTS.filter(number => number <= available.length)
  if (examCounts.length === 0 && available.length > 0) examCounts.push(available.length)
  const examSize = examCounts.findLast(number => number <= examCount) ?? examCounts[0]
  const countField = mode === 'review' ? 'reviewCount' : 'studyCount'
  const requested = Number(mode === 'review' ? reviewCount : studyCount)
  const count = mode === 'exam' ? examSize : Math.min(requested, available.length)
  const validCount = (mode === 'exam' || Number.isInteger(requested)) && count >= 1 && count <= available.length
  const duration = Number(minutes)
  const hasDeadline = mode === 'exam' && timed
  const validTime = !hasDeadline || (Number.isInteger(duration) && duration >= 1 && duration <= MAX_EXAM_MINUTES)
  const allTopics = topics.length === TOPICS.length
  const topicCounts = Object.fromEntries(TOPICS.map(topic => [topic.id, 0]))
  for (const question of categoryPool) topicCounts[question.topic] += 1
  const latest = profile.history[0]
  const update = (key, value) => setSettings(previous => ({ ...previous, [key]: value }))
  const toggleTopic = id => update('topics', topics.includes(id) ? topics.filter(topic => topic !== id) : [...topics, id])

  function submit(event) {
    event.preventDefault()
    if (validCount && validTime) onStart(available, count, hasDeadline ? duration : null)
  }

  return (
    <>
      <div className="hero">
        <p className="eyebrow"><span /> PROGRAMAÇÃO WEB · ISMT</p>
        <h1>Prepara a tua frequência.</h1>
        <p>Pratica com {bank.length} perguntas baseadas nos materiais da unidade curricular.</p>
      </div>
      <form className="workspace" onSubmit={submit} noValidate>
        <div className="setup">
          <section aria-labelledby="mode-title" className="panel">
            <h2 id="mode-title">Modo de prática</h2>
            <div className="mode-grid">
              {Object.entries(MODES).map(([id, option]) => (
                <label key={id} className={`mode-card ${mode === id ? 'selected' : ''}`}>
                  <input type="radio" name="mode" value={id} checked={mode === id} onChange={() => update('mode', id)} />
                  <span className="mode-symbol" aria-hidden="true">{option.symbol}</span>
                  <strong>{option.label}</strong>
                  <span>{option.description}</span>
                </label>
              ))}
            </div>
          </section>
          {mode === 'review' && (
            <section aria-labelledby="review-mode-title" className="panel">
              <h2 id="review-mode-title">Modalidade de revisão</h2>
              <div className="review-choices" role="radiogroup" aria-labelledby="review-mode-title">
                {Object.entries(REVIEW_MODES).map(([id, option]) => (
                  <label key={id} className={`topic-option ${reviewMode === id ? 'selected' : ''}`}>
                    <span className="topic-name">{option.label}<small>{option.description}</small></span>
                    <input type="radio" name="reviewMode" value={id} checked={reviewMode === id} onChange={() => update('reviewMode', id)} />
                  </label>
                ))}
              </div>
              {reviewingMistakes && (
                <label className="check-label">
                  <input type="checkbox" checked={includeRecovered} onChange={event => update('includeRecovered', event.target.checked)} />
                  Incluir erros já corrigidos
                </label>
              )}
            </section>
          )}
          <section aria-labelledby="category-title" className="panel">
            <h2 id="category-title">Categoria de perguntas</h2>
            <div className="topic-grid" role="radiogroup" aria-labelledby="category-title">
              {Object.entries(CATEGORIES).map(([id, label]) => (
                <label key={id} className={`topic-option ${category === id ? 'selected' : ''}`}>
                  <span className="topic-name">
                    {label}
                    <small>{questionsForCategory(selectedTopics, id).length} disponíveis{id === 'mixed' && ' · Todas as categorias'}</small>
                  </span>
                  <input type="radio" name="category" value={id} checked={category === id} onChange={() => update('category', id)} />
                </label>
              ))}
            </div>
          </section>
          <section aria-labelledby="topics-title" className="panel">
            <div className="section-heading">
              <h2 id="topics-title">Temas</h2>
              <button type="button" className="text-button" onClick={() => update('topics', allTopics ? [] : TOPICS.map(topic => topic.id))}>
                {allTopics ? 'Desmarcar todos' : 'Selecionar todos'}
              </button>
            </div>
            <div className="topic-grid">
              {TOPICS.map(({ id, label, symbol }) => (
                <label key={id} className={`topic-option ${topics.includes(id) ? 'selected' : ''}`}>
                  <span className={`topic-symbol ${id}`} aria-hidden="true">{symbol}</span>
                  <span className="topic-name">{label}<small>{topicCounts[id]} {topicCounts[id] === 1 ? 'pergunta' : 'perguntas'}</small></span>
                  <input type="checkbox" checked={topics.includes(id)} onChange={() => toggleTopic(id)} />
                </label>
              ))}
            </div>
          </section>
        </div>
        <div className="overview">
          <section className="panel session-options" aria-labelledby="options-title">
            <h2 id="options-title">Opções da sessão</h2>
            <div className="fields">
              <label>
                Dificuldade
                <select value={difficulty} onChange={event => update('difficulty', event.target.value)}>
                  <option value="todos">Todas</option>
                  {Object.entries(DIFFICULTIES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              <label>
                Número de perguntas
                {mode === 'exam' ? (
                  <select value={examSize ?? ''} disabled={examSize === undefined} onChange={event => update('examCount', Number(event.target.value))}>
                    {examCounts.length === 0 && <option value="">Sem perguntas disponíveis</option>}
                    {examCounts.map(number => <option key={number} value={number}>{number}</option>)}
                  </select>
                ) : (
                  <input type="number" min="1" max={available.length || 1} step="1" value={settings[countField]}
                    onChange={event => update(countField, event.target.value)} />
                )}
              </label>
            </div>
            {mode === 'exam' && (
              <div className="timer-setting">
                <label className="check-label">
                  <input type="checkbox" checked={timed} onChange={event => update('timed', event.target.checked)} />
                  Limitar duração
                </label>
                {timed && <label>Duração (minutos)
                  <input type="number" min="1" max={MAX_EXAM_MINUTES} step="1" value={minutes}
                    onChange={event => update('minutes', event.target.value)} />
                </label>}
              </div>
            )}
            <div className="setup-action">
              <div aria-live="polite">
                <strong>{available.length} {available.length === 1 ? 'pergunta disponível' : 'perguntas disponíveis'}</strong>
                {reviewingMistakes && wrongIds.length === 0 && <p>{pastErrors.length > 0
                  ? 'Sem erros pendentes. Podes incluir erros já corrigidos.'
                  : 'As perguntas que errares ficam disponíveis aqui.'}</p>}
                {available.length === 0 && (!reviewingMistakes || wrongIds.length > 0) && <p>Experimenta outra categoria, outros temas ou outra dificuldade.</p>}
                {mode !== 'exam' && validCount && requested > count && <p>A sessão terá {count} {count === 1 ? 'pergunta' : 'perguntas'}.</p>}
                {mode !== 'exam' && available.length > 0 && !validCount && <p>Indica um número inteiro de perguntas igual ou superior a 1.</p>}
                {!validTime && <p>Indica uma duração inteira entre 1 e {MAX_EXAM_MINUTES} minutos.</p>}
              </div>
              <button className="button primary" disabled={!validCount || !validTime} type="submit">
                Iniciar {MODES[mode].label.toLowerCase()} <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>
          {mode === 'review' && (
            <section className="panel" aria-labelledby="review-stats-title">
              <h2 id="review-stats-title">Estatísticas de revisão</h2>
              <dl className="progress-list">
                <div><dt>Banco total</dt><dd>{bank.length}</dd></div>
                <div><dt>Na revisão atual</dt><dd>{available.length}</dd></div>
                <div><dt>Do banco total</dt><dd>{percentFormat.format(available.length / bank.length)}</dd></div>
              </dl>
            </section>
          )}
          <aside className="progress-overview">
            <section className="panel" aria-labelledby="progress-title">
              <h2 id="progress-title">O teu progresso</h2>
              <dl className="progress-list">
                <div><dt>Sessões concluídas</dt><dd>{profile.history.length}</dd></div>
                <div><dt>Perguntas por rever</dt><dd>{profile.wrongIds.length}</dd></div>
                <div><dt>Última classificação</dt><dd>{latest ? `${gradeFormat.format(latest.grade)}/20` : '—'}</dd></div>
              </dl>
            </section>
            <section className="overview-note">
              <span className="note-symbol" aria-hidden="true">▤</span>
              <div>
                <h2>Matéria da unidade curricular</h2>
                <p>Cada correção indica o PDF e a página onde podes consultar o tema.</p>
              </div>
            </section>
          </aside>
        </div>
      </form>
    </>
  )
}

export default function App() {
  const [storage, setStorage] = useState(loadProfile)
  const [settings, setSettings] = useState(initialSettings)
  const [screen, setScreen] = useState('setup')
  const [session, setSession] = useState(null)
  const [result, setResult] = useState(null)
  const [resultBack, setResultBack] = useState('setup')
  const mainRef = useRef(null)
  const { profile, available } = storage

  useEffect(() => {
    if (screen !== 'quiz') mainRef.current.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [screen])

  function navigate(nextScreen) {
    if (screen === 'quiz' && !window.confirm('Queres abandonar a sessão em curso? As respostas desta sessão serão descartadas.')) return
    setScreen(nextScreen)
    setSession(null)
  }

  function start(pool, count, duration) {
    const questions = selectQuestions(pool, count, settings, getTopicResults(profile.history))
    const startedAt = Date.now()
    setSession({
      id: Array.from(crypto.getRandomValues(new Uint32Array(4)), part => part.toString(16).padStart(8, '0')).join(''),
      mode: settings.mode,
      reviewMode: settings.mode === 'review' ? settings.reviewMode : undefined,
      questions,
      startedAt,
      deadline: duration === null ? null : startedAt + duration * 60_000,
    })
    setScreen('quiz')
  }

  function persist(nextProfile) {
    setStorage({ profile: nextProfile, available: saveProfile(nextProfile) })
  }

  function finish(completed) {
    persist(addResult(profile, completed))
    setResult(completed)
    setResultBack('setup')
    setSession(null)
    setScreen('result')
  }

  function openResult(previous) {
    setResult(previous)
    setResultBack('history')
    setScreen('result')
  }

  function reset() {
    if (window.confirm('Queres apagar todo o histórico e as perguntas por rever deste navegador?')) {
      persist(emptyProfile())
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="brand" onClick={() => navigate('setup')} aria-label="Quiz PW, início">
            <span className="brand-mark" aria-hidden="true">&lt;/&gt;</span>
            <span>Quiz PW <small>ISMT</small></span>
          </button>
          <nav aria-label="Navegação principal">
            <button type="button" aria-current={screen === 'setup' ? 'page' : undefined} onClick={() => navigate('setup')}>Praticar</button>
            <button type="button" aria-current={screen === 'history' ? 'page' : undefined} onClick={() => navigate('history')}>Histórico</button>
          </nav>
        </div>
      </header>
      <main className="container" tabIndex="-1" ref={mainRef}>
        {!available && <p role="status" className="storage-warning">O armazenamento local está indisponível. O progresso fica disponível até fechares ou recarregares a página.</p>}
        {screen === 'setup' && <Setup settings={settings} setSettings={setSettings} profile={profile} onStart={start} />}
        {screen === 'quiz' && <Quiz key={session.id} session={session} onFinish={finish} />}
        {screen === 'result' && <Results result={result} backLabel={resultBack === 'history' ? 'Voltar ao histórico' : 'Configurar nova sessão'} onBack={() => navigate(resultBack)} />}
        {screen === 'history' && <History profile={profile} onOpen={openResult} onReset={reset} onPractice={() => navigate('setup')} />}
      </main>
    </>
  )
}
