import { LOOK_SCOPES, SignIn } from '@traderspost/sign-in'
import { API } from '../config.ts'

/** The sign-in of this tab. People see the name when they allow the app. */
export const signIn = new SignIn({
    appName: 'TradersPost Portfolio',
    api: API,
    // When it is opened to sign in at once.
    scopes: LOOK_SCOPES,
})

/** Goes to TradersPost. This app only looks: it asks for nothing that could send an order. */
export const goToSignIn = (): Promise<void> => signIn.start(LOOK_SCOPES)
