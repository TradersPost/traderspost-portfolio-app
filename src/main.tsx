// Asks to sign in, or shows the portfolio.

import { messageOf, openAccounts, Portfolio } from '@traderspost/accounts'
import { type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { PortfolioPage } from './page/PortfolioPage.tsx'
import { WaitingPage } from './page/WaitingPage.tsx'
import { traderspost } from './traderspost/client.ts'
import { comeBack, session } from './traderspost/signed-in.ts'
import { SignIn } from './welcome/SignIn.tsx'

if (location.hostname === 'localhost') {
    // TradersPost sends the person back to the address with numbers.
    location.hostname = '127.0.0.1'
}
const root = document.getElementById('root')
if (root === null) {
    throw new Error('index.html has no element with the id "root".')
}
const page = createRoot(root)
const show = (shown: ReactNode) => page.render(<StrictMode>{shown}</StrictMode>)

const result = await comeBack()
if (session.isSignedIn) {
    show(<WaitingPage />)
    try {
        const { stream, accounts } = await openAccounts(
            traderspost,
            session.scopes,
        )
        show(
            <PortfolioPage
                portfolio={new Portfolio(traderspost, stream, accounts)}
            />,
        )
    } catch (error) {
        console.error(error)
        show(<WaitingPage why={messageOf(error)} />)
    }
} else {
    show(<SignIn reason={result === 'signed-in' ? null : result} />)
}
