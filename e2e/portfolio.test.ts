// The built app in a browser, against the mock.
import { test as base, expect, type Page } from '@playwright/test'

/** Fails a test when the page logs an error, as one the security policy stops. */
const test = base.extend<{ noErrors: undefined }>({
    noErrors: [
        async ({ page }, use) => {
            const errors: string[] = []
            page.on('pageerror', error => errors.push(error.message))
            page.on('console', message => {
                if (message.type() === 'error') {
                    errors.push(message.text())
                }
            })
            await use(undefined)
            expect(errors).toEqual([])
        },
        { auto: true },
    ],
})

async function signIn(page: Page): Promise<void> {
    await page.goto('/')
    await page.getByRole('button', { name: 'Sign in to TradersPost' }).click()
    await page.getByRole('link', { name: 'Allow' }).click()
    await expect(page.locator('#status')).toHaveText('Live')
}

const amounts = (texts: string[]) =>
    texts.map(text => Number(text.replace(/[^\d.]/g, '')))

test('the total is the sum of the accounts, and moves with the prices', async ({
    page,
}) => {
    await signIn(page)
    const total = page.getByRole('region', { name: 'Totals' })
    const value = total.getByText(/^\$[\d,.]+$/)
    // Both are read from one picture of the page.
    const [sum = 0, ...parts] = amounts(
        await page.evaluate(() => [
            document.querySelector('[aria-label="Totals"] p')?.textContent ??
                '',
            ...[...document.querySelectorAll('td[data-label="Value"]')].map(
                cell => cell.textContent ?? '',
            ),
        ]),
    )
    expect(parts).toHaveLength(4)
    expect(sum).toBeCloseTo(
        parts.reduce((all, part) => all + part, 0),
        0,
    )

    const before = await value.textContent()
    await expect(value).not.toHaveText(before ?? '')
})

test('the same symbol in two accounts is one row that opens', async ({
    page,
}) => {
    await signIn(page)
    const positions = page.getByRole('region', { name: 'Positions' })
    const row = positions.getByRole('row', { name: /^MNQ/ })
    await expect(row).toContainText('Long 2')
    await expect(row).toContainText('2 accounts')

    await positions.getByRole('button', { name: 'MNQ' }).click()
    await expect(
        positions.getByRole('row', { name: /Opening range/ }),
    ).toContainText('Short 1')
})

test('one account can be looked at by itself, and paper apart', async ({
    page,
}) => {
    await signIn(page)
    const totals = page.getByRole('region', { name: 'Totals' })
    const orders = page.getByRole('region', { name: 'Open orders' })
    await page.getByRole('button', { name: /^Coins/ }).click()
    await expect(totals.getByRole('heading')).toContainText('Coins')
    await expect(orders.getByRole('row')).toHaveCount(2)
    await expect(orders).toContainText('BTC-USD')

    await page.getByRole('button', { name: 'Show all accounts' }).click()
    await expect(orders.getByRole('row')).toHaveCount(3)

    await page.getByText('Paper', { exact: false }).first().click()
    await expect(totals.getByRole('heading')).toHaveText('All paper')
    await expect(page.getByRole('button', { name: /^Coins/ })).toHaveCount(0)
})

test('nothing is wider than a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await signIn(page)

    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375)
})

test('the light theme is there again after a reload', async ({ page }) => {
    await signIn(page)
    await page.getByRole('button', { name: 'Settings' }).click()
    await page.getByRole('radio', { name: 'Light' }).check({ force: true })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('signs out', async ({ page }) => {
    await signIn(page)
    await page.getByRole('button', { name: 'Sign out' }).click()

    await expect(
        page.getByRole('button', { name: 'Sign in to TradersPost' }),
    ).toBeVisible()
})
