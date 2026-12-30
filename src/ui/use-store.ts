import type { Store } from '@traderspost/accounts'
import { useCallback, useSyncExternalStore } from 'react'

/**
 * Draws the component again after each change of the store. With `wait` that is at most once in so many milliseconds, for what changes with
 * every tick: that is faster than anyone reads.
 */
export function useStore(store: Store, wait = 0): void {
    const subscribe = useCallback(
        (listener: () => void) => {
            if (wait === 0) {
                return store.onChange(listener)
            }
            let timer: ReturnType<typeof setTimeout> | undefined
            const stop = store.onChange(() => {
                timer ??= setTimeout(() => {
                    timer = undefined
                    listener()
                }, wait)
            })

            return () => {
                stop()
                clearTimeout(timer)
            }
        },
        [store, wait],
    )
    useSyncExternalStore(subscribe, () => store.version)
}
