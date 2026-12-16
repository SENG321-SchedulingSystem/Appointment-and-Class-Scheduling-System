import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { mockFetch } from '../test/helpers'
import { useAuth } from './AuthContext'
import { AuthProvider } from './AuthProvider'

const KEY = 'scheduling.session'
const SESSION = { token: 'tok', userId: 'u1', name: 'Ada Student', role: 'STUDENT' }

function setup() {
  return renderHook(useAuth, { wrapper: AuthProvider })
}

describe('AuthProvider: start', () => {
  it('starts without a user when nothing is saved', () => {
    const { result } = setup()
    expect(result.current.user).toBeNull()
    expect(result.current.sessionExpired).toBe(false)
  })

  it('restores the session that is saved in sessionStorage', () => {
    sessionStorage.setItem(KEY, JSON.stringify(SESSION))
    const { result } = setup()
    expect(result.current.user).toEqual(SESSION)
  })

  it('ignores a damaged saved session', () => {
    sessionStorage.setItem(KEY, '{not json')
    const { result } = setup()
    expect(result.current.user).toBeNull()
  })
})

describe('AuthProvider: login and logout', () => {
  it('login saves the session and sets the user', async () => {
    mockFetch(200, SESSION)
    const { result } = setup()

    let returned
    await act(async () => {
      returned = await result.current.login('student@example.com', 'Student123')
    })

    expect(returned).toEqual(SESSION)
    expect(result.current.user).toEqual(SESSION)
    expect(JSON.parse(sessionStorage.getItem(KEY))).toEqual(SESSION)
  })

  it('login passes the error on and keeps the user empty when the password is wrong', async () => {
    mockFetch(401, { code: 'INVALID_CREDENTIALS', title: 'Unauthorized' })
    const { result } = setup()

    await act(async () => {
      await expect(result.current.login('student@example.com', 'wrong')).rejects.toBeInstanceOf(ApiError)
    })

    expect(result.current.user).toBeNull()
    expect(sessionStorage.getItem(KEY)).toBeNull()
  })

  it('logout removes the user and the saved session', () => {
    sessionStorage.setItem(KEY, JSON.stringify(SESSION))
    const { result } = setup()

    act(() => result.current.logout())

    expect(result.current.user).toBeNull()
    expect(sessionStorage.getItem(KEY)).toBeNull()
  })
})

describe('AuthProvider: callApi', () => {
  it('runs the request with the token of the user', async () => {
    sessionStorage.setItem(KEY, JSON.stringify(SESSION))
    const { result } = setup()
    const request = vi.fn().mockResolvedValue('result')

    await expect(result.current.callApi(request)).resolves.toBe('result')
    expect(request).toHaveBeenCalledWith('tok')
  })

  it('logs the user out and marks the session as expired on 401', async () => {
    sessionStorage.setItem(KEY, JSON.stringify(SESSION))
    const { result } = setup()
    const error = new ApiError({ status: 401, code: 'UNAUTHORIZED' })

    await act(async () => {
      await expect(result.current.callApi(() => Promise.reject(error))).rejects.toBe(error)
    })

    expect(result.current.user).toBeNull()
    expect(result.current.sessionExpired).toBe(true)
    expect(sessionStorage.getItem(KEY)).toBeNull()
  })

  it('keeps the user logged in on other errors (403)', async () => {
    sessionStorage.setItem(KEY, JSON.stringify(SESSION))
    const { result } = setup()
    const error = new ApiError({ status: 403, code: 'FORBIDDEN' })

    await act(async () => {
      await expect(result.current.callApi(() => Promise.reject(error))).rejects.toBe(error)
    })

    expect(result.current.user).toEqual(SESSION)
    expect(result.current.sessionExpired).toBe(false)
  })

  it('clears the "session expired" flag after a new login', async () => {
    sessionStorage.setItem(KEY, JSON.stringify(SESSION))
    const { result } = setup()
    await act(async () => {
      await expect(result.current.callApi(() => Promise.reject(new ApiError({ status: 401 })))).rejects.toBeInstanceOf(ApiError)
    })
    expect(result.current.sessionExpired).toBe(true)

    mockFetch(200, SESSION)
    await act(async () => {
      await result.current.login('student@example.com', 'Student123')
    })
    expect(result.current.sessionExpired).toBe(false)
  })
})
