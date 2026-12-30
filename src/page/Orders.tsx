import {
    type AccountBook,
    orderTime,
    type Portfolio,
} from '@traderspost/accounts'
import {
    amountText,
    capitalized,
    sizeOf,
    typeOf,
    waitsFor,
    wayOfSide,
    when,
} from '@traderspost/accounts/text'
import { AccountName } from './Holdings.tsx'
import tables from './tables.module.css'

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
                <p className={tables.empty}>
                    {books.some(({ read }) => read === 'loading')
                        ? 'Reading your orders'
                        : 'No open orders.'}
                </p>
            ) : (
                <div className={tables.wrap}>
                    <table className={tables.table}>
                        <thead>
                            <tr>
                                <th scope="col">Symbol</th>
                                <th scope="col">Side</th>
                                <th scope="col">In</th>
                                <th scope="col">Type</th>
                                <th scope="col" data-number>
                                    Quantity
                                </th>
                                <th scope="col" data-number>
                                    Price
                                </th>
                                <th scope="col" data-number>
                                    Time
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(({ book, order }) => (
                                <tr key={`${book.account.key} ${order.id}`}>
                                    <th scope="row" className={tables.symbol}>
                                        {order.symbol}
                                    </th>
                                    <td
                                        data-label="Side"
                                        data-way={wayOfSide(order.side)}
                                    >
                                        {capitalized(order.side)}
                                    </td>
                                    <td data-label="In">
                                        <AccountName book={book} />
                                    </td>
                                    <td data-label="Type">{typeOf(order)}</td>
                                    <td data-number data-label="Quantity">
                                        {Number(order.filledQuantity) > 0
                                            ? `${amountText(order.filledQuantity)} of ${sizeOf(order)}`
                                            : sizeOf(order)}
                                    </td>
                                    <td data-number data-label="Price">
                                        {waitsFor(order)}
                                    </td>
                                    <td data-number data-label="Time">
                                        {when(orderTime(order))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}
