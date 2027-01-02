import type { AccountBook } from '@traderspost/accounts'
import {
    amountIn,
    profitIn,
    signedPercent,
    wayOf,
} from '@traderspost/accounts/text'
import { BrokerLogo, Button, Pending, Table } from '@traderspost/react'
import { noteOf } from '../text.ts'
import styles from './Accounts.module.css'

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
            <Table
                cards="named"
                rows={books}
                keyOfRow={({ account }) => account.key}
                isChosen={book => book === chosen}
                onOpen={onChoose}
                columns={[
                    {
                        name: 'Account',
                        isHead: true,
                        cell: book => (
                            <Name
                                book={book}
                                isChosen={book === chosen}
                                onChoose={() => onChoose(book)}
                            />
                        ),
                    },
                    {
                        name: 'Value',
                        isNumber: true,
                        cell: book => (
                            <Value
                                book={book}
                                largest={
                                    largest.get(
                                        book.balance.now?.currency ?? '',
                                    ) ?? 0
                                }
                            />
                        ),
                    },
                    {
                        name: 'Today',
                        isNumber: true,
                        cell: ({ balance: { state, now } }) => (
                            <Amount
                                isLoading={state === 'loading'}
                                amount={now?.day ?? null}
                                currency={now?.currency}
                                percent={signedPercent(now?.dayPercent ?? null)}
                            />
                        ),
                    },
                    {
                        name: 'Open profit',
                        isNumber: true,
                        cell: ({
                            balance: { state, now },
                            read,
                            openProfit,
                        }) => (
                            <Amount
                                isLoading={state === 'loading'}
                                amount={
                                    now?.open ??
                                    (read === 'ready' ? openProfit : null)
                                }
                                currency={now?.currency}
                            />
                        ),
                    },
                    {
                        name: 'Positions',
                        isNumber: true,
                        cell: book => countOf(book, book.positions.size),
                    },
                    {
                        name: 'Open orders',
                        isNumber: true,
                        cell: book => countOf(book, book.working.length),
                    },
                ]}
            />
        </section>
    )
}

/** The button does what a click on the row does, for a keyboard. */
function Name({
    book,
    isChosen,
    onChoose,
}: {
    book: AccountBook
    isChosen: boolean
    onChoose: () => void
}) {
    const { broker, label } = book.account
    const note = noteOf(book)

    return (
        <Button
            look="bare"
            size="none"
            className={styles.account}
            aria-pressed={isChosen}
            onClick={onChoose}
        >
            <BrokerLogo name={broker} className={styles.logo ?? ''} />
            <span>
                <strong>{label}</strong>
                {note !== '' && <small>{note}</small>}
            </span>
        </Button>
    )
}

/** What it is worth, and how large that is beside the others. */
function Value({
    book: {
        balance: { state, now },
    },
    largest,
}: {
    book: AccountBook
    largest: number
}) {
    const part = largest > 0 ? Math.max(0, (now?.value ?? 0) / largest) : 0

    return (
        <span className={styles.value}>
            {state === 'loading' ? (
                <Pending width="8ch" />
            ) : now === null ? (
                '–'
            ) : (
                amountIn(now.value, now.currency)
            )}
            <i style={{ width: `${100 * part}%` }} />
        </span>
    )
}

const Amount = ({
    isLoading,
    amount,
    currency = 'USD',
    percent = '',
}: {
    isLoading: boolean
    amount: number | null
    currency?: string | undefined
    percent?: string
}) =>
    isLoading ? (
        <Pending width="8ch" />
    ) : (
        <span data-way={wayOf(amount)}>
            {profitIn(amount, currency)} <small>{percent}</small>
        </span>
    )

const countOf = ({ read }: AccountBook, count: number) =>
    read === 'loading' ? (
        <Pending width="2ch" />
    ) : read === 'failed' ? (
        '–'
    ) : (
        count
    )
