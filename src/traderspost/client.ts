// The TradersPost API, called from the page with the SDK.
import { createClient } from '@traderspost/sdk'
import { API } from '../config.ts'
import { SignedOutError } from './session.ts'
import { session } from './signed-in.ts'

const RETRIES = 2

/** Reads that came too fast are read again when the API says so. Nothing that changes something is ever sent again. */
const patientFetch: typeof fetch = async (input, init) => {
    for (let tries = 0; ; tries++) {
        const response = await fetch(input, init)
        const isRead = (init?.method ?? 'GET') === 'GET'
        if (response.status !== 429 || !isRead || tries === RETRIES) {
            return response
        }
        const seconds = Number(response.headers.get('Retry-After') ?? 1)
        await new Promise(resolve => setTimeout(resolve, seconds * 1000))
    }
}

/** The page starts over and asks to sign in. */
function startOver(): void {
    session.forget()
    location.reload()
}

export const traderspost = createClient({
    baseUrl: API,
    tokenProvider: async () => {
        try {
            return await session.token()
        } catch (error) {
            if (error instanceof SignedOutError) {
                startOver()
            }
            throw error
        }
    },
    fetch: patientFetch,
    onResponse: ({ status }) => {
        if (status === 401) {
            // The sign-in was ended somewhere else, as in the account settings.
            startOver()
        }
    },
})
