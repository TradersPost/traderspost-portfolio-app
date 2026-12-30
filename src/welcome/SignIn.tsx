import { useEffect, useState } from 'react'
import logo from '../assets/traderspost-logo.svg'
import { goToSignIn } from '../traderspost/sign-in.ts'
import { BrokerArc } from './BrokerArc.tsx'
import styles from './SignIn.module.css'

/** Why the person is back here without being signed in. */
type NotSignedIn = 'refused' | 'failed'

const REASONS: Record<NotSignedIn, string> = {
    refused: 'You did not allow access, so nothing was connected.',
    failed: 'The sign-in did not finish. Try again.',
}

export function SignIn({ reason }: { reason: NotSignedIn | null }) {
    const [isLeaving, setLeaving] = useState(false)
    const [why, setWhy] = useState(reason === null ? '' : REASONS[reason])
    useReload()
    const go = async () => {
        setLeaving(true)
        try {
            await goToSignIn()
        } catch (error) {
            console.error(error)
            setLeaving(false)
            setWhy('TradersPost could not be reached. Try again.')
        }
    }

    return (
        <main className={styles.page} aria-labelledby="sign-in-title">
            <BrokerArc isDiving={isLeaving} />
            <img
                className={styles.logo}
                src={logo}
                alt="TradersPost"
                width="208"
                height="22"
            />
            <div className={styles.words}>
                <h1 id="sign-in-title">Every account. One&nbsp;number.</h1>
                <p className={styles.lead}>
                    What all your broker accounts are worth together, and every
                    position in them, live.
                </p>
                <p className={styles.why} role="alert">
                    {why}
                </p>
                <button
                    type="button"
                    className={styles.go}
                    disabled={isLeaving}
                    onClick={go}
                >
                    {isLeaving
                        ? 'Opening TradersPost'
                        : 'Sign in to TradersPost'}
                </button>
                <p className={styles.help}>
                    This app can only look. It cannot place, change or cancel an
                    order, and never sees your password.
                </p>
            </div>
            <footer>
                A demo built with the TradersPost App Kit. The brokers are what
                it connects to, not partners.
            </footer>
        </main>
    )
}

/** Back from TradersPost, a browser may show the page as it was left, with the button off. */
function useReload(): void {
    useEffect(() => {
        const again = ({ persisted }: PageTransitionEvent) => {
            if (persisted) {
                location.reload()
            }
        }
        addEventListener('pageshow', again)

        return () => removeEventListener('pageshow', again)
    }, [])
}
