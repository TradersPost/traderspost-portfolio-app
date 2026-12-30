// Asks to sign in, or shows the portfolio.

import { openAccounts, Portfolio } from '@traderspost/accounts'
import { startApp } from '@traderspost/react'
import { PortfolioPage } from './page/PortfolioPage.tsx'
import { traderspost } from './traderspost/client.ts'
import { signIn } from './traderspost/sign-in.ts'
import { SignIn } from './welcome/SignIn.tsx'

await startApp({
    signIn,
    welcome: reason => <SignIn reason={reason} />,
    open: async ({ show }) => {
        const { stream, accounts } = await openAccounts(
            traderspost,
            signIn.scopes,
        )
        show(
            <PortfolioPage
                portfolio={
                    new Portfolio(traderspost, stream, accounts, {
                        // The page shows only the open orders.
                        history: false,
                    })
                }
            />,
        )
    },
})
