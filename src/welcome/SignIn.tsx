import { type NotSignedIn, SignInPage } from '@traderspost/react'
import { goToSignIn } from '../traderspost/sign-in.ts'

export const SignIn = ({ reason }: { reason: NotSignedIn | null }) => (
    <SignInPage
        title={<>Every account. One&nbsp;number.</>}
        lead="What all your broker accounts are worth together, and every position in them, live."
        help="This app can only look. It cannot place, change or cancel an order, and never sees your password."
        footer="An official TradersPost app, built with the App Kit."
        reason={reason}
        onSignIn={goToSignIn}
    />
)
