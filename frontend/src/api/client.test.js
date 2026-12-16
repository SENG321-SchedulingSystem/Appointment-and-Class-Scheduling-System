import { describe, expect, it, vi } from 'vitest'
import { lastCall, mockFetch } from '../test/helpers'
import { ApiError, api, apiRequest } from './client'

describe('API_BASE_URL', () => {
  it('defaults to http://localhost:3000', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    vi.resetModules()
    const mod = await import('./client')
    expect(mod.API_BASE_URL).toBe('http://localhost:3000')
  })

  it('takes the value of VITE_API_BASE_URL and removes trailing slashes', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com///')
    vi.resetModules()
    const mod = await import('./client')
    expect(mod.API_BASE_URL).toBe('https://api.example.com')
  })
})

describe('ApiError', () => {
  it('keeps status, code, title and detail', () => {
    const err = new ApiError({ status: 409, code: 'SLOT_UNAVAILABLE', title: 'Conflict', detail: 'Already booked' })
    expect(err).toBeInstanceOf(Error)
    expect(err.name).toBe('ApiError')
    expect(err.status).toBe(409)
    expect(err.code).toBe('SLOT_UNAVAILABLE')
    expect(err.title).toBe('Conflict')
    expect(err.detail).toBe('Already booked')
    expect(err.message).toBe('Already booked')
  })

  it('uses the title when there is no detail', () => {
    expect(new ApiError({ status: 400, title: 'Bad Request' }).message).toBe('Bad Request')
  })

  it('uses a generic message when there is neither detail nor title', () => {
    expect(new ApiError({ status: 500 }).message).toBe('Request failed with status 500')
  })
})

describe('apiRequest', () => {
  it('sends a GET request without body, content type or token by default', async () => {
    const fetchMock = mockFetch(200, [])
    await apiRequest('/users')
    const { url, init } = lastCall(fetchMock)
    expect(url.pathname).toBe('/users')
    expect(init.method).toBe('GET')
    expect(init.body).toBeUndefined()
    expect(init.headers).toEqual({})
  })

  it('adds the bearer token when a token is given', async () => {
    const fetchMock = mockFetch(200, [])
    await apiRequest('/users', { token: 'abc' })
    expect(lastCall(fetchMock).init.headers.Authorization).toBe('Bearer abc')
  })

  it('sends the body as JSON with a JSON content type', async () => {
    const fetchMock = mockFetch(201, { id: '1' })
    await apiRequest('/users', { method: 'POST', body: { name: 'Ada' } })
    const { init } = lastCall(fetchMock)
    expect(init.method).toBe('POST')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(init.body)).toEqual({ name: 'Ada' })
  })

  it('adds query parameters and skips empty, null and undefined values', async () => {
    const fetchMock = mockFetch(200, [])
    await apiRequest('/availability', { query: { from: '2026-12-20', to: '', instructorId: undefined, x: null, role: 'STUDENT' } })
    const { url } = lastCall(fetchMock)
    expect(Object.fromEntries(url.searchParams)).toEqual({ from: '2026-12-20', role: 'STUDENT' })
  })

  it('returns the parsed JSON body', async () => {
    mockFetch(200, { id: 'u1', role: 'ADMIN' })
    await expect(apiRequest('/users')).resolves.toEqual({ id: 'u1', role: 'ADMIN' })
  })

  it('returns null for an empty body (for example 204)', async () => {
    mockFetch(204)
    await expect(apiRequest('/availability/a1', { method: 'DELETE' })).resolves.toBeNull()
  })

  it('returns null when a successful answer is not JSON', async () => {
    mockFetch(200, undefined, 'not json')
    await expect(apiRequest('/users')).resolves.toBeNull()
  })

  it('throws an ApiError with the fields of the error body', async () => {
    mockFetch(409, { code: 'SLOT_UNAVAILABLE', title: 'Conflict', detail: 'This slot is already booked.' })
    const promise = apiRequest('/appointments', { method: 'POST', body: {} })
    await expect(promise).rejects.toBeInstanceOf(ApiError)
    await expect(promise).rejects.toMatchObject({
      status: 409,
      code: 'SLOT_UNAVAILABLE',
      title: 'Conflict',
      message: 'This slot is already booked.',
    })
  })

  it('throws an ApiError with only the status when the error body is not JSON', async () => {
    mockFetch(500, undefined, '<html>Server error</html>')
    await expect(apiRequest('/users')).rejects.toMatchObject({
      status: 500,
      message: 'Request failed with status 500',
    })
  })

  it('turns a network failure into an ApiError with status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(apiRequest('/users')).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
  })
})

describe('api wrappers (one call per operation in openapi.yaml)', () => {
  const cases = [
    ['login', () => api.login('a@b.co', 'pw'), 'POST', '/auth/login', {}, { email: 'a@b.co', password: 'pw' }, false],
    ['listUsers', () => api.listUsers('tok', 'STUDENT'), 'GET', '/users', { role: 'STUDENT' }, undefined, true],
    [
      'createUser',
      () => api.createUser('tok', { name: 'Ada', email: 'a@b.co', password: 'Passw0rd!', role: 'STUDENT' }),
      'POST',
      '/users',
      {},
      { name: 'Ada', email: 'a@b.co', password: 'Passw0rd!', role: 'STUDENT' },
      true,
    ],
    [
      'assignStudent',
      () => api.assignStudent('tok', 's1', 'i1'),
      'POST',
      '/assignments',
      {},
      { studentId: 's1', instructorId: 'i1' },
      true,
    ],
    ['listAssignments', () => api.listAssignments('tok'), 'GET', '/assignments', {}, undefined, true],
    [
      'listAvailability',
      () => api.listAvailability('tok', { from: '2026-12-20', to: '2026-12-27', instructorId: 'i1' }),
      'GET',
      '/availability',
      { from: '2026-12-20', to: '2026-12-27', instructorId: 'i1' },
      undefined,
      true,
    ],
    ['listAvailability without options', () => api.listAvailability('tok'), 'GET', '/availability', {}, undefined, true],
    [
      'addAvailability',
      () => api.addAvailability('tok', '2026-12-20T10:00:00.000Z', '2026-12-20T11:00:00.000Z'),
      'POST',
      '/availability',
      {},
      { startTime: '2026-12-20T10:00:00.000Z', endTime: '2026-12-20T11:00:00.000Z' },
      true,
    ],
    ['deleteAvailability', () => api.deleteAvailability('tok', 'a1'), 'DELETE', '/availability/a1', {}, undefined, true],
    ['bookAppointment', () => api.bookAppointment('tok', 'a1'), 'POST', '/appointments', {}, { availabilityId: 'a1' }, true],
    [
      'listAppointments',
      () => api.listAppointments('tok', { from: '2026-12-20', to: '2026-12-27' }),
      'GET',
      '/appointments',
      { from: '2026-12-20', to: '2026-12-27' },
      undefined,
      true,
    ],
    ['listAppointments without options', () => api.listAppointments('tok'), 'GET', '/appointments', {}, undefined, true],
  ]

  it.each(cases)('%s', async (_name, call, method, path, query, body, withToken) => {
    const fetchMock = mockFetch(200, {})
    await call()
    const { url, init } = lastCall(fetchMock)
    expect(init.method).toBe(method)
    expect(url.pathname).toBe(path)
    expect(Object.fromEntries(url.searchParams)).toEqual(query)
    if (body === undefined) expect(init.body).toBeUndefined()
    else expect(JSON.parse(init.body)).toEqual(body)
    if (withToken) expect(init.headers.Authorization).toBe('Bearer tok')
    else expect(init.headers.Authorization).toBeUndefined()
  })

  it('deleteAvailability encodes the slot id', async () => {
    const fetchMock = mockFetch(204)
    await api.deleteAvailability('tok', 'a/b c')
    expect(lastCall(fetchMock).url.pathname).toBe('/availability/a%2Fb%20c')
  })
})
