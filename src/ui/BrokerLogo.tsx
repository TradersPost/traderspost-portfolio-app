import { useState } from 'react'
import styles from './BrokerLogo.module.css'
import { logoOf } from './brokers.ts'

/** The logo of a broker or prop firm, or its first letter when there is none. Its name is always beside it, so a screen reader skips it. */
export function BrokerLogo({
    name,
    className = '',
}: {
    name: string
    className?: string
}) {
    // By name, as this can be given another broker.
    const [missing, setMissing] = useState<string | null>(null)

    return (
        <span className={`${styles.logo} ${className}`} aria-hidden="true">
            {missing === name ? (
                name.charAt(0).toUpperCase()
            ) : (
                <img
                    src={logoOf(name)}
                    alt=""
                    onError={() => setMissing(name)}
                />
            )}
        </span>
    )
}
