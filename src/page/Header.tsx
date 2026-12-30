import type { ReactNode } from 'react'
import logo from '../assets/traderspost-logo.svg'
import { signOut } from '../traderspost/signed-in.ts'
import styles from './Header.module.css'

/** How the page stands: `live`, still on its way, or with something that is not live. */
export type Standing = 'live' | 'wait' | 'part'

export const Header = ({
    children,
    status,
    standing,
}: {
    children?: ReactNode
    status: string
    standing: Standing
}) => (
    <header className={styles.header}>
        <img src={logo} alt="TradersPost" width="152" height="16" />
        {children}
        <output id="status" className={styles.status} data-standing={standing}>
            {status}
        </output>
        <button type="button" className="link" onClick={() => signOut()}>
            Sign out
        </button>
    </header>
)
