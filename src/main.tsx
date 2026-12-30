// Asks to sign in, or shows the portfolio.

import {
    FillWatch,
    openAccounts,
    Portfolio,
    Signals,
} from '@traderspost/accounts'
import { fillSignal } from '@traderspost/accounts/text'
import { startApp } from '@traderspost/react'
import { PortfolioPage } from './page/PortfolioPage.tsx'
// The theme is there before anything is drawn.
import './theme.ts'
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
        const portfolio = new Portfolio(traderspost, stream, accounts, {
            // The page shows only the open orders.
            history: false,
        })
        // An order that fills in any account is told, also one that was sent elsewhere.
        const signals = new Signals()
        for (const book of portfolio.books) {
            new FillWatch(book, (order, quantity, account) =>
                signals.tell(fillSignal(order, quantity, account)),
            )
        }
        show(<PortfolioPage portfolio={portfolio} signals={signals} />)
    },
})
