import {
    type AccountBook,
    orderTime,
    type Portfolio,
} from '@traderspost/accounts'
import {
    capitalized,
    filledText,
    typeOf,
    waitsFor,
    wayOfSide,
    when,
} from '@traderspost/accounts/text'
import { AccountName, Table } from '@traderspost/react'
import styles from './Holdings.module.css'

/** The orders that wait at the brokers, the newest first. */
export function Orders({
    portfolio,
    books,
}: {
    portfolio: Portfolio
    books: AccountBook[]
}) {
    const orders = portfolio.working(books)

    return (
        <section aria-label="Open orders">
            <h2>Open orders</h2>
            {orders.length === 0 ? (
                <p className={styles.empty}>
                    {books.some(({ read }) => read === 'loading')
                        ? 'Reading your orders'
                        : 'No open orders.'}
                </p>
            ) : (
                <Table
                    cards="named"
                    rows={orders}
                    keyOfRow={({ book, order }) =>
                        `${book.account.key} ${order.id}`
                    }
                    columns={[
                        {
                            name: 'Symbol',
                            isHead: true,
                            cell: ({ order }) => order.symbol,
                        },
                        {
                            name: 'Side',
                            cell: ({ order }) => (
                                <span data-way={wayOfSide(order.side)}>
                                    {capitalized(order.side)}
                                </span>
                            ),
                        },
                        {
                            name: 'In',
                            cell: ({ book }) => (
                                <AccountName account={book.account} />
                            ),
                        },
                        { name: 'Type', cell: ({ order }) => typeOf(order) },
                        {
                            name: 'Quantity',
                            isNumber: true,
                            cell: ({ order }) => filledText(order),
                        },
                        {
                            name: 'Price',
                            isNumber: true,
                            cell: ({ order }) => waitsFor(order),
                        },
                        {
                            name: 'Time',
                            isNumber: true,
                            cell: ({ order }) => when(orderTime(order)),
                        },
                    ]}
                />
            )}
        </section>
    )
}
