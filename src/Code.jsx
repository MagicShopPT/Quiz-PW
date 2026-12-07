import React, { memo } from 'react'

const javascript = /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<string>"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`)|(?<keyword>\b(?:const|let|var|function|return|if|else|for|of|true|false|null|undefined)\b)|(?<number>\b\d+(?:\.\d+)?\b)|(?<call>\b[A-Za-z_$][\w$]*(?=\s*\())/g
const markup = /(?<comment><!--[\s\S]*?-->)|(?<tag><\/?[A-Za-z][\w:-]*|\/?>)|(?<attribute>\b[\w:-]+(?=\s*=))|(?<string>"[^"]*"|'[^']*')/g
const css = /(?<comment>\/\*[\s\S]*?\*\/)|(?<selector>[.#:][A-Za-z_-][\w-]*(?=[:\s,>{]))|(?<property>(?:--)?[A-Za-z-]+(?=\s*:))|(?<number>\b\d+(?:\.\d+)?(?:px|s|rem|em|%)?)|(?<string>"[^"]*"|'[^']*')/g
const jsx = new RegExp(`${javascript.source}|(?<tag><\\/?[A-Za-z][\\w:-]*|\\/>|>(?!=))`, 'g')

function renderTokens(code, pattern, offset = 0) {
  const parts = []
  let end = 0
  for (const match of code.matchAll(pattern)) {
    parts.push(code.slice(end, match.index))
    const type = Object.keys(match.groups).find(group => match.groups[group] !== undefined)
    parts.push(<span className={`token-${type}`} key={offset + match.index}>{match[0]}</span>)
    end = match.index + match[0].length
  }
  parts.push(code.slice(end))
  return parts
}

function renderHtml(code) {
  const parts = []
  let end = 0
  for (const match of code.matchAll(/(<(style|script)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi)) {
    const [, openingTag, tag, body, closingTag] = match
    const bodyStart = match.index + openingTag.length
    const bodyEnd = bodyStart + body.length
    parts.push(...renderTokens(code.slice(end, bodyStart), markup, end))
    parts.push(...renderTokens(body, tag.toLowerCase() === 'style' ? css : javascript, bodyStart))
    parts.push(...renderTokens(closingTag, markup, bodyEnd))
    end = match.index + match[0].length
  }
  parts.push(...renderTokens(code.slice(end), markup, end))
  return parts
}

const renderers = {
  html: renderHtml,
  css: code => renderTokens(code, css),
  javascript: code => renderTokens(code, javascript),
  jsx: code => renderTokens(code, jsx),
}

export const Code = memo(function Code({ code, language }) {
  if (!code) return null
  const render = renderers[language]
  return <pre className="code-block" tabIndex="0" aria-label="Excerto de código"><code>{render ? render(code) : code}</code></pre>
})
