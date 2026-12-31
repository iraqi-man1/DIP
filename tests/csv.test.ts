import { expect, it } from 'vitest'
import { toCsv } from '@/lib/export/csv'

it('quotes, escapes, blanks undefined values and neutralises formulas', () => {
  expect(toCsv([['a,b', 'say "hi"', null, -1.5], ['=SUM(A1)', undefined, 2]])).toBe('"a,b","say ""hi""",,-1.5\r\n\'=SUM(A1),,2\r\n')
})
