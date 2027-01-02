# Rules for working on this app

For AI coding tools and for people. It shows what somebody has at their brokers, so a wrong number matters. Read "Never break these" first.

## What it is

A page with all broker accounts of a person, live: what they are worth together, what is held and which orders wait. TypeScript, React and Vite, with
no server of its own. It is made with the [TradersPost App Kit](https://github.com/TradersPost/traderspost-app-kit):

| Package                 | What it does here                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `@traderspost/accounts` | All of the numbers: accounts, positions, orders, profit, balances, their totals and wording   |
| `@traderspost/react`    | The components: sign-in page, top bar, totals, tables, broker logos, `Pending` and `useStore` |
| `@traderspost/ui`       | The general components, those of shadcn/ui, and the colors                                    |
| `@traderspost/sign-in`  | The sign-in to TradersPost, its tokens and their renewal                                      |
| `@traderspost/mock`     | The pretend API of `npm run demo` and the tests                                               |
| `@traderspost/vite`     | The security policy, the license texts and the port of the build                              |

A change of one of these is made in that repository, not in `node_modules`. How something looks is here.

## Commands

| Command            | What it does                                                                          |
| ------------------ | ------------------------------------------------------------------------------------- |
| `npm run demo`     | Runs it with invented accounts, at http://127.0.0.1:8900. **Use this while you work** |
| `npm run dev`      | Runs it against TradersPost, with the accounts of whoever signs in                    |
| `npm run check`    | Lint, types, unit tests and build. Has to pass before a change is done                |
| `npm run test:e2e` | The built app in a browser, against the mock                                          |
| `npm run format`   | Formats the code                                                                      |

The demo has a scenario for what can go wrong, such as `broker-down`, `market-closed` and `new-person`. Start in one with
`MOCK_SCENARIO=crash npm run demo`, or go to another while it runs:

```bash
curl http://127.0.0.1:8901/mock/scenarios
curl -X PUT http://127.0.0.1:8901/mock/scenario -d '{"name":"crash"}'
```

## Never break these

1. **It only reads.** It asks for no permission to trade. For orders, use `@traderspost/orders`, which asks the person before each and sends it once.
2. **Real money and paper are never added up,** and neither are two currencies.
3. **A total says what is missing.** When the balance or the profit of an account is not known, name the account. Never count it as zero.
4. **A total waits for all accounts.** One that grows as each account is read would look like a profit.
5. **A refresh token is used once.** `@traderspost/sign-in` takes care of it. Do not read or store the tokens yourself.
6. **No secret in the code or in `.env`.** `VITE_` variables end up in the page. The app needs no client secret.
7. **No script from another site,** and no wider `Content-Security-Policy` than needed: any script in the page can read the tokens.
8. **No polling.** Positions, orders and balances are read once, then the stream tells of changes.

## Where things are

| Where              | What is in it                                                      |
| ------------------ | ------------------------------------------------------------------ |
| `src/page/`        | The page: totals, the live line, accounts, positions and orders    |
| `src/traderspost/` | The sign-in and the client of the API                              |
| `src/welcome/`     | The words of the sign-in page                                      |
| `src/trail.ts`     | The line of what the accounts were worth since the page was opened |
| `src/text.ts`      | Notes about an account                                             |
| `src/theme.ts`     | Dark or light, made before anything is drawn                       |
| `src/main.tsx`     | Shows the sign-in or the page                                      |
| `mock/`            | Runs the app on invented accounts. Not part of the build           |
| `test/`, `e2e/`    | Unit tests (Vitest) and browser tests (Playwright)                 |

## How the code is written

- A `.ts` file knows nothing of React. What changes over time is a `Store` (of `@traderspost/accounts`), and a `.tsx` file draws it with `useStore`.
- The styles of a component are in the `.module.css` beside it. `src/styles.css` has the colors.
- Types are strict. No `any`, no `!`: check, or throw with a message that says what is wrong.
- Do not write rules for one broker: the app has to work with each one TradersPost supports, and with the next.
- A broker is shown with `BrokerLogo` and its name beside it. Its logo comes from TradersPost and is a trademark of its owner: do not change its colors
  or shape, and never say that a broker is a partner.
- Profit is green and loss is red, always with its sign too. The blue of the line and the bars means nothing but size.
- What waits for the API is as large before the answer as after it, with `Pending`, so that nothing on the screen moves.
- What the app remembers goes through `readStored`, `writeStored` and `onStored` of `@traderspost/accounts`, never straight to `localStorage`: then one
  `setStorage` keeps all of it on a server. Look at what comes back before you use it, as it can be of an older version.
- A button, a field, a card or a tab is a component of `@traderspost/react` or, when that has none, of `@traderspost/ui`, which is shadcn/ui. A plain element has no look.
- Colors are the variables of `@traderspost/ui` (`--foreground`, `--card`, `--border` and so on), so that the light theme works too.
- A change of behavior comes with a test.

## Where to look things up

- The API: https://docs.traderspost.io
- The App Kit: the `README.md` and `src/` of each package in `node_modules/@traderspost/`
- The SDK: `node_modules/@traderspost/sdk/README.md` and its types
