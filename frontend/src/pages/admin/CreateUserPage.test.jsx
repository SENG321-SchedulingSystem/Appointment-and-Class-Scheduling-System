import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import { lastCall, mockFetch } from '../../test/helpers'
import CreateUserPage from './CreateUserPage'

function renderPage() {
  // callApi runs the request with a fixed token, like the real AuthProvider does.
  const callApi = vi.fn((request) => request('admin-token'))
  render(
    <AuthContext.Provider value={{ callApi }}>
      <CreateUserPage />
    </AuthContext.Provider>,
  )
}

function fill({ name = '', email = '', password = '' } = {}) {
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: name } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } })
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Create user' }))

describe('CreateUserPage: form checks', () => {
  it('asks for all fields when the form is empty and sends nothing', () => {
    const fetchMock = mockFetch(201, {})
    renderPage()
    submit()
    expect(screen.getByText('Full name is required')).toBeTruthy()
    expect(screen.getByText('Email is required')).toBeTruthy()
    expect(screen.getByText('Password is required')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects an e-mail address that is not valid', () => {
    renderPage()
    fill({ name: 'Ada', email: 'ada', password: 'Passw0rd!' })
    submit()
    expect(screen.getByText('Enter a valid email address')).toBeTruthy()
  })

  it('rejects a password shorter than 8 characters', () => {
    renderPage()
    fill({ name: 'Ada', email: 'ada@example.com', password: 'short' })
    submit()
    expect(screen.getByText('Password must be at least 8 characters')).toBeTruthy()
  })
})

describe('CreateUserPage: creating a user', () => {
  it('sends the user to POST /users, shows a success message and clears the form', async () => {
    const fetchMock = mockFetch(201, { id: 'u1', name: 'Ada Lovelace', email: 'ada@example.com', role: 'INSTRUCTOR' })
    renderPage()
    fill({ name: ' Ada Lovelace ', email: ' ada@example.com ', password: 'Passw0rd!' })
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'INSTRUCTOR' } })
    submit()

    expect((await screen.findByRole('status')).textContent).toContain('User created: Ada Lovelace (INSTRUCTOR)')
    const { url, init } = lastCall(fetchMock)
    expect(url.pathname).toBe('/users')
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer admin-token')
    expect(JSON.parse(init.body)).toEqual({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'Passw0rd!',
      role: 'INSTRUCTOR',
    })
    expect(screen.getByLabelText('Full name').value).toBe('')
  })

  it('shows that the e-mail address is already in use (409)', async () => {
    mockFetch(409, { code: 'EMAIL_ALREADY_EXISTS' })
    renderPage()
    fill({ name: 'Ada', email: 'ada@example.com', password: 'Passw0rd!' })
    submit()
    expect(await screen.findByText('This email is already in use')).toBeTruthy()
  })

  it('shows the detail of a 400 answer', async () => {
    mockFetch(400, { code: 'VALIDATION_ERROR', detail: 'Name is too long' })
    renderPage()
    fill({ name: 'Ada', email: 'ada@example.com', password: 'Passw0rd!' })
    submit()
    expect(await screen.findByText('Name is too long')).toBeTruthy()
  })

  it('shows a permission message for 403', async () => {
    mockFetch(403, { code: 'FORBIDDEN' })
    renderPage()
    fill({ name: 'Ada', email: 'ada@example.com', password: 'Passw0rd!' })
    submit()
    expect(await screen.findByText('You do not have permission to create users')).toBeTruthy()
  })

  it('shows a message when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    renderPage()
    fill({ name: 'Ada', email: 'ada@example.com', password: 'Passw0rd!' })
    submit()
    expect(await screen.findByText('Cannot reach the server, please try again')).toBeTruthy()
  })
})
