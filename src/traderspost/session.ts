// The sign-in to TradersPost: OAuth with PKCE, by an app without a secret that registers itself.
// It lasts as long as the tab: another tab signs in for itself.

import { messageOf } from '@traderspost/accounts'
import {
    OAuth,
    OAuthError,
    parseCallback,
    Scope,
    TokenSet,
    withMetadata,
} from '@traderspost/sdk'

const APP_NAME = 'TradersPost portfolio demo'
/** An access token lasts an hour. It is renewed this long before it ends. */
const RENEW_BEFORE_MS = 60_000

const SIGNED_IN = 'traderspost-sign-in'
const PENDING = 'traderspost-pending'
const CLIENT = 'traderspost-client'

/** This app only looks: it asks for nothing that could send an order. */
const SCOPES: Scope[] = [
    Scope.ReadAccount,
    Scope.ReadTrading,
    Scope.StreamMarket,
    Scope.StreamTrading,
]

/** A token set hides its tokens when it is written as JSON, so its parts are written one by one. */
interface Stored {
    /** Of this sign-in, to know a copy of it by. */
    id: string
    accessToken: string
    refreshToken: string
    expiresAt?: string | undefined
    scopes: Scope[]
}

/** What is kept while the person is at TradersPost. */
interface Pending {
    state: string
    codeVerifier: string
    redirectUri: string
    issuer: string
}

/** There is nobody signed in, or the sign-in ended. */
export class SignedOutError extends Error {}

export class Session {
    readonly #api: string
    readonly #tab: Storage
    readonly #browser: Storage
    #id = ''
    #tokens: TokenSet | null = null
    /** The refresh token that was never sent. Sending one twice ends the whole sign-in. */
    #unsent = ''
    #renewing: Promise<string> | null = null

    /** `tab` forgets when the tab closes and has the tokens. `browser` stays, and only has the ID of this app. */
    constructor(
        api: string,
        { tab, browser }: { tab: Storage; browser: Storage },
    ) {
        this.#api = api
        this.#tab = tab
        this.#browser = browser
        const stored = read<Stored>(tab, `${SIGNED_IN} ${api}`)
        if (stored !== null) {
            this.#id = stored.id
            this.#keep(
                new TokenSet({
                    accessToken: stored.accessToken,
                    refreshToken: stored.refreshToken,
                    scopes: stored.scopes,
                    expiresAt:
                        stored.expiresAt === undefined
                            ? undefined
                            : new Date(stored.expiresAt),
                }),
            )
        }
    }

    get id(): string {
        return this.#id
    }

    get isSignedIn(): boolean {
        return this.#tokens !== null
    }

    /** What the person allowed, which can be less than was asked for. */
    get scopes(): Scope[] {
        return this.#tokens?.scopes ?? []
    }

    /** Starts a sign-in and gives the page of TradersPost to send the person to. */
    async start(redirectUri: string): Promise<string> {
        const metadata = await new OAuth({ baseUrl: this.#api }).discover()
        const clientId = this.#clientId ?? (await this.#register(redirectUri))
        const { url, state, codeVerifier } = await new OAuth(
            withMetadata({ baseUrl: this.#api, clientId }, metadata),
        ).newAuthorizationRequest({
            redirectUri,
            scopes: SCOPES,
        })
        const pending: Pending = {
            state,
            codeVerifier,
            redirectUri,
            issuer: metadata.issuer,
        }
        this.#tab.setItem(PENDING, JSON.stringify(pending))

        return url
    }

    /** Takes the answer the browser came back with. The code in it works once, so it is never sent again. */
    async finish(callbackUrl: string): Promise<void> {
        const pending = read<Pending>(this.#tab, PENDING)
        this.#tab.removeItem(PENDING)
        if (pending === null) {
            throw new SignedOutError('This sign-in is over. Start it again.')
        }
        const { state, codeVerifier, redirectUri, issuer } = pending
        const code = parseCallback(callbackUrl, state, issuer)
        const before = this.#unsent
        this.#keep(
            await this.#oauth().exchange({ code, redirectUri, codeVerifier }),
        )
        this.#id = crypto.randomUUID()
        this.#store()
        if (before !== '') {
            // The sign-in this one takes the place of.
            await this.#revoke(before)
        }
    }

    /** The access token for a call to the API, renewed when it is about to end. */
    async token(): Promise<string> {
        if (this.#tokens === null) {
            throw new SignedOutError('Sign in to TradersPost.')
        }
        if (!this.#tokens.expired(RENEW_BEFORE_MS)) {
            return this.#tokens.accessToken
        }
        // Calls that come together wait for the same renewal.
        this.#renewing ??= this.#renew().finally(() => {
            this.#renewing = null
        })

        return this.#renewing
    }

    /** Ends the sign-in at TradersPost too, its access tokens and live streams with it. */
    async end(): Promise<void> {
        await this.#renewing?.catch(() => undefined)
        const token = this.#unsent || this.#tokens?.accessToken
        this.forget()
        if (token) {
            await this.#revoke(token)
        }
    }

    /** Forgets the sign-in in this tab only: TradersPost ended it, or it belongs to another tab. */
    forget(): void {
        this.#tokens = null
        this.#unsent = ''
        this.#store()
    }

    async #renew(): Promise<string> {
        const spent = this.#unsent
        if (spent === '') {
            this.forget()
            throw new SignedOutError('Your sign-in has ended. Sign in again.')
        }
        // Gone from here and from the tab before it is sent, so that nothing can send it twice.
        this.#unsent = ''
        this.#store()
        try {
            const tokens = await this.#oauth().refresh({ refreshToken: spent })
            this.#keep(tokens)
            this.#store()

            return tokens.accessToken
        } catch (error) {
            console.error(`The sign-in was not renewed: ${messageOf(error)}`)
            if (error instanceof OAuthError && error.retryable) {
                // Too many requests: this answer did not spend it.
                this.#unsent = spent
                this.#store()
                throw error
            }
            this.forget()
            throw new SignedOutError('Your sign-in has ended. Sign in again.')
        }
    }

    /** Each browser is an app of its own at TradersPost, made once. On this computer the port can change. */
    async #register(redirectUri: string): Promise<string> {
        const address = new URL(redirectUri)
        if (address.hostname === '127.0.0.1') {
            address.port = ''
        }
        const { clientId } = await new OAuth({ baseUrl: this.#api }).register({
            name: APP_NAME,
            redirectUris: [address.href],
        })
        this.#browser.setItem(`${CLIENT} ${this.#api}`, clientId)

        return clientId
    }

    async #revoke(token: string): Promise<void> {
        await this.#oauth()
            .revoke(token)
            .catch((error: unknown) => console.error(messageOf(error)))
    }

    get #clientId(): string | null {
        return this.#browser.getItem(`${CLIENT} ${this.#api}`)
    }

    #oauth(): OAuth {
        return new OAuth({
            baseUrl: this.#api,
            clientId: this.#clientId ?? '',
        })
    }

    #keep(tokens: TokenSet): void {
        this.#tokens = tokens
        this.#unsent = tokens.refreshToken
    }

    #store(): void {
        const key = `${SIGNED_IN} ${this.#api}`
        if (this.#tokens === null) {
            this.#tab.removeItem(key)

            return
        }
        const stored: Stored = {
            id: this.#id,
            accessToken: this.#tokens.accessToken,
            refreshToken: this.#unsent,
            expiresAt: this.#tokens.expiresAt?.toISOString(),
            scopes: this.#tokens.scopes,
        }
        this.#tab.setItem(key, JSON.stringify(stored))
    }
}

function read<T>(storage: Storage, key: string): T | null {
    const value = storage.getItem(key)

    return value === null ? null : (JSON.parse(value) as T)
}
