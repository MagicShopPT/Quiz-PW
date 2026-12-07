import React, { useState } from 'react'
import { questionById } from './bank.js'
import { Code } from './Code.jsx'
import { Correction } from './Quiz.jsx'
import { LETTERS, MODES, REVIEW_MODES, TOPICS, dateFormat, formatTime, getTopicResults, gradeFormat } from './quiz.js'

const STATUSES = { correct: 'Certa', wrong: 'Errada', blank: 'Por responder' }

function TopicTable({ results }) {
  const stats = getTopicResults(results)
  return (
    <div className="table-scroll">
      <table>
        <thead><tr>
          <th scope="col">Tema</th>
          <th scope="col">Certas</th>
          <th scope="col">Erradas</th>
          <th scope="col">Em branco</th>
          <th scope="col">Sucesso</th>
        </tr></thead>
        <tbody>
          {TOPICS.filter(topic => stats[topic.id]).map(topic => {
            const { correct, wrong, blank, total } = stats[topic.id]
            return <tr key={topic.id}><th scope="row">{topic.label}</th><td>{correct}</td><td>{wrong}</td><td>{blank}</td><td>{Math.round(correct * 100 / total)}%</td></tr>
          })}
        </tbody>
      </table>
    </div>
  )
}

function AnswerDetail({ response, index }) {
  const question = questionById.get(response.id)
  if (!question) return <p>Pergunta {index + 1} retirada da base atual.</p>
  const displayLetter = option => LETTERS[response.optionOrder.indexOf(option)]
  return (
    <details className="result-detail">
      <summary>
        <span className="detail-prompt">{index + 1}. {question.prompt}</span>
        <span className={`status ${response.status}`}>{STATUSES[response.status]}</span>
      </summary>
      <div className="detail-content">
        <Code code={question.code} language={question.language} />
        <ol className="correction-options" type="A">
          {response.optionOrder.map(option => (
            <li key={option} className={option === response.correct ? 'correct' : option === response.selected ? 'wrong' : undefined}>
              {question.options[option]}
              {option === response.correct && <strong> · Resposta certa</strong>}
              {option === response.selected && option !== response.correct && <strong> · A tua resposta</strong>}
            </li>
          ))}
        </ol>
        <p><strong>A tua resposta</strong> {response.selected ? displayLetter(response.selected) : 'Por responder'}</p>
        <Correction question={question} />
      </div>
    </details>
  )
}

export function Results({ result, onBack, backLabel }) {
  const [filter, setFilter] = useState('all')
  const responses = result.responses.map((response, index) => ({ response, index }))
    .filter(({ response }) => filter === 'all' || response.status === filter)

  return (
    <div className="review-layout">
      <div className="page-heading">
        <div>
          <p className="eyebrow"><span /> {REVIEW_MODES[result.reviewMode]?.label ?? MODES[result.mode].label}</p>
          <h1>Resultados da sessão</h1>
          <p>{result.timedOut ? 'O tempo terminou.' : 'Sessão concluída.'} Tempo decorrido {formatTime(result.elapsedSeconds)}.</p>
        </div>
        <button type="button" className="button primary" onClick={onBack}>{backLabel} <span aria-hidden="true">→</span></button>
      </div>
      <div className="score-grid">
        <section className="score-card feature"><h2>Classificação</h2><p>{gradeFormat.format(result.grade)} <small>/ 20 valores</small></p></section>
        <section className="score-card"><h2>Certas</h2><p className="correct-text">{result.correct}</p></section>
        <section className="score-card"><h2>Erradas</h2><p className="wrong-text">{result.wrong}</p></section>
        <section className="score-card"><h2>Por responder</h2><p>{result.blank}</p></section>
      </div>
      <section className="panel" aria-labelledby="topic-results-title">
        <h2 id="topic-results-title">Resultados por tema</h2>
        <TopicTable results={[result]} />
      </section>
      <section className="panel" aria-labelledby="correction-title">
        <div className="section-heading filter-heading">
          <h2 id="correction-title">Correção das perguntas</h2>
          <select aria-label="Filtrar correção" value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="all">Todas</option>
            <option value="correct">Certas</option>
            <option value="wrong">Erradas</option>
            <option value="blank">Por responder</option>
          </select>
        </div>
        {responses.length > 0
          ? responses.map(({ response, index }) => <AnswerDetail key={response.id} response={response} index={index} />)
          : <p>Não há perguntas com este resultado nesta sessão.</p>}
      </section>
    </div>
  )
}

export function History({ profile, onOpen, onReset, onPractice }) {
  const { history, wrongIds } = profile
  return (
    <div className="review-layout">
      <div className="page-heading">
        <div>
          <h1>Histórico</h1>
          <p>Consulta as sessões anteriores e o teu desempenho por tema.</p>
        </div>
        {history.length > 0 && <button type="button" className="button danger" onClick={onReset}>Reiniciar resultados</button>}
      </div>
      {history.length === 0 ? (
        <section className="panel empty">
          <h2>Ainda sem sessões</h2>
          <p>Os resultados aparecem aqui quando terminares a primeira sessão.</p>
          <button type="button" className="button primary" onClick={onPractice}>Praticar →</button>
        </section>
      ) : (
        <>
          <section className="panel" aria-labelledby="history-title">
            <div className="section-heading">
              <h2 id="history-title">Sessões anteriores</h2>
              <span className="status blank">{wrongIds.length} por rever</span>
            </div>
            <ul className="history-list">
              {history.map(result => (
                <li key={result.id}>
                  <div>
                    <strong>{MODES[result.mode].label}</strong>
                    {REVIEW_MODES[result.reviewMode] && <p>{REVIEW_MODES[result.reviewMode].label}</p>}
                    <p>{dateFormat.format(result.endedAt)} · {result.correct}/{result.total} certas · {formatTime(result.elapsedSeconds)}</p>
                  </div>
                  <span>{gradeFormat.format(result.grade)}/20</span>
                  <button type="button" className="button secondary" onClick={() => onOpen(result)}>Ver correção</button>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel" aria-labelledby="history-topics-title">
            <h2 id="history-topics-title">Desempenho acumulado por tema</h2>
            <TopicTable results={history} />
          </section>
        </>
      )}
    </div>
  )
}
