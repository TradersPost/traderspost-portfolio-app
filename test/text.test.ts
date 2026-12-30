import type { AccountBook } from '@traderspost/accounts'
import { expect, test } from 'vitest'
import { noteOf } from '../src/text.ts'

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
    expect(noteWith({ arePricesDelayed: true })).toBe('Delayed prices')
    expect(noteWith({ link: 'unsupported', arePricesDelayed: true })).toBe(
        'No live updates for this account. Delayed prices',
    )
    expect(noteWith({ account: { enabled: false } })).toMatch(/Turned off/)
})
