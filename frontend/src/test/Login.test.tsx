import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Login } from '../pages/Login.tsx'
import { checkLogin } from '../services/api.ts'

vi.mock('../services/api.ts', () => ({
    checkLogin: vi.fn(),
}))

describe('Login', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('rendert Username, Password und Accept-Button', () => {
        render(<Login onLoginSuccess={vi.fn()} />)

        expect(screen.getByPlaceholderText('Username')).toBeInTheDocument()
        expect(screen.getByPlaceholderText('Password')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Accept' })).toBeInTheDocument()
    })

    it('ruft checkLogin und onLoginSuccess bei erfolgreichem Login auf', async () => {
        const user = userEvent.setup()
        const onLoginSuccess = vi.fn()

        vi.mocked(checkLogin).mockResolvedValue({
            usr_id: 1,
            username: 'user',
            cht_id: 10,
            chatname: 'Testchat',
        })

        render(<Login onLoginSuccess={onLoginSuccess} />)

        await user.type(screen.getByPlaceholderText('Username'), 'user')
        await user.type(screen.getByPlaceholderText('Password'), 'pw')
        await user.click(screen.getByRole('button', { name: 'Accept' }))

        expect(checkLogin).toHaveBeenCalledWith('user', 'pw')
        expect(onLoginSuccess).toHaveBeenCalledWith(
            { usr_id: 1, username: 'user' },
            10,
            'Testchat'
        )
    })

    it('zeigt ein alert bei fehlgeschlagenem Login', async () => {
        const user = userEvent.setup()
        const onLoginSuccess = vi.fn()
        const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

        vi.mocked(checkLogin).mockRejectedValue(new Error('Login failed'))

        render(<Login onLoginSuccess={onLoginSuccess} />)

        await user.type(screen.getByPlaceholderText('Username'), 'user')
        await user.type(screen.getByPlaceholderText('Password'), 'pw')
        await user.click(screen.getByRole('button', { name: 'Accept' }))

        expect(checkLogin).toHaveBeenCalledWith('user', 'pw')
        expect(onLoginSuccess).not.toHaveBeenCalled()
        expect(alertSpy).toHaveBeenCalledWith('Login failed')

        alertSpy.mockRestore()
        consoleSpy.mockRestore()
    })

    it('macht nichts bei leerem Username oder Passwort', async () => {
        const user = userEvent.setup()
        const onLoginSuccess = vi.fn()

        render(<Login onLoginSuccess={onLoginSuccess} />)

        await user.click(screen.getByRole('button', { name: 'Accept' }))

        expect(checkLogin).not.toHaveBeenCalled()
        expect(onLoginSuccess).not.toHaveBeenCalled()
    })
})