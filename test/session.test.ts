import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { Session, SignedOutError } from '../src/traderspost/session.ts'

function storage(): Storage {
    const kept = new Map<string, string>()

    return {
        getItem: (key: string) => kept.get(key) ?? null,
        setItem: (key: string, value: string) => void kept.set(key, value),
        removeItem: (key: string) => void kept.delete(key),
        key: (index: number) => [...kept.keys()][index] ?? null,
        clear: () => kept.clear(),
        get length() {
            return kept.size
        },
    }
}

const all = (kept: Storage): string =>
    Array.from({ length: kept.length }, (_, index) =>
        kept.getItem(kept.key(index) ?? ''),
    ).join()

const REDIRECT = 'http://127.0.0.1:8900/'

let server: Server
let api: string
let tab: Storage
let browser: Storage
let registered: string[]
/** What came to the token and revocation endpoints. */
let sent: URLSearchParams[]
let lifetime: number
let refusal: { status: number; error: string } | null

beforeEach(async () => {
    sent = []
    lifetime = 3600
    refusal = null
    tab = storage()
    browser = storage()
    registered = []
    server = createServer(async (request, response) => {
        let body = ''
        for await (const part of request) {
            body += part
        }
        const answer = (value: unknown, status = 200) => {
            response.writeHead(status, { 'Content-Type': 'application/json' })
            response.end(JSON.stringify(value))
        }
        const path = request.url ?? ''
        if (path.startsWith('/.well-known/')) {
            answer({
                issuer: api,
                authorization_endpoint: `${api}/oauth/authorize`,
                token_endpoint: `${api}/oauth/token`,
                registration_endpoint: `${api}/oauth/register`,
                revocation_endpoint: `${api}/oauth/revoke`,
                response_types_supported: ['code'],
                code_challenge_methods_supported: ['S256'],
            })
        } else if (path === '/oauth/register') {
            registered.push(...JSON.parse(body).redirect_uris)
            answer({ client_id: 'client', ...JSON.parse(body) }, 201)
        } else {
            sent.push(new URLSearchParams(body))
            if (path === '/oauth/token' && refusal !== null) {
                answer({ error: refusal.error }, refusal.status)
            } else {
                answer({
                    access_token: `access${sent.length}`,
                    refresh_token: `refresh${sent.length}`,
                    token_type: 'Bearer',
                    expires_in: lifetime,
                    scope: 'read:account read:trading',
                })
            }
        }
    })
    await new Promise<void>(done => server.listen(0, '127.0.0.1', done))
    api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterEach(() => {
    server.closeAllConnections()
    server.close()
})

const open = (at = api) => new Session(at, { tab, browser })

async function signIn(session: Session): Promise<void> {
    const url = new URL(await session.start(REDIRECT))
    const state = url.searchParams.get('state')
    await session.finish(
        `${REDIRECT}?code=abc&state=${state}&iss=${encodeURIComponent(api)}`,
    )
}

test('never asks to trade', async () => {
    const url = new URL(await open().start(REDIRECT))

    expect(url.searchParams.get('scope')).toContain('read:trading')
    expect(url.searchParams.get('scope')).not.toContain('write')
})

test('keeps the sign-in for a reload, in the tab only', async () => {
    await signIn(open())
    const again = open()

    expect(await again.token()).toBe('access1')
    expect(again.scopes).toEqual(['read:account', 'read:trading'])
    expect(all(browser)).not.toMatch(/access|refresh/)
})

test('finishes in the page that comes back, and registers once for every port', async () => {
    const url = new URL(await open().start(REDIRECT))
    const back = `${REDIRECT}?code=abc&state=${url.searchParams.get('state')}&iss=${encodeURIComponent(api)}`
    const session = open()
    await session.finish(back)
    await session.start('http://127.0.0.1:9000/')

    expect(session.isSignedIn).toBe(true)
    expect(registered).toEqual(['http://127.0.0.1/'])
    await expect(open().finish(back)).rejects.toThrow('state_mismatch')
})

test('does not use a sign-in of another API', async () => {
    await signIn(open())

    expect(open('https://api.example.com').isSignedIn).toBe(false)
})

test('refuses an answer that belongs to another sign-in', async () => {
    const session = open()
    await session.start(REDIRECT)

    await expect(
        session.finish(
            `${REDIRECT}?code=abc&state=other&iss=${encodeURIComponent(api)}`,
        ),
    ).rejects.toThrow()
    expect(session.isSignedIn).toBe(false)
    expect(sent).toHaveLength(0)
})

test('renews once for calls that come together', async () => {
    const session = open()
    lifetime = 30
    await signIn(session)
    lifetime = 3600

    expect(
        await Promise.all([session.token(), session.token(), session.token()]),
    ).toEqual(['access2', 'access2', 'access2'])
    expect(sent.slice(1).map(body => body.get('refresh_token'))).toEqual([
        'refresh1',
    ])
})

test('never sends a refresh token again after an unclear failure', async () => {
    const session = open()
    lifetime = 30
    await signIn(session)
    refusal = { status: 500, error: 'server_error' }

    await expect(session.token()).rejects.toThrow(SignedOutError)
    await expect(session.token()).rejects.toThrow(SignedOutError)
    expect(sent).toHaveLength(2)
    expect(all(tab)).not.toContain('refresh1')
})

test('signing out ends the sign-in at TradersPost and here', async () => {
    const session = open()
    await signIn(session)
    await session.end()

    expect(sent.at(-1)?.get('token')).toBe('refresh1')
    expect(session.isSignedIn).toBe(false)
    expect(open().isSignedIn).toBe(false)
})

test('signing in again ends the sign-in it takes the place of', async () => {
    const session = open()
    await signIn(session)
    await signIn(session)

    expect(sent.at(-1)?.get('token')).toBe('refresh1')
    expect(await session.token()).toBe('access2')
})
