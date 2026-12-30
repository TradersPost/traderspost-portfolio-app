// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { fireEvent, render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { BrokerLogo } from '../src/ui/BrokerLogo.tsx'
import { logoOf } from '../src/ui/brokers.ts'

test('takes a logo from TradersPost, or the first letter when it has none', () => {
    const { container, rerender } = render(
        <BrokerLogo name="My Funded Futures" />,
    )
    const logo = () => container.querySelector('img')
    expect(logo()?.src).toMatch(/\/images\/icons\/My%20Funded%20Futures\.svg$/)

    fireEvent.error(logo() as HTMLImageElement)
    expect(logo()).toBeNull()
    expect(container.textContent).toBe('M')

    rerender(<BrokerLogo name="Topstep" />)
    expect(logo()?.src).toMatch(/\/Topstep\.svg$/)
})

test('the policy of the page allows the logos of TradersPost', () => {
    const [, images] =
        /img-src ([^;]+);/.exec(readFileSync('index.html', 'utf8')) ?? []

    expect(images?.split(' ')).toContain(new URL(logoOf('Any')).origin)
})
