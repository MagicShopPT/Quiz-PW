import web from './data/web.json'
import html from './data/html.json'
import css from './data/css.json'
import javascript from './data/javascript.json'
import dom from './data/dom.json'
import react from './data/react.json'
import backend from './data/backend.json'

export const bank = [...web, ...html, ...css, ...javascript, ...dom, ...react, ...backend]
export const questionById = new Map(bank.map(question => [question.id, question]))
