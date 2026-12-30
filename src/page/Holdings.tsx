import type {
    AccountBook,
    HeldPosition,
    Holding,
    Portfolio,
} from '@traderspost/accounts'
import {
    amountText,
    percentText,
    positionText,
    priceOrNone,
    wayOf,
} from '@traderspost/accounts/text'
import { Fragment, useState } from 'react'
import { listOf, profitIn } from '../text.ts'
import { BrokerLogo } from '../ui/BrokerLogo.tsx'
import styles from './Holdings.module.css'
import tables from './tables.module.css'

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

    return (
        <section aria-label="Positions">
            <h2>Positions</h2>
            {holdings.length === 0 ? (
                <p className={tables.empty}>{emptyText(books)}</p>
            ) : (
                <div className={tables.wrap}>
                    <table className={tables.table}>
                        <thead>
                            <tr>
                                <th scope="col">Symbol</th>
                                <th scope="col">Position</th>
                                <th scope="col">In</th>
                                <th scope="col" data-number>
                                    Average price
                                </th>
                                <th scope="col" data-number>
                                    Price
                                </th>
                                <th scope="col" data-number>
                                    Open profit
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {holdings.map(holding => (
                                <Rows
                                    key={keyOf(holding)}
                                    holding={holding}
                                    isOpen={opened.has(keyOf(holding))}
                                    onToggle={() => toggle(keyOf(holding))}
                                />
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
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

const directionOf = (quantity: number) =>
    quantity === 0
        ? 'Flat'
        : `${quantity > 0 ? 'Long' : 'Short'} ${amountText(Math.abs(quantity))}`

function Rows({
    holding,
    isOpen,
    onToggle,
}: {
    holding: Holding
    isOpen: boolean
    onToggle: () => void
}) {
    const { symbol, quantity, price, profit, currency, parts } = holding
    const [first] = parts
    if (first === undefined) {
        return null
    }
    const isOne = parts.length === 1

    return (
        <Fragment>
            <tr>
                <th scope="row" className={tables.symbol}>
                    {isOne ? (
                        symbol
                    ) : (
                        <button
                            type="button"
                            className={styles.toggle}
                            aria-expanded={isOpen}
                            onClick={onToggle}
                        >
                            {symbol}
                        </button>
                    )}
                </th>
                <td
                    data-label="Position"
                    data-way={
                        quantity === 0 ? '' : quantity > 0 ? 'up' : 'down'
                    }
                >
                    {directionOf(quantity)}
                </td>
                <td data-label="In">
                    {isOne ? (
                        <AccountName book={first.book} />
                    ) : (
                        <Accounts parts={parts} />
                    )}
                </td>
                <td data-number data-label="Average price">
                    {isOne ? priceOrNone(first.position.averageEntryPrice) : ''}
                </td>
                <td data-number data-label="Price">
                    {priceOrNone(price)}
                </td>
                <td
                    data-number
                    data-label="Open profit"
                    data-way={wayOf(profit)}
                >
                    {profitIn(profit, currency ?? 'USD')}{' '}
                    {isOne && (
                        <small>{percentText(first.position, price)}</small>
                    )}
                </td>
            </tr>
            {isOpen &&
                !isOne &&
                parts.map(part => (
                    <Part key={part.book.account.key} {...part} />
                ))}
        </Fragment>
    )
}

/** What one of the accounts holds of it. */
function Part({
    book,
    position,
}: {
    book: AccountBook
    position: HeldPosition
}) {
    const profit = book.profitOf(position)

    return (
        <tr className={styles.part}>
            <th scope="row">
                <span className="hint">{positionText(position)}</span>
            </th>
            <td
                data-label="Position"
                data-way={position.side === 'long' ? 'up' : 'down'}
            >
                {directionOf(
                    Number(position.quantity) *
                        (position.side === 'long' ? 1 : -1),
                )}
            </td>
            <td data-label="In">
                <AccountName book={book} />
            </td>
            <td data-number data-label="Average price">
                {priceOrNone(position.averageEntryPrice)}
            </td>
            <td data-number data-label="Price">
                {priceOrNone(book.priceOf(position))}
            </td>
            <td data-number data-label="Open profit" data-way={wayOf(profit)}>
                {profitIn(profit, position.valueCurrency ?? 'USD')}{' '}
                <small>{percentText(position, book.priceOf(position))}</small>
            </td>
        </tr>
    )
}

export const AccountName = ({ book: { account } }: { book: AccountBook }) => (
    <span className={styles.name}>
        <BrokerLogo name={account.broker} />
        {account.label}
    </span>
)

const Accounts = ({ parts }: { parts: Holding['parts'] }) => (
    <span
        className={styles.name}
        title={listOf(parts.map(({ book }) => book.account.label))}
    >
        <span className={styles.stack}>
            {[...new Set(parts.map(({ book }) => book.account.broker))].map(
                broker => (
                    <BrokerLogo key={broker} name={broker} />
                ),
            )}
        </span>
        {parts.length} accounts
    </span>
)
