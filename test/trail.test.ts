import type { AccountBook, Portfolio } from '@traderspost/accounts'
import { expect, test } from 'vitest'
import { pointsOf, Trails, withMoment } from '../src/trail.ts'

test('the line fills its box, and one that did not move is in the middle', () => {
    const line = [
        { at: 0, value: 10 },
        { at: 5, value: 30 },
        { at: 10, value: 20 },
    ]

    expect(pointsOf(line, 100, 50)).toEqual([
        [0, 50],
        [50, 0],
        [100, 25],
    ])
    expect(pointsOf([{ at: 0, value: 1 }], 100, 50)).toEqual([[0, 25]])
    expect(pointsOf([], 100, 50)).toEqual([])
})

test('a long line keeps its start and its end', () => {
    let line = withMoment([], { at: 0, value: 0 })
    for (let at = 1; at <= 11_000; at++) {
        line = withMoment(line, { at, value: at })
    }

    expect(line.length).toBeLessThan(10_801)
    expect(line[0]?.at).toBe(0)
    expect(line.at(-1)?.at).toBe(11_000)
})

test('a line starts when all of its accounts are read', () => {
    const book = (key: string, state: string) =>
        ({ account: { key }, balance: { state } }) as unknown as AccountBook
    const one = book('one', 'ready')
    const two = book('two', 'loading')
    const totalOf = (books: AccountBook[]) => ({
        currency: 'USD',
        accounts: books.map(({ account }) => account),
        value: books.length,
    })
    const portfolio = {
        books: [one, two],
        of: (mode: string) => (mode === 'live' ? [one, two] : []),
        totals: (books: AccountBook[]) => [totalOf(books)],
    } as unknown as Portfolio
    const trails = new Trails(portfolio)
    const lengthOf = (books: AccountBook[]) =>
        trails.of(portfolio.totals(books)[0] as never).length
    trails.record(1)

    expect(lengthOf([one])).toBe(1)
    expect(lengthOf([one, two])).toBe(0)

    two.balance.state = 'ready'
    trails.record(2)
    expect(lengthOf([one])).toBe(2)
    expect(lengthOf([one, two])).toBe(1)
})
