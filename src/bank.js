import web from './data/web.json' with { type: 'json' }
import html from './data/html.json' with { type: 'json' }
import css from './data/css.json' with { type: 'json' }
import javascript from './data/javascript.json' with { type: 'json' }
import dom from './data/dom.json' with { type: 'json' }
import react from './data/react.json' with { type: 'json' }
import backend from './data/backend.json' with { type: 'json' }
import trueFalse from './data/true-false.json' with { type: 'json' }
import open from './data/open.json' with { type: 'json' }
import explain from './data/explain-code.json' with { type: 'json' }

export const bank = [...web, ...html, ...css, ...javascript, ...dom, ...react, ...backend, ...trueFalse, ...open, ...explain]
export const questionById = new Map(bank.map(question => [question.id, question]))
