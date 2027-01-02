import type { AccountBook, Portfolio, Signals } from '@traderspost/accounts'
import {
    CONNECT_PAGE,
    Segments,
    SettingsButton,
    SignalToasts,
    TopBar,
    useStore,
} from '@traderspost/react'
import { buttonVariants } from '@traderspost/ui/button'
import { useEffect, useState } from 'react'
import { theme } from '../theme.ts'
import { signIn } from '../traderspost/sign-in.ts'
import { Trails } from '../trail.ts'
import { Accounts } from './Accounts.tsx'
import { Holdings } from './Holdings.tsx'
import { Orders } from './Orders.tsx'
import styles from './PortfolioPage.module.css'
import { Totals } from './Totals.tsx'

/** Prices come faster than anyone reads. */
const DRAW_MS = 100

/** Real money or paper: the two are never added up. */
const MODES = [
    ['live', 'Live'],
    ['paper', 'Paper'],
] as const

const signOut = () => signIn.end()

/** Everything the person has at their brokers, on one page. */
export function PortfolioPage({
    portfolio,
    signals,
}: {
    portfolio: Portfolio
    signals: Signals
}) {
    useStore(portfolio, DRAW_MS)
    const [trails] = useState(() => new Trails(portfolio))
    useStore(trails)
    useEffect(() => trails.start(), [trails])
    const [mode, setMode] = useState<'live' | 'paper'>(() =>
        portfolio.of('live').length > 0 ? 'live' : 'paper',
    )
    const [chosen, setChosen] = useState<AccountBook | null>(null)
    const all = portfolio.of(mode)
    const books = chosen === null ? all : [chosen]
    if (portfolio.books.length === 0) {
        return (
            <>
                <TopBar status="No accounts" kind="wait" onSignOut={signOut} />
                <main className={styles.none}>
                    <h1>Connect your first broker</h1>
                    <p>Its accounts are here as soon as you have.</p>
                    <a
                        href={CONNECT_PAGE}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonVariants({ size: 'lg' })}
                    >
                        Connect a broker in TradersPost
                    </a>
                </main>
            </>
        )
    }
    const [status, kind] = statusOf(all)

    return (
        <>
            <TopBar
                status={status}
                kind={kind}
                end={<SettingsButton theme={theme} signals={signals} />}
                onSignOut={signOut}
            >
                <Segments
                    label="Accounts to show"
                    name="mode"
                    value={mode}
                    options={MODES.map(([one, name]) => [
                        one,
                        `${name} ${portfolio.of(one).length}`,
                    ])}
                    disabled={MODES.map(([one]) => one).filter(
                        one => portfolio.of(one).length === 0,
                    )}
                    onChoose={next => {
                        setMode(next === 'live' ? 'live' : 'paper')
                        setChosen(null)
                    }}
                />
            </TopBar>
            <main className={styles.page}>
                <Totals
                    portfolio={portfolio}
                    trails={trails}
                    books={books}
                    title={
                        chosen?.account.label ??
                        (mode === 'live' ? 'All live accounts' : 'All paper')
                    }
                    onAll={chosen === null ? null : () => setChosen(null)}
                />
                <Accounts
                    books={all}
                    chosen={chosen}
                    onChoose={book =>
                        setChosen(old => (old === book ? null : book))
                    }
                />
                <Holdings portfolio={portfolio} books={books} />
                <Orders portfolio={portfolio} books={books} />
            </main>
            <SignalToasts signals={signals} />
        </>
    )
}

/** Whether what is shown moves by itself. */
function statusOf(books: AccountBook[]): [text: string, kind: 'live' | 'wait'] {
    const links = books.map(({ link }) => link)
    if (links.every(link => link === 'live')) {
        return ['Live', 'live']
    }
    if (links.includes('elsewhere')) {
        return ['Open in another tab', 'wait']
    }
    const live = links.filter(link => link === 'live').length

    // The stream of a broker that cannot be reached never opens, and its row says so.
    const isWaiting = books.some(
        ({ link, read }) => link === 'connecting' && read !== 'failed',
    )

    return isWaiting
        ? ['Connecting', 'wait']
        : links.includes('lost')
          ? ['Reconnecting', 'wait']
          : [`${live} of ${links.length} accounts live`, 'wait']
}
