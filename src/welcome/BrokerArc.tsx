import { type CSSProperties, useEffect, useRef } from 'react'
import { BrokerLogo } from '../ui/BrokerLogo.tsx'
import { BROKERS, BROKERS_PAGE } from '../ui/brokers.ts'
import styles from './BrokerArc.module.css'

/** The most used ones, from the farthest to the nearest. */
const SHOWN = BROKERS.slice(0, 8).reverse()
/** A phone has room for the nearest of them. */
const ON_PHONE = 5
const ALL = BROKERS.length

/** Some brokers on a curve that comes out of the distance, over the market. */
export function BrokerArc({ isDiving }: { isDiving: boolean }) {
    const arc = useRef<HTMLUListElement>(null)
    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return
        }
        const follow = ({ clientX, clientY }: PointerEvent) => {
            arc.current?.style.setProperty(
                '--pointer-x',
                String(clientX / innerWidth - 0.5),
            )
            arc.current?.style.setProperty(
                '--pointer-y',
                String(clientY / innerHeight - 0.5),
            )
        }
        addEventListener('pointermove', follow)

        return () => removeEventListener('pointermove', follow)
    }, [])

    return (
        <ul
            ref={arc}
            className={styles.arc}
            data-diving={isDiving || undefined}
            aria-label="Some of the brokers it works with"
        >
            {SHOWN.map((name, index) => (
                <li
                    key={name}
                    className={styles.place}
                    style={placeOf(index + 1)}
                    data-far={index < SHOWN.length - ON_PHONE || undefined}
                >
                    <BrokerLogo name={name} className={styles.tile ?? ''} />
                    <span className={styles.name}>{name}</span>
                </li>
            ))}
            <li className={styles.place} style={placeOf(0)}>
                <a
                    className={`${styles.tile} ${styles.more}`}
                    href={BROKERS_PAGE}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="See all brokers"
                >
                    <span className={styles.wide}>+{ALL - SHOWN.length}</span>
                    <span className={styles.phone}>+{ALL - ON_PHONE}</span>
                </a>
            </li>
        </ul>
    )
}

/** Where one of them is on the curve, on a wide screen and on a phone. */
function placeOf(index: number): CSSProperties {
    const wide = pointAt(index, SHOWN.length + 1, 2.7, 7.2)
    const onPhone = Math.max(0, index - (SHOWN.length - ON_PHONE))
    const phone = pointAt(onPhone, ON_PHONE + 1, 8, 16.5)

    return {
        '--near': wide.near,
        '--x': wide.x,
        '--size': wide.size,
        '--phone-near': phone.near,
        '--phone-x': phone.x,
        '--phone-size': phone.size,
    } as CSSProperties
}

/** Each is larger than the one before it, and so is the gap: `x` and `size` are in hundredths of the width of the window. */
function pointAt(index: number, count: number, first: number, last: number) {
    const sizeOf = (at: number) =>
        first + (last - first) * (at / (count - 1)) ** 1.6
    let x = sizeOf(0) / 2
    for (let at = 1; at <= index; at++) {
        x += ((sizeOf(at - 1) + sizeOf(at)) / 2) * 1.24
    }

    return { x, size: sizeOf(index), near: index / (count - 1) }
}
