import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { createRef } from 'react'
import { ChatHistory } from '../components/ChatHistory'
import type { ListItem } from '../types/ListItem'

describe('ChatHistory', () => {
    const items: ListItem[] = [
        { map_id: 1, cht_id: 500, text: 'Hallo' },
        { map_id: 2, cht_id: 500, text: 'Hi, wie kann ich dir bei Linearer Algebra behilflich sein!' },
        { map_id: 3, cht_id: 500, text: 'Ich habe ein Problem. Kannst du mir dabei helfen?' },
        { map_id: 4, cht_id: 500, text: 'Natürlich, welches Problem besteht genau?' },
    ]

    it('rendert alle Chat-Nachrichten korrekt', () => {
        const endRef = createRef<HTMLLIElement>()

        render(
            <ChatHistory
                items={items}
                isLoading={false}
                endRef={endRef}
            />
        )

        expect(screen.getByText('Hallo')).toBeInTheDocument()
        expect(screen.getByText('Hi, wie kann ich dir bei Linearer Algebra behilflich sein!')).toBeInTheDocument()
        expect(screen.getByText('Ich habe ein Problem. Kannst du mir dabei helfen?')).toBeInTheDocument()
        expect(screen.getByText('Natürlich, welches Problem besteht genau?')).toBeInTheDocument()
    })

    it('zeigt den Ladeindikator bei isLoading=true', () => {
        const endRef = createRef<HTMLLIElement>()

        const { container } = render(
            <ChatHistory
                items={items}
                isLoading={true}
                endRef={endRef}
            />
        )

        const loadingDots = container.querySelectorAll('.animate-bounce')
        expect(loadingDots).toHaveLength(3)
    })

    it('zeigt keinen Ladeindikator bei isLoading=false', () => {
        const endRef = createRef<HTMLLIElement>()

        const { container } = render(
            <ChatHistory
                items={items}
                isLoading={false}
                endRef={endRef}
            />
        )

        const loadingDots = container.querySelectorAll('.animate-bounce')
        expect(loadingDots).toHaveLength(0)
    })
})