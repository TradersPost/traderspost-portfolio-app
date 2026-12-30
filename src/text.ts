import type { AccountBook } from '@traderspost/accounts'
import {
    LINK_NOTES,
    PRICES_DELAYED_NOTE,
    PRICES_REFUSED_NOTE,
} from '@traderspost/accounts/text'

/** What a person should know about an account before they trust its numbers, or empty. */
export function noteOf({
    account,
    read,
    balance,
    link,
    arePricesRefused,
    arePricesDelayed,
}: AccountBook): string {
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

    if (arePricesRefused) {
        return PRICES_REFUSED_NOTE
    }

    const linkNote =
        read === 'loading' || link === 'connecting'
            ? ''
            : (LINK_NOTES[link] ?? '')

    return [linkNote, arePricesDelayed ? PRICES_DELAYED_NOTE : '']
        .filter(note => note !== '')
        .join('. ')
}
