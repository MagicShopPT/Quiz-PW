import React, { useCallback, useEffect, useRef, useState } from 'react'
import { DIFFICULTIES, LETTERS, MODES, TOPICS, TYPES, formatTime, getClock, makeResult } from './quiz.js'

export function Sources({ sources }) {
  return (
    <ul className="sources">
      {sources.map(({ pdf, page }) => {
        const label = `${pdf} · p. ${page}`
        const url = `/materia/${pdf.split('/').map(encodeURIComponent).join('/')}#page=${page}`
        return <li key={label}>{import.meta.env.DEV ? <a href={url} target="_blank" rel="noreferrer">{label}</a> : <span>{label}</span>}</li>
      })}
    </ul>
  )
}

function Code({ code }) {
  return code ? <pre className="code-block"><code>{code}</code></pre> : null
}

export function Correction({ question }) {
  return (
    <div className="correction">
      <p>{question.explanation}</p>
      <Sources sources={question.sources} />
    </div>
  )
}

export function Quiz({ session, onFinish }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [now, setNow] = useState(Date.now)
  const questionRef = useRef(null)
  const feedbackRef = useRef(null)
  const finished = useRef(false)
  const exam = session.mode === 'exam'
  const total = session.questions.length
  const question = session.questions[index]
  const last = index === total - 1
  const selected = answers[question.id]
  const answered = Object.keys(answers).length
  const revealed = !exam && selected !== undefined
  const liveCorrect = exam ? 0 : session.questions.filter(item => answers[item.id] === item.answer).length
  const clock = getClock(session, now)
  const topic = TOPICS.find(item => item.id === question.topic)

  const complete = useCallback((time) => {
    if (finished.current) return
    finished.current = true
    const timedOut = getClock(session, time).expired
    onFinish(makeResult(session, answers, timedOut ? session.deadline : time, timedOut))
  }, [session, answers, onFinish])

  useEffect(() => {
    const updateTime = () => setNow(Date.now())
    const timerId = window.setInterval(updateTime, 250)
    document.addEventListener('visibilitychange', updateTime)
    return () => {
      window.clearInterval(timerId)
      document.removeEventListener('visibilitychange', updateTime)
    }
  }, [])

  useEffect(() => {
    if (clock.expired) complete(Date.now())
  }, [clock.expired, complete])

  useEffect(() => {
    questionRef.current.focus()
  }, [index])

  useEffect(() => {
    if (revealed) feedbackRef.current.focus({ preventScroll: true })
  }, [revealed])

  function isOpen() {
    const time = Date.now()
    if (getClock(session, time).expired) complete(time)
    return !finished.current
  }

  function choose(option) {
    if (!isOpen()) return
    setAnswers(previous => {
      if (!exam && previous[question.id] !== undefined) return previous
      return { ...previous, [question.id]: option }
    })
  }

  function clearAnswer() {
    if (!isOpen()) return
    setAnswers(previous => {
      const next = { ...previous }
      delete next[question.id]
      return next
    })
  }

  function goTo(next) {
    if (isOpen()) setIndex(next)
  }

  function finishNow() {
    if (!isOpen()) return
    const blanks = total - answered
    if (exam && blanks > 0) {
      const remaining = blanks === 1 ? 'Fica 1 pergunta por responder.' : `Ficam ${blanks} perguntas por responder.`
      if (!window.confirm(`${remaining} Queres terminar a frequência?`)) return
    }
    complete(Date.now())
  }

  return (
    <div className="session-layout">
      <div>
        <div className="session-heading">
          <div>
            <p className="eyebrow"><span /> {MODES[session.mode].label}</p>
            <h1>Pergunta {index + 1} <span>de {total}</span></h1>
          </div>
          <div className={`clock ${clock.remaining !== null && clock.remaining <= 60 ? 'ending' : ''}`}>
            <span aria-hidden="true">◷</span>
            <div><small>Tempo decorrido</small><strong>{formatTime(clock.elapsed)}</strong></div>
            {clock.remaining !== null && <div><small>Tempo restante</small><strong>{formatTime(clock.remaining)}</strong></div>}
          </div>
        </div>
        <article className="panel question-panel">
          <div className="badges">
            <span>{topic.label}</span>
            <span>{DIFFICULTIES[question.difficulty]}</span>
            <span>{TYPES[question.type]}</span>
          </div>
          <h2 tabIndex="-1" ref={questionRef}>{question.prompt}</h2>
          <Code code={question.code} />
          <div className="answer-list" role="group" aria-label="Opções de resposta">
            {question.optionOrder.map((option, position) => {
              const picked = option === selected
              const correct = revealed && option === question.answer
              const wrong = revealed && picked && !correct
              const state = correct ? 'correct' : wrong ? 'wrong' : picked ? 'selected' : ''
              return (
                <button type="button" className={`answer ${state}`} key={option} aria-pressed={picked}
                  disabled={revealed} onClick={() => choose(option)}>
                  <span className="answer-letter">{LETTERS[position]}</span>
                  <span className="answer-text">{question.options[option]}</span>
                  {correct && <span className="answer-indicator"><span aria-hidden="true">✓</span> Certa</span>}
                  {wrong && <span className="answer-indicator"><span aria-hidden="true">×</span> Errada</span>}
                </button>
              )
            })}
          </div>
          {revealed && (
            <div className={`feedback ${selected === question.answer ? 'correct' : 'wrong'}`}
              ref={feedbackRef} tabIndex="-1" role="group" aria-labelledby="answer-feedback-title">
              <strong id="answer-feedback-title">{selected === question.answer ? 'Resposta certa' : 'Resposta errada'}</strong>
              <Correction question={question} />
            </div>
          )}
          <div className="question-actions">
            {exam ? (
              <>
                <button type="button" className="button secondary" onClick={() => goTo(index - 1)} disabled={index === 0}>← Anterior</button>
                {selected !== undefined && <button type="button" className="text-button" onClick={clearAnswer}>Limpar resposta</button>}
                {last
                  ? <button type="button" className="button primary next" onClick={finishNow}>Terminar frequência</button>
                  : <button type="button" className="button primary next" onClick={() => goTo(index + 1)}>Seguinte →</button>}
              </>
            ) : (
              <button type="button" className="button primary next" onClick={last ? finishNow : () => goTo(index + 1)}>
                {last ? 'Ver resultados' : revealed ? 'Próxima pergunta' : 'Saltar pergunta →'}
              </button>
            )}
          </div>
        </article>
      </div>
      <aside className="panel session-progress">
        <h2>Progresso da sessão</h2>
        <p><strong>{answered}</strong> de {total} respondidas</p>
        <progress value={answered} max={total} aria-label="Perguntas respondidas" />
        {!exam && <p>{liveCorrect} {liveCorrect === 1 ? 'resposta certa' : 'respostas certas'}</p>}
        {exam && (
          <nav className="question-nav" aria-label="Ir para uma pergunta">
            {session.questions.map((item, position) => {
              const isAnswered = answers[item.id] !== undefined
              return (
                <button key={item.id} type="button" className={isAnswered ? 'answered' : ''} onClick={() => goTo(position)}
                  aria-current={index === position ? 'step' : undefined}
                  aria-label={`Pergunta ${position + 1}, ${isAnswered ? 'respondida' : 'por responder'}`}>
                  {position + 1}
                </button>
              )
            })}
          </nav>
        )}
        {(!last || exam) && (
          <button type="button" className="button secondary finish-button" onClick={finishNow}>Terminar sessão</button>
        )}
      </aside>
    </div>
  )
}

export { Code }
