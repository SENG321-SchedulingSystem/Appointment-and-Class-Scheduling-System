import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthContext } from '../auth/AuthContext'
import ProtectedRoute from './ProtectedRoute'

function renderAt(user, role) {
  render(
    <AuthContext.Provider value={{ user }}>
      <MemoryRouter initialEntries={['/secret']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/student" element={<p>Student home</p>} />
          <Route path="/admin" element={<p>Admin home</p>} />
          <Route
            path="/secret"
            element={
              <ProtectedRoute role={role}>
                <p>Secret page</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('ProtectedRoute', () => {
  it('sends a user who is not logged in to the login page', () => {
    renderAt(null, 'ADMIN')
    expect(screen.getByText('Login page')).toBeTruthy()
    expect(screen.queryByText('Secret page')).toBeNull()
  })

  it('shows the page to a user with the right role', () => {
    renderAt({ role: 'ADMIN' }, 'ADMIN')
    expect(screen.getByText('Secret page')).toBeTruthy()
  })

  it('sends a user with another role to the start page of that role', () => {
    renderAt({ role: 'STUDENT' }, 'ADMIN')
    expect(screen.getByText('Student home')).toBeTruthy()
    expect(screen.queryByText('Secret page')).toBeNull()
  })

  it('shows the page to every logged-in user when no role is required', () => {
    renderAt({ role: 'STUDENT' }, undefined)
    expect(screen.getByText('Secret page')).toBeTruthy()
  })

  it('sends a user with an unknown role to the login page', () => {
    renderAt({ role: 'UNKNOWN' }, 'ADMIN')
    expect(screen.getByText('Login page')).toBeTruthy()
  })
})
