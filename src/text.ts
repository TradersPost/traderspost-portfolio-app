import type { AccountBook } from '@traderspost/accounts'
import {
    LINK_NOTES,
    moneyText,
    profitText,
    signedText,
} from '@traderspost/accounts/text'

const withCurrency = (text: string, currency: string) =>
    currency === 'USD' ? text : `${text} ${currency}`

/** An amount of money, as $1,234.50 or 1,234.50 EUR. */
export const amountIn = (amount: number, currency: string): string =>
    withCurrency(
        currency === 'USD'
            ? signedText(amount).replace(moneyText(amount), '$$$&')
            : signedText(amount),
        currency,
    )

/** What was made or lost, with its sign. */
export const profitIn = (profit: number | null, currency: string): string =>
    profit === null
        ? '–'
        : withCurrency(
              currency === 'USD'
                  ? profitText(profit).replace(moneyText(profit), '$$$&')
                  : profitText(profit),
              currency,
          )

export const percentIn = (percent: number | null): string =>
    percent === null
        ? ''
        : `${percent < 0 ? '−' : '+'}${Math.abs(percent).toFixed(2)}%`

/** "A", "A and B" or "A, B and C". */
export const listOf = (names: string[]): string =>
    new Intl.ListFormat('en').format(names)

/** What a person should know about an account before they trust its numbers, or empty. */
export function noteOf({ account, read, balance, link }: AccountBook): string {
    if (!account.enabled) {
        return 'Turned off in TradersPost'
    }
    if (read === 'failed') {
        return `${account.broker} could not be reached`
    }
    if (balance.state === 'failed') {
        return 'Balance not up to date'
    }
    if (balance.state === 'unreported') {
        return 'This broker does not report a balance'
    }

    return read === 'loading' || link === 'connecting'
        ? ''
        : (LINK_NOTES[link] ?? '')
}
