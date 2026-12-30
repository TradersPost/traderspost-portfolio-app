import type { AccountBook } from '@traderspost/accounts'
import { expect, test } from 'vitest'
import { amountIn, noteOf, percentIn, profitIn } from '../src/text.ts'

test('dollars have their sign, and other money its name', () => {
    expect(amountIn(1234.5, 'USD')).toBe('$1,234.50')
    expect(amountIn(-3, 'USD')).toBe('−$3.00')
    expect(amountIn(1234.5, 'EUR')).toBe('1,234.50 EUR')
    expect(profitIn(20, 'USD')).toBe('+$20.00')
    expect(profitIn(-20, 'USDT')).toBe('−20.00 USDT')
    expect(profitIn(null, 'USD')).toBe('–')
    expect(percentIn(-1.234)).toBe('−1.23%')
})

test('says why the numbers of an account cannot be trusted', () => {
    const noteWith = (parts: object) =>
        noteOf({
            account: { enabled: true, broker: 'Alpaca' },
            read: 'ready',
            balance: { state: 'ready' },
            link: 'live',
            ...parts,
        } as unknown as AccountBook)

    expect(noteWith({})).toBe('')
    expect(noteWith({ read: 'failed', balance: { state: 'failed' } })).toBe(
        'Alpaca could not be reached',
    )
    expect(noteWith({ balance: { state: 'unreported' } })).toMatch(/balance/)
    expect(noteWith({ link: 'lost' })).toMatch(/Reconnecting/)
    expect(noteWith({ account: { enabled: false } })).toMatch(/Turned off/)
})
