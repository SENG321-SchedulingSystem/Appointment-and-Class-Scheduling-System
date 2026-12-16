import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, ROLE_HOME, useAuth } from './AuthContext'

describe('ROLE_HOME', () => {
  it('maps every role to its start page', () => {
    expect(ROLE_HOME).toEqual({ ADMIN: '/admin', INSTRUCTOR: '/instructor', STUDENT: '/student' })
  })
})

describe('useAuth', () => {
  it('returns the value of the provider', () => {
    const value = { user: { role: 'ADMIN' } }
    const wrapper = ({ children }) => <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    const { result } = renderHook(useAuth, { wrapper })
    expect(result.current).toBe(value)
  })

  it('throws when it is used outside <AuthProvider>', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(useAuth)).toThrow('useAuth must be used inside <AuthProvider>')
  })
})
