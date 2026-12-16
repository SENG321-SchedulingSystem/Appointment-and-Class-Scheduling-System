import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/AuthContext'
import { mockFetchWith } from '../../test/helpers'
import AssignStudentPage from './AssignStudentPage'

const STUDENTS = [{ id: 's1', name: 'Stu Dent', email: 'stu@example.com', role: 'STUDENT' }]
const INSTRUCTORS = [{ id: 'i1', name: 'Ina Structor', email: 'ina@example.com', role: 'INSTRUCTOR' }]

// Answers GET /users?role=... with the lists and POST /assignments with `assignResult`.
function mockApi({ students = STUDENTS, instructors = INSTRUCTORS, assignResult = { status: 201, body: {} } } = {}) {
  return mockFetchWith((url, init) => {
    if (init.method === 'POST' && url.pathname === '/assignments') return assignResult
    if (url.pathname === '/users') {
      return { status: 200, body: url.searchParams.get('role') === 'STUDENT' ? students : instructors }
    }
    return { status: 404, body: {} }
  })
}

function renderPage() {
  const callApi = vi.fn((request) => request('admin-token'))
  render(
    <AuthContext.Provider value={{ callApi }}>
      <AssignStudentPage />
    </AuthContext.Provider>,
  )
}

async function choose(studentId, instructorId) {
  fireEvent.change(await screen.findByLabelText('Student'), { target: { value: studentId } })
  fireEvent.change(screen.getByLabelText('Instructor'), { target: { value: instructorId } })
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Assign' }))

describe('AssignStudentPage: loading', () => {
  it('shows a loading text and then the students and instructors', async () => {
    mockApi()
    renderPage()
    expect(screen.getByText('Loading students and instructors...')).toBeTruthy()
    expect(await screen.findByRole('option', { name: 'Stu Dent (stu@example.com)' })).toBeTruthy()
    expect(screen.getByRole('option', { name: 'Ina Structor (ina@example.com)' })).toBeTruthy()
  })

  it('asks to create a student first when there are no students', async () => {
    mockApi({ students: [] })
    renderPage()
    expect(await screen.findByText(/There are no students yet\./)).toBeTruthy()
  })

  it('asks to create an instructor first when there are no instructors', async () => {
    mockApi({ instructors: [] })
    renderPage()
    expect(await screen.findByText(/There are no instructors yet\./)).toBeTruthy()
  })

  it('shows an error when the lists cannot be loaded', async () => {
    mockFetchWith(() => ({ status: 500, body: {} }))
    renderPage()
    expect(await screen.findByText('Could not load users, please refresh the page')).toBeTruthy()
  })
})

describe('AssignStudentPage: assigning', () => {
  it('asks for a student and an instructor when nothing is selected', async () => {
    mockApi()
    renderPage()
    await screen.findByLabelText('Student')
    submit()
    expect(screen.getByText('Select a student', { selector: 'span' })).toBeTruthy()
    expect(screen.getByText('Select an instructor', { selector: 'span' })).toBeTruthy()
  })

  it('sends the pairing to POST /assignments and shows a success message', async () => {
    const fetchMock = mockApi()
    renderPage()
    await choose('s1', 'i1')
    submit()

    expect((await screen.findByRole('status')).textContent).toContain('Stu Dent is now assigned to Ina Structor')
    const post = fetchMock.mock.calls.find(([, init]) => init.method === 'POST')
    expect(JSON.parse(post[1].body)).toEqual({ studentId: 's1', instructorId: 'i1' })
  })

  it('explains a ROLE_MISMATCH answer', async () => {
    mockApi({ assignResult: { status: 400, body: { code: 'ROLE_MISMATCH' } } })
    renderPage()
    await choose('s1', 'i1')
    submit()
    expect(await screen.findByText('The selected users do not have the student and instructor roles')).toBeTruthy()
  })

  it('shows "User not found" for 404', async () => {
    mockApi({ assignResult: { status: 404, body: {} } })
    renderPage()
    await choose('s1', 'i1')
    submit()
    expect(await screen.findByText('User not found')).toBeTruthy()
  })

  it('shows a permission message for 403', async () => {
    mockApi({ assignResult: { status: 403, body: {} } })
    renderPage()
    await choose('s1', 'i1')
    submit()
    expect(await screen.findByText('You do not have permission to assign students')).toBeTruthy()
  })
})
