import type {
    Account,
    AccountBook,
    Portfolio,
    Total,
} from '@traderspost/accounts'
import { wayOf } from '@traderspost/accounts/text'
import { amountIn, listOf, percentIn, profitIn } from '../text.ts'
import { isLoading, type Moment, type Trails } from '../trail.ts'
import { Pending } from '../ui/Pending.tsx'
import styles from './Totals.module.css'
import { Trail } from './Trail.tsx'

/** What the accounts are worth together, one row for each currency. */
export function Totals({
    portfolio,
    trails,
    books,
    title,
    onAll,
}: {
    portfolio: Portfolio
    trails: Trails
    books: AccountBook[]
    title: string
    /** Goes back to all accounts, or null while they are shown. */
    onAll: (() => void) | null
}) {
    const isWaiting = isLoading(books)
    const totals = isWaiting ? [] : portfolio.totals(books)
    const missing = isWaiting
        ? []
        : books
              .filter(({ balance }) => balance.now === null)
              .map(({ account }) => account)

    return (
        <section className={styles.totals} aria-label="Totals">
            <h1>
                {title}
                {onAll !== null && (
                    <button type="button" className="link" onClick={onAll}>
                        Show all accounts
                    </button>
                )}
            </h1>
            {isWaiting && (
                <div className={styles.total} aria-busy>
                    <p className={styles.value}>
                        <Pending width="8ch" />
                    </p>
                    <p>
                        <Pending width="24ch" />
                    </p>
                </div>
            )}
            {totals.map(total => (
                <OneTotal
                    key={total.currency}
                    total={total}
                    line={trails.of(total)}
                />
            ))}
            {!isWaiting && totals.length === 0 && (
                <p className={styles.without}>
                    No balance to show. What the accounts hold is below.
                </p>
            )}
            {totals.length > 0 && missing.length > 0 && (
                <p className={styles.without}>
                    Not in this total: {namesOf(missing)}.
                </p>
            )}
        </section>
    )
}

const namesOf = (accounts: Account[]) =>
    listOf(accounts.map(({ label }) => label))

function OneTotal({ total, line }: { total: Total; line: Moment[] }) {
    const { value, currency, day, dayPercent, open, dayWithout, openWithout } =
        total

    return (
        <div className={styles.total}>
            <div>
                <p className={styles.value}>{amountIn(value, currency)}</p>
                <dl>
                    <div>
                        <dt>Today</dt>
                        <dd data-way={wayOf(day)}>
                            {profitIn(day, currency)}{' '}
                            <small>{percentIn(dayPercent)}</small>
                        </dd>
                    </div>
                    <div>
                        <dt>Open profit</dt>
                        <dd data-way={wayOf(open)}>
                            {profitIn(open, currency)}
                        </dd>
                    </div>
                </dl>
                {day !== null && dayWithout.length > 0 && (
                    <p className={styles.without}>
                        Today is without {namesOf(dayWithout)}.
                    </p>
                )}
                {open !== null && openWithout.length > 0 && (
                    <p className={styles.without}>
                        Open profit is without {namesOf(openWithout)}.
                    </p>
                )}
            </div>
            {line.length > 1 && <Trail line={line} currency={currency} />}
        </div>
    )
}
