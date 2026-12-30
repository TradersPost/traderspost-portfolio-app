import { when } from '@traderspost/accounts/text'
import { type PointerEvent, useState } from 'react'
import { amountIn, profitIn } from '../text.ts'
import { type Moment, pointsOf } from '../trail.ts'
import styles from './Trail.module.css'

const WIDTH = 600
const HEIGHT = 120

/** A line of what the accounts were worth since the page was opened. */
export function Trail({
    line,
    currency,
}: {
    line: Moment[]
    currency: string
}) {
    const [looked, setLooked] = useState<number | null>(null)
    const points = pointsOf(line, WIDTH, HEIGHT)
    const path = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    const [start] = line
    const moment = line[looked ?? line.length - 1] ?? line.at(-1)
    const [x = WIDTH, y = HEIGHT / 2] =
        points[looked ?? points.length - 1] ?? points.at(-1) ?? []
    const moved =
        start === undefined || moment === undefined
            ? 0
            : moment.value - start.value
    const look = ({ clientX, currentTarget }: PointerEvent) => {
        const { left, width } = currentTarget.getBoundingClientRect()
        const at = ((clientX - left) / width) * WIDTH
        const next = points.findIndex(([one]) => one >= at)
        setLooked(next === -1 ? null : next)
    }

    return (
        <figure className={styles.trail}>
            <figcaption>
                {looked === null || moment === undefined
                    ? 'Since you opened this page'
                    : `${when(moment.at)}, ${amountIn(moment.value, currency)}`}{' '}
                <strong>{profitIn(moved, currency)}</strong>
            </figcaption>
            <div
                className={styles.plot}
                onPointerMove={look}
                onPointerLeave={() => setLooked(null)}
            >
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                >
                    <polygon
                        points={`0,${HEIGHT} ${path.join(' ')} ${WIDTH},${HEIGHT}`}
                    />
                    <polyline points={path.join(' ')} />
                </svg>
                {looked !== null && (
                    <i
                        className={styles.cross}
                        style={{ left: `${(100 * x) / WIDTH}%` }}
                    />
                )}
                <i
                    className={styles.now}
                    style={{
                        left: `${(100 * x) / WIDTH}%`,
                        top: `${(100 * y) / HEIGHT}%`,
                    }}
                />
            </div>
        </figure>
    )
}
