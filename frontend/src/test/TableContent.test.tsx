import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Suspense, act } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { TableContent } from '../components/TableContent'

describe('TableContent', () => {
    it('rendert alle Chats aus dem Promise', async () => {
        const promise = Promise.resolve([
            { cht_id: 1, chatname: 'Test-eins-check' },
            { cht_id: 2, chatname: 'Test-zwei-check' },
            { cht_id: 3, chatname: 'LAAG ist sulper 2!=)(' },
        ])

        await act(async () => {
            render(
                <Suspense fallback={<p>Loading...</p>}>
                    <TableContent
                        promise={promise}
                        onSelectChat={vi.fn()}
                        onClose={vi.fn()}
                    />
                </Suspense>
            )

            await promise
        })

        expect(screen.getByText('Test-eins-check')).toBeInTheDocument()
        expect(screen.getByText('Test-zwei-check')).toBeInTheDocument()
        expect(screen.getByText('LAAG ist sulper 2!=)(')).toBeInTheDocument()
    })

    it('ruft onSelectChat und onClose beim Klick auf einen Chat auf', async () => {
        const user = userEvent.setup()
        const onSelectChat = vi.fn()
        const onClose = vi.fn()

        const promise = Promise.resolve([
            { cht_id: 7, chatname: 'Test-Chat' },
        ])

        await act(async () => {
            render(
                <Suspense fallback={<p>Loading...</p>}>
                    <TableContent
                        promise={promise}
                        onSelectChat={onSelectChat}
                        onClose={onClose}
                    />
                </Suspense>
            )

            await promise
        })

        const chatRow = screen.getByText('Test-Chat')
        await user.click(chatRow)

        expect(onSelectChat).toHaveBeenCalledWith(7, 'Test-Chat')
        expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('zeigt eine Fehlermeldung bei leerer Chatliste', async () => {
        const promise = Promise.resolve([])

        await act(async () => {
            render(
                <Suspense fallback={<p>Loading...</p>}>
                    <TableContent
                        promise={promise}
                        onSelectChat={vi.fn()}
                        onClose={vi.fn()}
                    />
                </Suspense>
            )

            await promise
        })

        expect(
            screen.getByText(
                'The database may be temporarily unavailable or the request timed out. Please try again later.'
            )
        ).toBeInTheDocument()
    })
})