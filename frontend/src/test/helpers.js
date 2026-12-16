import { vi } from 'vitest'

// Replaces fetch with a mock that answers with the given status and JSON body.
// Pass `rawText` to answer with text that is not JSON.
export function mockFetch(status = 200, body = undefined, rawText = undefined) {
  const text = rawText !== undefined ? rawText : body === undefined ? '' : JSON.stringify(body)
  const fn = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

// Replaces fetch with a custom handler: (url: URL, init) => { status, body }.
export function mockFetchWith(handler) {
  const fn = vi.fn(async (url, init) => {
    const { status = 200, body } = handler(new URL(url), init)
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => (body === undefined ? '' : JSON.stringify(body)),
    }
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

// URL and options of the last fetch call.
export function lastCall(fetchMock) {
  const [url, init] = fetchMock.mock.calls.at(-1)
  return { url: new URL(url), init }
}
