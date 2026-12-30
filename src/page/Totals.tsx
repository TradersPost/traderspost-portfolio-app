import type { AccountBook, Portfolio } from '@traderspost/accounts'
import { Totals as Sums } from '@traderspost/react'
import type { Trails } from '../trail.ts'
import styles from './Totals.module.css'
import { Trail } from './Trail.tsx'

/** What the accounts are worth together, one row for each currency, with the line of how it moved. */
export const Totals = ({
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
}) => (
    <section className={styles.totals} aria-label="Totals">
        <h1>
            {title}
            {onAll !== null && (
                <button type="button" className="tp-link" onClick={onAll}>
                    Show all accounts
                </button>
            )}
        </h1>
        <Sums
            portfolio={portfolio}
            books={books}
            none="No balance to show. What the accounts hold is below."
            beside={total => {
                const line = trails.of(total)

                return (
                    line.length > 1 && (
                        <Trail line={line} currency={total.currency} />
                    )
                )
            }}
        />
    </section>
)
