import katex from 'katex'
import { useMemo } from 'react'

/** Renders constant formulas written in this code base; never pass user input. */
export function Tex({ children, block }: { children: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(children, { displayMode: block, throwOnError: false }), [children, block])
  const Tag = block ? 'div' : 'span'
  return <Tag dangerouslySetInnerHTML={{ __html: html }} />
}
