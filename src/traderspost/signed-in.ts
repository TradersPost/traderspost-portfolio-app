// The sign-in of this tab: finishing it when the person comes back from TradersPost, and leaving again.

import { messageOf } from '@traderspost/accounts'
import { OAuthError } from '@traderspost/sdk'
import { API } from '../config.ts'
import { Session } from './session.ts'

/** How long a page that was reloaded has to let go of the sign-in. */
const HAND_OVER_MS = 1_000

export const session = new Session(API, {
    tab: sessionStorage,
    browser: localStorage,
})

/** The page TradersPost sends the person back to: this one. */
const HOME = `${location.origin}/`

/** What the address asked for before the person left for TradersPost. */
const LINK = 'portfolio-link'

/** Why the person came back without being signed in. */
export type NotSignedIn = 'refused' | 'failed'

/** Finishes a sign-in when the person comes back from one, and says how that went. */
export async function comeBack(): Promise<'signed-in' | NotSignedIn | null> {
    const asked = new URLSearchParams(location.search)
    let result: 'signed-in' | NotSignedIn | null = null
    if (asked.has('state')) {
        const answer = location.href
        // The code goes out of the address and the history, and what was linked comes back.
        history.replaceState(null, '', `/${sessionStorage.getItem(LINK) ?? ''}`)
        sessionStorage.removeItem(LINK)
        try {
            await session.finish(answer)
            result = 'signed-in'
        } catch (error) {
            const isRefused =
                error instanceof OAuthError && error.code === 'access_denied'
            if (!isRefused) {
                console.error(`The sign-in did not finish: ${messageOf(error)}`)
            }
            result = isRefused ? 'refused' : 'failed'
        }
    }
    if (session.isSignedIn && !(await isOnlyHere(session.id))) {
        // A tab that was duplicated has a copy. Renewing it in both would end it.
        session.forget()
    }

    return result
}

/** Holds the sign-in for as long as this page is open. */
const isOnlyHere = (id: string): Promise<boolean> =>
    new Promise(resolve => {
        navigator.locks
            .request(
                `traderspost ${id}`,
                { signal: AbortSignal.timeout(HAND_OVER_MS) },
                () => {
                    resolve(true)

                    return new Promise(() => {})
                },
            )
            .catch(() => resolve(false))
    })

/** Goes to TradersPost, where the person signs in and allows this app to use their account. */
export async function signIn(): Promise<void> {
    const url = await session.start(HOME)
    sessionStorage.setItem(LINK, location.search)
    location.assign(url)
}

export async function signOut(): Promise<void> {
    await session.end()
    location.assign('/')
}
