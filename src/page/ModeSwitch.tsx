import styles from './ModeSwitch.module.css'

type Mode = 'live' | 'paper'
const NAMES: Record<Mode, string> = { live: 'Live', paper: 'Paper' }

/** Real money or paper: the two are never added up. */
export const ModeSwitch = ({
    mode,
    counts,
    onChoose,
}: {
    mode: Mode
    counts: Record<Mode, number>
    onChoose: (mode: Mode) => void
}) => (
    <fieldset className={styles.modes}>
        <legend className="tp-hint">Accounts to show</legend>
        {(['live', 'paper'] as const).map(one => (
            <label key={one}>
                <input
                    type="radio"
                    name="mode"
                    checked={one === mode}
                    disabled={counts[one] === 0}
                    onChange={() => onChoose(one)}
                />
                {NAMES[one]} <span>{counts[one]}</span>
            </label>
        ))}
    </fieldset>
)
