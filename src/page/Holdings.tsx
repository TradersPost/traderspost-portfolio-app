import type { AccountBook, Holding, Portfolio } from '@traderspost/accounts'
import {
    heldText,
    percentText,
    priceOrNone,
    profitIn,
    wayOf,
} from '@traderspost/accounts/text'
import { AccountName, AccountNames, Button, Table } from '@traderspost/react'
import { useState } from 'react'
import styles from './Holdings.module.css'

/** What is held of a symbol, together or in one account. */
interface Row {
    key: string
    symbol: string
    /** Less than zero is short. */
    quantity: number
    price: number | null
    profit: number | null
    currency: string
    parts: Holding['parts']
    /** Whether it is one account of the row above it. */
    isPart: boolean
}

const keyOf = ({ symbol, assetClass }: Holding) => `${assetClass} ${symbol}`

/** What is held, by symbol: the same future in three accounts is one row, which opens to the three. */
export function Holdings({
    portfolio,
    books,
}: {
    portfolio: Portfolio
    books: AccountBook[]
}) {
    const [opened, setOpened] = useState<ReadonlySet<string>>(new Set())
    const holdings = portfolio
        .holdings(books)
        .sort((a, b) => a.symbol.localeCompare(b.symbol))
    const toggle = (key: string) =>
        setOpened(old => {
            const next = new Set(old)
            if (!next.delete(key)) {
                next.add(key)
            }

            return next
        })
    const rows = holdings.flatMap(holding => {
        const { parts } = holding
        const isOpen = parts.length > 1 && opened.has(keyOf(holding))

        return [
            {
                ...holding,
                key: keyOf(holding),
                currency: holding.currency ?? 'USD',
                isPart: false,
            },
            ...(isOpen ? parts.map(part => rowOf(holding, part)) : []),
        ]
    })

    return (
        <section aria-label="Positions">
            <h2>Positions</h2>
            {rows.length === 0 ? (
                <p className={styles.empty}>{emptyText(books)}</p>
            ) : (
                <Table
                    cards="named"
                    rows={rows}
                    keyOfRow={({ key }) => key}
                    levelOf={({ isPart }) => (isPart ? 1 : 0)}
                    columns={[
                        {
                            name: 'Symbol',
                            isHead: true,
                            cell: ({ key, symbol, parts, isPart }) =>
                                isPart ? (
                                    <span className={styles.hint}>
                                        {symbol}
                                    </span>
                                ) : parts.length === 1 ? (
                                    symbol
                                ) : (
                                    <Button
                                        look="bare"
                                        size="none"
                                        className={styles.toggle}
                                        aria-expanded={opened.has(key)}
                                        onClick={() => toggle(key)}
                                    >
                                        {symbol}
                                    </Button>
                                ),
                        },
                        {
                            name: 'Position',
                            cell: ({ quantity }) => (
                                <span data-way={wayOf(quantity)}>
                                    {heldText(quantity)}
                                </span>
                            ),
                        },
                        { name: 'In', cell: ({ parts }) => whose(parts) },
                        {
                            name: 'Average price',
                            isNumber: true,
                            cell: ({ parts: [first, ...others] }) =>
                                first === undefined || others.length > 0
                                    ? ''
                                    : priceOrNone(
                                          first.position.averageEntryPrice,
                                      ),
                        },
                        {
                            name: 'Price',
                            isNumber: true,
                            cell: ({ price }) => priceOrNone(price),
                        },
                        {
                            name: 'Open profit',
                            isNumber: true,
                            cell: ({
                                profit,
                                currency,
                                price,
                                parts: [first, ...others],
                            }) => (
                                <span data-way={wayOf(profit)}>
                                    {profitIn(profit, currency)}{' '}
                                    {first !== undefined &&
                                        others.length === 0 && (
                                            <small>
                                                {percentText(
                                                    first.position,
                                                    price,
                                                )}
                                            </small>
                                        )}
                                </span>
                            ),
                        },
                    ]}
                />
            )}
        </section>
    )
}

/** What one of the accounts holds of it. */
function rowOf(holding: Holding, part: Holding['parts'][number]): Row {
    const { book, position } = part

    return {
        key: `${keyOf(holding)} ${book.account.key}`,
        symbol: holding.symbol,
        quantity:
            Number(position.quantity) * (position.side === 'long' ? 1 : -1),
        price: book.priceOf(position),
        profit: book.profitOf(position),
        currency: position.valueCurrency ?? 'USD',
        parts: [part],
        isPart: true,
    }
}

const whose = (parts: Holding['parts']) => {
    const [first, ...others] = parts.map(({ book }) => book.account)

    return first === undefined || others.length > 0 ? (
        <AccountNames accounts={parts.map(({ book }) => book.account)} />
    ) : (
        <AccountName account={first} />
    )
}

function emptyText(books: AccountBook[]): string {
    if (books.some(({ read }) => read === 'loading')) {
        return 'Reading what you hold'
    }

    return books.every(({ read }) => read === 'failed')
        ? 'What is held here could not be read.'
        : 'No open positions.'
}
