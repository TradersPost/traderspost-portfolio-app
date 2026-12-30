import {
    type AccountBook,
    type Portfolio,
    Store,
    type Total,
} from '@traderspost/accounts'

/** One moment of the line. */
export interface Moment {
    at: number
    value: number
}

/** Three hours, one a second. */
const MOST = 10_800

/** Adds a moment. An old line loses every other moment instead of its start. */
export function withMoment(line: Moment[], moment: Moment): Moment[] {
    const kept = line.length < MOST ? line : line.filter((_, i) => i % 2 === 0)

    return [...kept, moment]
}

/** Where each moment is in a box of this size, with the lowest value at the bottom. A line that did not move is in the middle. */
export function pointsOf(
    line: Moment[],
    width: number,
    height: number,
): [x: number, y: number][] {
    const [first] = line
    const last = line.at(-1)
    if (first === undefined || last === undefined) {
        return []
    }
    const values = line.map(({ value }) => value)
    const low = values.reduce((a, b) => Math.min(a, b))
    const high = values.reduce((a, b) => Math.max(a, b))
    const time = last.at - first.at || 1

    return line.map(({ at, value }) => [
        ((at - first.at) / time) * width,
        high === low
            ? height / 2
            : height - ((value - low) / (high - low)) * height,
    ])
}

const EVERY_MS = 1_000

/** How each total moved since the page was opened, whether it is shown or not: TradersPost has no history of it. */
export class Trails extends Store {
    #lines = new Map<string, Moment[]>()
    #portfolio: Portfolio

    constructor(portfolio: Portfolio) {
        super()
        this.#portfolio = portfolio
    }

    /** Gives how to stop. */
    start(): () => void {
        const timer = setInterval(() => this.record(Date.now()), EVERY_MS)

        return () => clearInterval(timer)
    }

    record(at: number): void {
        const { books } = this.#portfolio
        const groups = new Set([
            this.#portfolio.of('live'),
            this.#portfolio.of('paper'),
            ...books.map(book => [book]),
        ])
        for (const group of groups) {
            if (isLoading(group)) {
                continue
            }
            for (const total of this.#portfolio.totals(group)) {
                const key = keyOf(total)
                // The one of a mode with one account is that of the account.
                if (this.#lines.get(key)?.at(-1)?.at !== at) {
                    this.#lines.set(
                        key,
                        withMoment(this.of(total), { at, value: total.value }),
                    )
                }
            }
        }
        this.changed()
    }

    of(total: Total): Moment[] {
        return this.#lines.get(keyOf(total)) ?? []
    }
}

const keyOf = ({ currency, accounts }: Total) =>
    [currency, ...accounts.map(({ key }) => key)].join()

/** A sum that grows with every account that is read would look like a profit. */
export const isLoading = (books: AccountBook[]): boolean =>
    books.some(({ balance }) => balance.state === 'loading')
