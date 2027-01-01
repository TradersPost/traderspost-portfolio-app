# TradersPost Portfolio

**All your broker accounts on one page, live.** What they are worth together, what you hold in them, and which orders wait, with any broker
[TradersPost](https://traderspost.io) supports. Built with React and the
[TradersPost App Kit](https://github.com/TradersPost/traderspost-app-kit).

**An official TradersPost app, made to be changed by you and your AI coding agent:** take it as the start of [your own app](#build-your-own-app-from-it).

![All live accounts: their value together, today's profit, a live line, and each account below. All data is invented](docs/screenshot.png)

> **Not trading advice.** It can only look: it asks for no permission to place, change or cancel an order.

## Build your own app from it

**This repository is a starting point for you and an AI coding agent,** such as [Claude Code](https://claude.com/claude-code), [Codex](https://openai.com/codex) or [Cursor](https://cursor.com). You say what
your app should do, and the agent changes the code. The parts that are hard to get right are here already: the sign-in, live balances, positions and orders of every broker, and totals that add up.

1. **Get the code** and run it with invented accounts, as [below](#try-it-in-a-minute).
2. **Open the folder in your agent** and tell it what you want to make:

    ```text
    Read README.md and AGENTS.md first. I want to turn this app into my own:
    a dashboard for the screen on my wall: my total in large numbers, and my accounts grouped by broker.

    Ask me what you need to know, and show me a short plan before you change anything.
    Try it out with the invented accounts of `npm run demo`, never with a live account.
    When it works, run `npm run check` and `npm run test:e2e`, and show me how it looks.
    ```

3. **Look at it, and ask for the next change.** There are more ideas under [Make it yours](#make-it-yours).

[AGENTS.md](AGENTS.md) is written for the agent: where things are, how to test a change, and what must never break, such as adding real money and paper together.
Most agents read it by themselves.

## Try it in a minute

You need [Node](https://nodejs.org) 24 or newer, and no account:

```bash
git clone https://github.com/TradersPost/traderspost-portfolio-app.git
cd traderspost-portfolio-app
npm ci
npm run demo
```

Open http://127.0.0.1:8900 and choose "Sign in to TradersPost", then "Allow". The accounts and prices are invented and gone when you stop it.

Then try this:

1. Watch the total move with the prices, and point at the line to see what it was.
2. Choose an account: the total, the positions and the orders are then only of that one.
3. Open **MNQ** in the positions: one account is long and another is short, so the row says what you have in all.
4. Switch to **Paper**. Real money and paper are never added up.
5. Open the settings for the light theme, and for a sound or a voice when an order fills in any of the accounts.

It works on a phone too:

<img src="docs/phone.png" width="250" alt="The same page on a phone, with the accounts below each other">

## Use it with your TradersPost account

```bash
npm run dev
```

Open http://127.0.0.1:8900 and sign in on TradersPost. There is no key to create and nothing to configure: the app registers itself and never sees
your password. It asks for these permissions, and none of them can trade:

| Permission       | For                                  |
| ---------------- | ------------------------------------ |
| `read:account`   | Your broker accounts                 |
| `read:trading`   | Positions, orders and balances       |
| `stream:market`  | Live prices                          |
| `stream:trading` | Live changes of positions and orders |

**The public API is not open to everyone yet.** Until it is, use `npm run demo`. The [documentation](https://docs.traderspost.io) has the news.

## The heart of it

`Portfolio` of [`@traderspost/accounts`](https://github.com/TradersPost/traderspost-app-kit/tree/main/packages/accounts) has all of the numbers. This app
only draws them:

```ts
import { openAccounts, Portfolio } from '@traderspost/accounts'

const { stream, accounts } = await openAccounts(client, scopes)
const portfolio = new Portfolio(client, stream, accounts)

portfolio.onChange(() => {
    const live = portfolio.of('live')
    draw(
        portfolio.totals(live), // One for each currency.
        portfolio.holdings(live), // By symbol, over all accounts.
        portfolio.working(live), // The open orders.
    )
})
```

## Good to know

- **The total waits for every account,** and says which ones it is without. Some brokers report no balance, or not all of its parts.
- **Each currency has a total of its own.** Nothing is converted.
- **The line starts when you open the page.** TradersPost has no history of what an account was worth.
- **Prices are those of the last trade.** Amounts are worked out with the numbers of JavaScript: they are to look at, not for your books.
- **The App Kit is not on npm yet.** Its packages are installed from its GitHub release, which `.npmrc` allows.
- **There is no server.** The tokens are in the `sessionStorage` of the open tab and gone when it closes. [SECURITY.md](SECURITY.md) has more.

## Keep it on your server

The app remembers the theme and the sounds in the browser. To have that on every device of a person, keep it on your server. It is one call,
as the first thing in `open` of [`main.tsx`](src/main.tsx), when the person is signed in and before the page is drawn:

```ts
import { openServerStorage, setStorage } from '@traderspost/accounts'

setStorage(
    await openServerStorage({
        // Everything of this person: { 'traderspost-theme': 'light', ... }
        load: () => fetch('/api/kept').then(answer => answer.json()),
        save: async (key, value) => {
            const answer = await fetch(`/api/kept/${encodeURIComponent(key)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(value),
                keepalive: true,
            })
            if (!answer.ok) {
                throw new Error(`Not saved: ${answer.status}`)
            }
        },
    }),
)
```

Nothing else in the app changes: the parts of the App Kit keep theirs there, and what you add with `readStored` and `writeStored` goes there too. Your server needs a sign-in of its own and one
table with the person, the key and the value. More is in the
[App Kit](https://github.com/TradersPost/traderspost-app-kit/tree/main/packages/accounts#keep-it-on-your-server). The tokens of TradersPost stay in the tab.

## Make it yours

Some ideas to ask your agent for:

- "Group my accounts by broker."
- "Show how much of my money is in each symbol."
- "Make a large version for the screen on my wall."
- "Let me close a position, with `@traderspost/orders`."

To put it online, run `npm run build` and serve `dist/` over `https` at the root of a domain. Give it your own logo and name: the TradersPost logo
and those of the brokers are trademarks of their owners, and only show what TradersPost connects to.

| Command            | What it does                                                                       |
| ------------------ | ---------------------------------------------------------------------------------- |
| `npm run demo`     | Runs the app with invented accounts                                                |
| `npm run dev`      | Runs it with your TradersPost account                                              |
| `npm run check`    | Lint, types, unit tests and build                                                  |
| `npm run test:e2e` | The browser tests. The first time, run `npx playwright install chromium` before it |

For a chart with an order form, see the [Chart app](https://github.com/TradersPost/traderspost-chart-app).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md) for security problems.

## License

[Apache 2.0](LICENSE). The font is [Inter](https://rsms.me/inter/): see [NOTICE](NOTICE).
