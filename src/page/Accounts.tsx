import type { AccountBook } from '@traderspost/accounts'
import { wayOf } from '@traderspost/accounts/text'
import { amountIn, noteOf, percentIn, profitIn } from '../text.ts'
import { BrokerLogo } from '../ui/BrokerLogo.tsx'
import { Pending } from '../ui/Pending.tsx'
import styles from './Accounts.module.css'
import tables from './tables.module.css'

/** Each account in a row. A click shows only that one in the rest of the page. */
export function Accounts({
    books,
    chosen,
    onChoose,
}: {
    books: AccountBook[]
    chosen: AccountBook | null
    onChoose: (book: AccountBook) => void
}) {
    /** Only amounts in the same currency can be compared. */
    const largest = new Map<string, number>()
    for (const { balance } of books) {
        const { currency = '', value = 0 } = balance.now ?? {}
        largest.set(currency, Math.max(largest.get(currency) ?? 0, value))
    }

    return (
        <section>
            <h2>Accounts</h2>
            <div className={tables.wrap}>
                <table className={tables.table}>
                    <thead>
                        <tr>
                            <th scope="col">Account</th>
                            <th scope="col" data-number>
                                Value
                            </th>
                            <th scope="col" data-number>
                                Today
                            </th>
                            <th scope="col" data-number>
                                Open profit
                            </th>
                            <th scope="col" data-number>
                                Positions
                            </th>
                            <th scope="col" data-number>
                                Open orders
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {books.map(book => (
                            <Row
                                key={book.account.key}
                                book={book}
                                largest={
                                    largest.get(
                                        book.balance.now?.currency ?? '',
                                    ) ?? 0
                                }
                                isChosen={book === chosen}
                                onChoose={() => onChoose(book)}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    )
}

function Row({
    book,
    largest,
    isChosen,
    onChoose,
}: {
    book: AccountBook
    largest: number
    isChosen: boolean
    onChoose: () => void
}) {
    const { account, balance, read } = book
    const worth = balance.now
    const isLoading = balance.state === 'loading'
    const currency = worth?.currency ?? 'USD'
    const note = noteOf(book)
    const amount = (text: string) =>
        isLoading ? <Pending width="8ch" /> : text
    const count = (number: number) =>
        read === 'loading' ? (
            <Pending width="2ch" />
        ) : read === 'failed' ? (
            '–'
        ) : (
            number
        )
    const open = worth?.open ?? (read === 'ready' ? book.openProfit : null)

    return (
        // The button in it does the same with a keyboard.
        <tr
            className={styles.row}
            data-chosen={isChosen || undefined}
            aria-busy={isLoading || undefined}
            onClick={onChoose}
        >
            <th scope="row">
                <button
                    type="button"
                    className={styles.account}
                    aria-pressed={isChosen}
                    onClick={event => {
                        event.stopPropagation()
                        onChoose()
                    }}
                >
                    <BrokerLogo
                        name={account.broker}
                        className={styles.logo ?? ''}
                    />
                    <span>
                        <strong>{account.label}</strong>
                        {note !== '' && <small>{note}</small>}
                    </span>
                </button>
            </th>
            <td data-number data-label="Value">
                <span className={styles.value}>
                    {amount(
                        worth === null ? '–' : amountIn(worth.value, currency),
                    )}
                    <i
                        style={{
                            width: `${largest > 0 ? Math.max(0, (100 * (worth?.value ?? 0)) / largest) : 0}%`,
                        }}
                    />
                </span>
            </td>
            <td
                data-number
                data-label="Today"
                data-way={wayOf(worth?.day ?? null)}
            >
                {amount(profitIn(worth?.day ?? null, currency))}{' '}
                <small>{percentIn(worth?.dayPercent ?? null)}</small>
            </td>
            <td data-number data-label="Open profit" data-way={wayOf(open)}>
                {amount(profitIn(open, currency))}
            </td>
            <td data-number data-label="Positions">
                {count(book.positions.size)}
            </td>
            <td data-number data-label="Open orders">
                {count(book.working.length)}
            </td>
        </tr>
    )
}
