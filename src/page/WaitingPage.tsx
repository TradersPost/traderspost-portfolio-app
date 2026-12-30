import { Header } from './Header.tsx'
import styles from './WaitingPage.module.css'

/** The page before the accounts are read, or with why they could not be. */
export const WaitingPage = ({ why }: { why?: string }) => (
    <>
        <Header
            status={why === undefined ? 'Connecting' : 'No data'}
            standing="wait"
        />
        <main className={styles.page}>
            {why === undefined ? (
                <p aria-busy>Reading your accounts</p>
            ) : (
                <>
                    <h1>Your accounts could not be loaded</h1>
                    <p>{why}</p>
                    <button type="button" onClick={() => location.reload()}>
                        Try again
                    </button>
                </>
            )}
        </main>
    </>
)
