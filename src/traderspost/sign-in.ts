import { Scope } from '@traderspost/sdk'
import { SignIn } from '@traderspost/sign-in'
import { API } from '../config.ts'

/** The sign-in of this tab. People see the name when they allow the app. */
export const signIn = new SignIn({
    appName: 'TradersPost portfolio demo',
    api: API,
})

/** Goes to TradersPost. This app only looks: it asks for nothing that could send an order. */
export const goToSignIn = (): Promise<void> =>
    signIn.start([
        Scope.ReadAccount,
        Scope.ReadTrading,
        Scope.StreamMarket,
        Scope.StreamTrading,
    ])
