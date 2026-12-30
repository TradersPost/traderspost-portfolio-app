import styles from './Pending.module.css'

/** Holds the place of words or a number that are on their way, so that nothing moves when they come. What it is in says to a screen reader that it is busy. */
export const Pending = ({ width = '5ch' }: { width?: string }) => (
    <span className={styles.pending} style={{ width }} data-pending />
)
