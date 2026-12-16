import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { AuthContext } from '../auth/AuthContext'
import LoginPage from './LoginPage'

function renderLogin({ user = null, login = vi.fn(), sessionExpired = false } = {}) {
  render(
    <AuthContext.Provider value={{ user, login, sessionExpired }}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/student" element={<p>Student home</p>} />
          <Route path="/instructor" element={<p>Instructor home</p>} />
          <Route path="/admin" element={<p>Admin home</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
  return { login }
}

function fillAndSubmit(email, password) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginPage: form checks', () => {
  it('asks for both fields when the form is empty and does not call login', () => {
    const { login } = renderLogin()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByText('Email is required')).toBeTruthy()
    expect(screen.getByText('Password is required')).toBeTruthy()
    expect(login).not.toHaveBeenCalled()
  })

  it('rejects an e-mail address that is not valid', () => {
    const { login } = renderLogin()
    fillAndSubmit('not-an-email', 'Secret123')
    expect(screen.getByText('Enter a valid email address')).toBeTruthy()
    expect(login).not.toHaveBeenCalled()
  })

  it('shows the "session expired" message', () => {
    renderLogin({ sessionExpired: true })
    expect(screen.getByRole('alert').textContent).toContain('Your session has expired, please sign in again')
  })
})

describe('LoginPage: signing in', () => {
  it('calls login with the trimmed e-mail and opens the page of the role', async () => {
    const login = vi.fn().mockResolvedValue({ role: 'STUDENT' })
    renderLogin({ login })
    fillAndSubmit('  student@example.com ', 'Student123')
    expect(await screen.findByText('Student home')).toBeTruthy()
    expect(login).toHaveBeenCalledWith('student@example.com', 'Student123')
  })

  it('opens the instructor page for an instructor', async () => {
    renderLogin({ login: vi.fn().mockResolvedValue({ role: 'INSTRUCTOR' }) })
    fillAndSubmit('instructor@example.com', 'Instructor123')
    expect(await screen.findByText('Instructor home')).toBeTruthy()
  })

  it('shows "Signing in..." while the request is running', () => {
    renderLogin({ login: vi.fn(() => new Promise(() => {})) })
    fillAndSubmit('student@example.com', 'Student123')
    expect(screen.getByRole('button', { name: 'Signing in...' })).toBeTruthy()
  })

  it.each([
    [new ApiError({ status: 401 }), 'Invalid email or password'],
    [new ApiError({ status: 0 }), 'Cannot reach the server, please try again'],
    [new ApiError({ status: 400 }), 'Please check your email and password'],
    [new ApiError({ status: 500 }), 'Something went wrong, please try again'],
    [new Error('boom'), 'Something went wrong, please try again'],
  ])('shows the right message for the error %#', async (error, message) => {
    renderLogin({ login: vi.fn().mockRejectedValue(error) })
    fillAndSubmit('student@example.com', 'Student123')
    expect((await screen.findByRole('alert')).textContent).toContain(message)
    expect(screen.queryByText('Student home')).toBeNull()
  })

  it('sends a user who is already logged in to the page of the role', () => {
    renderLogin({ user: { role: 'ADMIN' } })
    expect(screen.getByText('Admin home')).toBeTruthy()
  })
})
