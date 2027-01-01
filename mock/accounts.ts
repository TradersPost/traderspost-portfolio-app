// Who the app is tried with: somebody with accounts at several brokers. All of it is invented.

import type { MockAccount } from '@traderspost/mock'

export const ACCOUNTS: MockAccount[] = [
    {
        broker: 'ts',
        mode: 'live',
        name: 'Long term',
        cash: 38_400,
        positions: [
            { symbol: 'AAPL', quantity: 120, daysAgo: 9 },
            { symbol: 'MSFT', quantity: 60, daysAgo: 21 },
            { symbol: 'NVDA', quantity: 150, daysAgo: 4 },
        ],
        // Far from the price, so that it waits.
        orders: [
            {
                symbol: 'AAPL',
                side: 'buy',
                quantity: 30,
                type: 'limit',
                away: -0.1,
            },
        ],
    },
    {
        broker: 'tradovate',
        mode: 'live',
        name: 'Index futures',
        cash: 52_000,
        positions: [
            { symbol: 'MNQ', quantity: 3, daysAgo: 0.12 },
            { symbol: 'CL', quantity: -1, daysAgo: 0.3 },
        ],
    },
    {
        broker: 'tradovate',
        mode: 'live',
        name: 'Opening range',
        cash: 25_000,
        positions: [{ symbol: 'MNQ', quantity: -1, daysAgo: 0.02 }],
    },
    {
        broker: 'coinbase',
        mode: 'live',
        name: 'Coins',
        cash: 4_100,
        positions: [
            { symbol: 'BTC-USD', quantity: 0.42, daysAgo: 30 },
            { symbol: 'SOL-USD', quantity: 55, daysAgo: 12 },
        ],
        // Far from the price, so that it waits.
        orders: [
            {
                symbol: 'BTC-USD',
                side: 'sell',
                quantity: 0.2,
                type: 'limit',
                away: 0.2,
            },
        ],
    },
    {
        broker: 'alpaca',
        mode: 'paper',
        name: 'New strategy',
        positions: [
            { symbol: 'TSLA', quantity: -40, daysAgo: 2 },
            { symbol: 'AAPL', quantity: 25, daysAgo: 1 },
        ],
        // Far from the price, so that it waits.
        orders: [
            {
                symbol: 'AAPL',
                side: 'buy',
                quantity: 10,
                type: 'limit',
                away: -0.15,
            },
        ],
    },
    { broker: 'traderspost', mode: 'paper' },
]
