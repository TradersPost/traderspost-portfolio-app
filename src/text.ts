import type { AccountBook } from '@traderspost/accounts'
import { LINK_NOTES } from '@traderspost/accounts/text'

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
