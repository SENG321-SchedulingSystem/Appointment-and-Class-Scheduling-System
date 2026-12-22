import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Every test starts clean: unmount rendered components, restore mocks and
// globals (fetch, env) and forget the saved login session.
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  sessionStorage.clear()
})
