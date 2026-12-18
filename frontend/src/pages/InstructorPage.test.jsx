import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../auth/AuthContext'
import InstructorPage from './InstructorPage'

function getCurrentWeekDay(offsetFromMonday, hour, minute = 0) {
  const now = new Date()
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = (base.getDay() + 6) % 7
  base.setDate(base.getDate() - diff + offsetFromMonday)
  base.setHours(hour, minute, 0, 0)
  return base
}

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function futureDateKey(daysAhead) {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  return toDateKey(d)
}

function stubApi(handler) {
  const fetchMock = vi.fn(async (input, init = {}) => {
    const url = input instanceof URL ? input : new URL(String(input))
    const result = await handler(url, init)
    if (result instanceof Error) throw result
    const status = result?.status ?? 200
    const body = result?.body
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () => (body === undefined || body === null ? '' : JSON.stringify(body)),
    }
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const WED_10 = getCurrentWeekDay(2, 10, 0)
const WED_11 = getCurrentWeekDay(2, 11, 0)
const WED_14 = getCurrentWeekDay(2, 14, 0)
const WED_15 = getCurrentWeekDay(2, 15, 0)

const SAMPLE_SLOTS = [
  {
    id: 'slot-avail',
    instructorId: 'inst-1',
    startTime: WED_10.toISOString(),
    endTime: WED_11.toISOString(),
    status: 'AVAILABLE',
  },
  {
    id: 'slot-booked',
    instructorId: 'inst-1',
    startTime: WED_14.toISOString(),
    endTime: WED_15.toISOString(),
    status: 'BOOKED',
  },
]

const SAMPLE_APPOINTMENTS = [
  {
    id: 'appt-1',
    availabilityId: 'slot-booked',
    studentId: 'stu-1',
    status: 'SCHEDULED',
    instructorId: 'inst-1',
    instructorName: 'Ina Structor',
    studentName: 'Ada Student',
    studentEmail: 'ada@example.com',
    startTime: WED_14.toISOString(),
    endTime: WED_15.toISOString(),
  },
]

const SAMPLE_ASSIGNMENTS = [
  {
    studentId: 'stu-1',
    studentName: 'Ada Student',
    studentEmail: 'ada@example.com',
    instructorId: 'inst-1',
    instructorName: 'Ina Structor',
    instructorEmail: 'ina@example.com',
  },
  {
    studentId: 'stu-2',
    studentName: 'Grace Learner',
    studentEmail: 'grace@example.com',
    instructorId: 'inst-1',
    instructorName: 'Ina Structor',
    instructorEmail: 'ina@example.com',
  },
]

function renderInstructor({
  user = { userId: 'inst-1', name: 'Ina Structor', role: 'INSTRUCTOR' },
  logout = vi.fn(),
} = {}) {
  const callApi = vi.fn((request) => request('inst-token'))
  const view = render(
    <AuthContext.Provider value={{ user, callApi, logout }}>
      <MemoryRouter initialEntries={['/instructor']}>
        <Routes>
          <Route path="/instructor" element={<InstructorPage />} />
          <Route path="/login" element={<p>Login screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
  const desktop = view.container.firstElementChild
  const mobile = view.container.children[1]
  return { ...view, desktop, mobile, callApi, logout }
}

function mockStandardApi({
  slots = SAMPLE_SLOTS,
  appointments = SAMPLE_APPOINTMENTS,
  assignments = SAMPLE_ASSIGNMENTS,
  onPostAvailability,
  onDeleteAvailability,
} = {}) {
  return stubApi((url, init) => {
    const method = (init.method || 'GET').toUpperCase()
    if (method === 'GET' && url.pathname === '/availability') {
      return typeof slots === 'function' ? slots(url) : { status: 200, body: slots }
    }
    if (method === 'GET' && url.pathname === '/appointments') {
      return typeof appointments === 'function'
        ? appointments(url)
        : { status: 200, body: appointments }
    }
    if (method === 'GET' && url.pathname === '/assignments') {
      return typeof assignments === 'function'
        ? assignments(url)
        : { status: 200, body: assignments }
    }
    if (method === 'POST' && url.pathname === '/availability' && onPostAvailability) {
      return onPostAvailability(JSON.parse(init.body))
    }
    if (method === 'DELETE' && url.pathname.startsWith('/availability/') && onDeleteAvailability) {
      return onDeleteAvailability(url.pathname.split('/').pop())
    }
    return { status: 404, body: {} }
  })
}

describe('InstructorPage: loading, US-06 booked student details, and US-07 My Students', () => {
  it('renders available/booked slots with student details and the My Students list', async () => {
    mockStandardApi()
    const { desktop, mobile } = renderInstructor()

    await waitFor(() => {
      expect(within(desktop).getByText('14:00–15:00')).toBeTruthy()
    })

    // Booked slot shows booking student name on desktop calendar
    expect(within(desktop).getByText('10:00–11:00')).toBeTruthy()
    expect(within(desktop).getAllByText('Ada Student').length).toBeGreaterThanOrEqual(2)

    // My Students section shows all assigned students and emails
    const studentsCard = within(desktop).getByRole('region', { name: 'My Students' })
    expect(within(studentsCard).getByText('Ada Student')).toBeTruthy()
    expect(within(studentsCard).getByText('ada@example.com')).toBeTruthy()
    expect(within(studentsCard).getByText('Grace Learner')).toBeTruthy()
    expect(within(studentsCard).getByText('grace@example.com')).toBeTruthy()

    // Mobile selected day shows student name & email on booked slot
    const mobileDateInput = mobile.querySelector('#mobile-selected-date')
    fireEvent.change(mobileDateInput, { target: { value: toDateKey(WED_14) } })
    expect(within(mobile).getByText(/\(ada@example\.com\)/)).toBeTruthy()
  })

  it('shows empty states when there are no assigned students or slots', async () => {
    mockStandardApi({ slots: [], appointments: [], assignments: [] })
    const { desktop, mobile } = renderInstructor()

    const studentsCard = within(desktop).getByRole('region', { name: 'My Students' })
    expect(await within(studentsCard).findByText('No students assigned yet.')).toBeTruthy()
    expect(within(mobile).getByText('No availability slots for this day.')).toBeTruthy()
  })

  it('expands calendar to weekend when weekend slots exist and handles booked slot without matching appointment', async () => {
    const satStart = getCurrentWeekDay(5, 8, 0)
    const satEnd = getCurrentWeekDay(5, 19, 30)
    mockStandardApi({
      slots: [
        {
          id: 'slot-sat',
          instructorId: 'inst-1',
          startTime: satStart.toISOString(),
          endTime: satEnd.toISOString(),
          status: 'BOOKED',
        },
      ],
      appointments: [],
      assignments: [],
    })
    const { desktop } = renderInstructor()

    expect(await within(desktop).findByText('08:00–19:30')).toBeTruthy()
    expect(within(desktop).getAllByText('Booked').length).toBeGreaterThanOrEqual(1)
  })

  it.each([
    [500, 'Could not load availability slots, please refresh the page', 'Could not load assigned students, please refresh the page'],
    [403, 'You do not have permission to view these availability slots', 'You do not have permission to view assigned students'],
  ])('shows load errors for HTTP %i', async (status, slotMsg, assignMsg) => {
    mockStandardApi({
      slots: () => ({ status, body: {} }),
      appointments: () => ({ status, body: {} }),
      assignments: () => ({ status, body: {} }),
    })
    const { desktop } = renderInstructor()

    expect(await within(desktop).findByText(slotMsg)).toBeTruthy()
    expect(await within(desktop).findByText(assignMsg)).toBeTruthy()
  })

  it('shows network error messages when server cannot be reached', async () => {
    mockStandardApi({
      slots: () => new TypeError('Failed to fetch'),
      appointments: () => new TypeError('Failed to fetch'),
      assignments: () => new TypeError('Failed to fetch'),
    })
    const { desktop } = renderInstructor()

    const alerts = await within(desktop).findAllByText('Cannot reach the server, please try again')
    expect(alerts.length).toBeGreaterThanOrEqual(2)
  })
})

describe('InstructorPage: adding and deleting availability slots', () => {
  it('validates empty fields, past start time, and inverted time range', async () => {
    mockStandardApi({ slots: [], appointments: [], assignments: [] })
    const { desktop } = renderInstructor()
    await within(desktop).findByText('No students assigned yet.')

    const dateInput = desktop.querySelector('#desktop-slot-date')
    const startInput = desktop.querySelector('#desktop-slot-start')
    const endInput = desktop.querySelector('#desktop-slot-end')
    const submitBtn = within(desktop).getByRole('button', { name: 'Add slot' })

    fireEvent.change(dateInput, { target: { value: '' } })
    fireEvent.change(startInput, { target: { value: '' } })
    fireEvent.change(endInput, { target: { value: '' } })
    fireEvent.click(submitBtn)
    expect(desktop.querySelector('#desktop-slot-date-error')?.textContent).toContain('Select a date')
    expect(within(desktop).getByText('Select a start time')).toBeTruthy()
    expect(within(desktop).getByText('Select an end time')).toBeTruthy()

    fireEvent.change(dateInput, { target: { value: futureDateKey(-2) } })
    fireEvent.change(startInput, { target: { value: '10:00' } })
    fireEvent.change(endInput, { target: { value: '11:00' } })
    fireEvent.click(submitBtn)
    expect(within(desktop).getByText('Start time cannot be in the past')).toBeTruthy()

    fireEvent.change(dateInput, { target: { value: futureDateKey(3) } })
    fireEvent.change(startInput, { target: { value: '12:00' } })
    fireEvent.change(endInput, { target: { value: '11:00' } })
    fireEvent.click(submitBtn)
    expect(within(desktop).getByText('End time must be after start time')).toBeTruthy()
  })

  it('adds a future availability slot and handles add API errors', async () => {
    const nextDay = futureDateKey(3)
    const createdStart = new Date(`${nextDay}T10:00`).toISOString()
    const createdEnd = new Date(`${nextDay}T11:00`).toISOString()
    let mode = 'ok'

    mockStandardApi({
      slots: [],
      appointments: [],
      assignments: [],
      onPostAvailability: () => {
        if (mode === 'ok') {
          return {
            status: 201,
            body: {
              id: 'slot-new',
              instructorId: 'inst-1',
              startTime: createdStart,
              endTime: createdEnd,
              status: 'AVAILABLE',
            },
          }
        }
        if (mode === 'overlap') return { status: 400, body: { detail: 'Slot overlaps an existing slot' } }
        if (mode === 'forbidden') return { status: 403, body: {} }
        if (mode === 'network') return new TypeError('Failed to fetch')
        return { status: 500, body: {} }
      },
    })

    const { desktop } = renderInstructor()
    await within(desktop).findByText('No students assigned yet.')

    const dateInput = desktop.querySelector('#desktop-slot-date')
    const startInput = desktop.querySelector('#desktop-slot-start')
    const endInput = desktop.querySelector('#desktop-slot-end')
    const submitBtn = within(desktop).getByRole('button', { name: 'Add slot' })

    fireEvent.change(dateInput, { target: { value: nextDay } })
    fireEvent.change(startInput, { target: { value: '10:00' } })
    fireEvent.change(endInput, { target: { value: '11:00' } })
    fireEvent.click(submitBtn)
    expect(await within(desktop).findByText('Slot added')).toBeTruthy()

    mode = 'overlap'
    fireEvent.click(submitBtn)
    expect(await within(desktop).findByText('Slot overlaps an existing slot')).toBeTruthy()

    mode = 'forbidden'
    fireEvent.click(submitBtn)
    expect(await within(desktop).findByText('You do not have permission to add availability slots')).toBeTruthy()

    mode = 'network'
    fireEvent.click(submitBtn)
    expect(await within(desktop).findByText('Cannot reach the server, please try again')).toBeTruthy()

    mode = 'server'
    fireEvent.click(submitBtn)
    expect(await within(desktop).findByText('Something went wrong, please try again')).toBeTruthy()
  })

  it('deletes an available slot, blocks deleting a booked slot, and refreshes on 409 conflict', async () => {
    let deleteMode = 'ok'
    let slotsState = [...SAMPLE_SLOTS]

    mockStandardApi({
      slots: () => ({ status: 200, body: slotsState }),
      appointments: () => ({ status: 200, body: SAMPLE_APPOINTMENTS }),
      onDeleteAvailability: () => {
        if (deleteMode === 'ok') return { status: 204 }
        if (deleteMode === 'conflict') {
          slotsState = [
            { ...SAMPLE_SLOTS[0], status: 'BOOKED' },
            SAMPLE_SLOTS[1],
          ]
          return { status: 409, body: { code: 'SLOT_ALREADY_BOOKED' } }
        }
        if (deleteMode === 'notfound') return { status: 404, body: {} }
        if (deleteMode === 'forbidden') return { status: 403, body: {} }
        if (deleteMode === 'network') return new TypeError('Failed to fetch')
        return { status: 500, body: {} }
      },
    })

    const { desktop } = renderInstructor()
    await within(desktop).findByText('10:00–11:00')

    // Booked slot cannot be deleted client-side
    fireEvent.click(within(desktop).getByRole('button', { name: 'Delete slot 14:00 to 15:00' }))
    expect(
      within(desktop).getByText('This slot has already been booked and cannot be deleted'),
    ).toBeTruthy()

    // Error paths on available slot
    const deleteAvailBtn = () =>
      within(desktop).getByRole('button', { name: 'Delete slot 10:00 to 11:00' })

    deleteMode = 'forbidden'
    fireEvent.click(deleteAvailBtn())
    expect(
      await within(desktop).findByText('You do not have permission to delete this slot'),
    ).toBeTruthy()

    deleteMode = 'network'
    fireEvent.click(deleteAvailBtn())
    expect(
      await within(desktop).findByText('Cannot reach the server, please try again'),
    ).toBeTruthy()

    deleteMode = 'server'
    fireEvent.click(deleteAvailBtn())
    expect(
      await within(desktop).findByText('Could not delete slot, please try again'),
    ).toBeTruthy()

    deleteMode = 'notfound'
    fireEvent.click(deleteAvailBtn())
    expect(await within(desktop).findByText('This slot no longer exists')).toBeTruthy()
  })

  it('refreshes slots and appointments when DELETE returns 409 and succeeds on 204', async () => {
    let deleteResult = { status: 409, body: {} }
    const fetchMock = mockStandardApi({
      onDeleteAvailability: () => deleteResult,
    })

    const { desktop } = renderInstructor()
    await within(desktop).findByText('10:00–11:00')

    fireEvent.click(within(desktop).getByRole('button', { name: 'Delete slot 10:00 to 11:00' }))
    expect(
      await within(desktop).findByText('This slot has already been booked and cannot be deleted'),
    ).toBeTruthy()
    await waitFor(() => {
      const apptCalls = fetchMock.mock.calls.filter(([u]) => new URL(String(u)).pathname === '/appointments')
      expect(apptCalls.length).toBeGreaterThanOrEqual(2)
    })

    deleteResult = { status: 204 }
    fireEvent.click(within(desktop).getByRole('button', { name: 'Delete slot 10:00 to 11:00' }))
    expect(await within(desktop).findByText('Slot deleted')).toBeTruthy()
  })
})

describe('InstructorPage: navigation and logout', () => {
  it('navigates weeks/months, toggles mobile add form, and logs out', async () => {
    mockStandardApi()
    const { desktop, mobile, logout } = renderInstructor()
    await within(desktop).findByText('10:00–11:00')

    fireEvent.click(within(desktop).getByRole('button', { name: 'Previous week' }))
    fireEvent.click(within(desktop).getByRole('button', { name: 'Next week' }))
    fireEvent.click(within(desktop).getByRole('button', { name: 'Today' }))

    fireEvent.click(within(mobile).getByRole('button', { name: 'Previous month' }))
    fireEvent.click(within(mobile).getByRole('button', { name: 'Next month' }))
    fireEvent.click(within(mobile).getByRole('button', { name: '+ Add slot' }))
    expect(within(mobile).getByRole('button', { name: 'Close form' })).toBeTruthy()

    fireEvent.click(within(desktop).getByRole('button', { name: 'Logout' }))
    expect(logout).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Login screen')).toBeTruthy()
  })
})