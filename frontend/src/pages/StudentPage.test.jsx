import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../auth/AuthContext';
import StudentPage from './StudentPage';

function getCurrentWeekDay(offsetFromMonday, hour, minute = 0) {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = (base.getDay() + 6) % 7;
  base.setDate(base.getDate() - diff + offsetFromMonday);
  base.setHours(hour, minute, 0, 0);
  return base;
}

function stubApi(handler) {
  const fetchMock = vi.fn(async (input, init = {}) => {
    const url = input instanceof URL ? input : new URL(String(input));
    const result = await handler(url, init);
    if (result instanceof Error) throw result;
    const status = result?.status ?? 200;
    const body = result?.body;
    return {
      ok: status >= 200 && status < 300,
      status,
      text: async () =>
        body === undefined || body === null ? '' : JSON.stringify(body),
    };
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const TUE_10 = getCurrentWeekDay(1, 10, 0);
const TUE_11 = getCurrentWeekDay(1, 11, 0);
const WED_14 = getCurrentWeekDay(2, 14, 0);
const WED_15 = getCurrentWeekDay(2, 15, 0);

const SAMPLE_SLOTS = [
  {
    id: 'slot-1',
    instructorId: 'inst-1',
    startTime: TUE_10.toISOString(),
    endTime: TUE_11.toISOString(),
    status: 'AVAILABLE',
  },
];

const SAMPLE_APPOINTMENTS = [
  {
    id: 'appt-1',
    availabilityId: 'slot-booked-1',
    studentId: 'stu-1',
    status: 'SCHEDULED',
    instructorId: 'inst-1',
    instructorName: 'Ina Structor',
    studentName: 'Ada Student',
    studentEmail: 'ada@example.com',
    startTime: WED_14.toISOString(),
    endTime: WED_15.toISOString(),
  },
];

function renderStudent({
  user = { userId: 'stu-1', name: 'Ada Student', role: 'STUDENT' },
  logout = vi.fn(),
} = {}) {
  const callApi = vi.fn((request) => request('stu-token'));
  const view = render(
    <AuthContext.Provider value={{ user, callApi, logout }}>
      <MemoryRouter initialEntries={['/student']}>
        <Routes>
          <Route path="/student" element={<StudentPage />} />
          <Route path="/login" element={<p>Login screen</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  const root = view.container.firstElementChild;
  const desktop = root.children[0];
  const mobile = root.children[1];
  return { ...view, desktop, mobile, callApi, logout };
}

function mockStudentApi({
  slots = SAMPLE_SLOTS,
  appointments = SAMPLE_APPOINTMENTS,
  onBook,
} = {}) {
  return stubApi((url, init) => {
    const method = (init.method || 'GET').toUpperCase();
    if (method === 'GET' && url.pathname === '/availability') {
      return typeof slots === 'function' ? slots(url) : { status: 200, body: slots };
    }
    if (method === 'GET' && url.pathname === '/appointments') {
      return typeof appointments === 'function'
        ? appointments(url)
        : { status: 200, body: appointments };
    }
    if (method === 'POST' && url.pathname === '/appointments' && onBook) {
      return onBook(JSON.parse(init.body));
    }
    return { status: 404, body: {} };
  });
}

describe('StudentPage: loading, US-06 My Appointments, and booked calendar indicator', () => {
  it('displays available slots, own-booked calendar indicator, and My Appointments list', async () => {
    mockStudentApi();
    const { desktop } = renderStudent();

    await waitFor(() => {
      expect(within(desktop).getByRole('button', { name: /Select slot .*10:00 to 11:00/ })).toBeTruthy();
    });

    // Own-booked slot indicator is shown on the calendar (non-button div)
    const bookedIndicator = within(desktop).getByTestId('student-booked-slot');
    expect(bookedIndicator.textContent).toContain('14:00–15:00');
    expect(bookedIndicator.textContent).toContain('Booked');

    // My Appointments card shows appointment with instructor name and status
    const myAppts = within(desktop).getByRole('region', { name: 'My Appointments' });
    expect(within(myAppts).getByText('Ina Structor')).toBeTruthy();
    expect(within(myAppts).getByText('SCHEDULED')).toBeTruthy();
    expect(within(myAppts).getByText(/14:00–15:00/)).toBeTruthy();
  });

  it('shows empty states when there are no open slots and no appointments', async () => {
    mockStudentApi({ slots: [], appointments: [] });
    const { desktop } = renderStudent();

    expect(
      await within(desktop).findByText(
        'Your instructor has no available slots yet. Please check back later.',
      ),
    ).toBeTruthy();
    const myAppts = within(desktop).getByRole('region', { name: 'My Appointments' });
    expect(within(myAppts).getByText('You have no booked appointments yet.')).toBeTruthy();
  });

  it('keeps calendar visible with booked indicator when open slots are empty but appointments exist', async () => {
    const satStart = getCurrentWeekDay(5, 8, 0);
    const satEnd = getCurrentWeekDay(5, 19, 0);
    mockStudentApi({
      slots: [],
      appointments: [
        {
          ...SAMPLE_APPOINTMENTS[0],
          startTime: satStart.toISOString(),
          endTime: satEnd.toISOString(),
          status: 'COMPLETED',
        },
        {
          ...SAMPLE_APPOINTMENTS[0],
          id: 'appt-cancelled',
          status: 'CANCELLED',
        },
      ],
    });
    const { desktop } = renderStudent();

    const bookedIndicator = await within(desktop).findByTestId('student-booked-slot');
    expect(bookedIndicator.textContent).toContain('08:00–19:00');
    const myAppts = within(desktop).getByRole('region', { name: 'My Appointments' });
    expect(within(myAppts).getByText('COMPLETED')).toBeTruthy();
    expect(within(myAppts).getByText('CANCELLED')).toBeTruthy();
  });

  it('shows the not-assigned status banner when GET /availability returns 403 INSTRUCTOR_NOT_ASSIGNED', async () => {
    mockStudentApi({
      slots: () => ({ status: 403, body: { code: 'INSTRUCTOR_NOT_ASSIGNED' } }),
      appointments: [],
    });
    const { desktop } = renderStudent();

    expect(
      (await within(desktop).findByRole('status')).textContent,
    ).toContain('You have not been assigned to an instructor yet.');
  });

  it('shows error messages when availability or appointments fail to load', async () => {
    mockStudentApi({
      slots: () => ({ status: 500, body: {} }),
      appointments: () => new TypeError('Failed to fetch'),
    });
    const { desktop } = renderStudent();

    expect(await within(desktop).findByText('Something went wrong, please try again')).toBeTruthy();
    expect(await within(desktop).findByText('Cannot reach the server, please try again')).toBeTruthy();
  });

  it('hides the assigned instructor name when existing appointments belong to a previous instructor', async () => {
    mockStudentApi({
      slots: [
        {
          ...SAMPLE_SLOTS[0],
          instructorId: 'inst-new',
        },
      ],
      appointments: [
        {
          ...SAMPLE_APPOINTMENTS[0],
          instructorId: 'inst-old',
          instructorName: 'Old Instructor',
        },
      ],
    });
    const { desktop } = renderStudent();

    await within(desktop).findByRole('button', {
      name: /Select slot .*10:00 to 11:00/,
    });

    const instructorCard = within(desktop)
      .getByText('Your assigned instructor')
      .closest('section');
    expect(within(instructorCard).queryByText('Old Instructor')).toBeNull();
  });

  it('shows the instructor name matching the current slots instructorId instead of an older appointment', async () => {
    mockStudentApi({
      slots: [
        {
          ...SAMPLE_SLOTS[0],
          instructorId: 'inst-new',
        },
      ],
      appointments: [
        {
          ...SAMPLE_APPOINTMENTS[0],
          id: 'appt-old',
          instructorId: 'inst-old',
          instructorName: 'Old Instructor',
        },
        {
          ...SAMPLE_APPOINTMENTS[0],
          id: 'appt-new',
          instructorId: 'inst-new',
          instructorName: 'New Instructor',
        },
      ],
    });
    const { desktop } = renderStudent();

    await within(desktop).findByRole('button', {
      name: /Select slot .*10:00 to 11:00/,
    });

    const instructorCard = within(desktop)
      .getByText('Your assigned instructor')
      .closest('section');
    expect(within(instructorCard).getByText('New Instructor')).toBeTruthy();
    expect(within(instructorCard).queryByText('Old Instructor')).toBeNull();
  });
});

describe('StudentPage: selecting and booking appointments', () => {
  it('selects a slot, books it, refreshes My Appointments, and shows booked indicator on calendar', async () => {
    let apptsState = [];
    const fetchMock = mockStudentApi({
      slots: SAMPLE_SLOTS,
      appointments: () => ({ status: 200, body: apptsState }),
      onBook: ({ availabilityId }) => {
        apptsState = [
          {
            id: 'appt-new',
            availabilityId,
            studentId: 'stu-1',
            status: 'SCHEDULED',
            instructorId: 'inst-1',
            instructorName: 'Ina Structor',
            studentName: 'Ada Student',
            studentEmail: 'ada@example.com',
            startTime: TUE_10.toISOString(),
            endTime: TUE_11.toISOString(),
          },
        ];
        return {
          status: 201,
          body: { id: 'appt-new', availabilityId, studentId: 'stu-1', status: 'SCHEDULED' },
        };
      },
    });

    const { desktop } = renderStudent();
    const slotBtn = await within(desktop).findByRole('button', {
      name: /Select slot .*10:00 to 11:00/,
    });

    // Toggle select -> deselect -> select
    fireEvent.click(slotBtn);
    expect(slotBtn.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(slotBtn);
    expect(slotBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(slotBtn);

    fireEvent.click(within(desktop).getByRole('button', { name: 'Book appointment' }));

    expect(
      (await within(desktop).findByRole('status')).textContent,
    ).toContain('Appointment booked for');

    // Slot button is gone, replaced by own-booked calendar indicator and My Appointments entry
    expect(within(desktop).queryByRole('button', { name: /Select slot/ })).toBeNull();
    expect(within(desktop).getByTestId('student-booked-slot')).toBeTruthy();
    const myAppts = within(desktop).getByRole('region', { name: 'My Appointments' });
    expect(within(myAppts).getByText('Ina Structor')).toBeTruthy();

    const postCall = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(postCall[1].body)).toEqual({ availabilityId: 'slot-1' });
  });

  it.each([
    [409, 'SLOT_UNAVAILABLE', 'This slot has just been taken by another student. The calendar has been refreshed.'],
    [400, 'PAST_START_TIME', 'This slot has already started. Please choose another time.'],
    [404, 'SLOT_NOT_FOUND', 'This slot no longer exists. The calendar has been refreshed.'],
    [500, 'INTERNAL_ERROR', 'Something went wrong, please try again'],
  ])('handles booking error %i (%s)', async (status, code, expectedMessage) => {
    mockStudentApi({
      slots: SAMPLE_SLOTS,
      appointments: [],
      onBook: () => ({ status, body: { code } }),
    });
    const { desktop } = renderStudent();

    const slotBtn = await within(desktop).findByRole('button', {
      name: /Select slot .*10:00 to 11:00/,
    });
    fireEvent.click(slotBtn);
    fireEvent.click(within(desktop).getByRole('button', { name: 'Book appointment' }));

    expect(await within(desktop).findByText(expectedMessage)).toBeTruthy();
  });

  it('supports direct booking from the mobile slots list', async () => {
    mockStudentApi({
      slots: SAMPLE_SLOTS,
      appointments: [],
      onBook: ({ availabilityId }) => ({
        status: 201,
        body: { id: 'appt-mob', availabilityId, studentId: 'stu-1', status: 'SCHEDULED' },
      }),
    });
    const { mobile } = renderStudent();

    const bookBtn = await within(mobile).findByRole('button', { name: 'Book' });
    fireEvent.click(bookBtn);

    expect(
      (await within(mobile).findByRole('status')).textContent,
    ).toContain('Appointment booked for');
  });
});

describe('StudentPage: navigation and logout', () => {
  it('navigates weeks/months and logs out', async () => {
    mockStudentApi();
    const { desktop, mobile, logout } = renderStudent();

    await within(desktop).findByTestId('student-booked-slot');

    fireEvent.click(within(desktop).getByRole('button', { name: 'Previous' }));
    fireEvent.click(within(desktop).getByRole('button', { name: 'Next' }));
    fireEvent.click(within(desktop).getByRole('button', { name: 'Today' }));

    fireEvent.click(within(mobile).getByRole('button', { name: 'Previous month' }));
    fireEvent.click(within(mobile).getByRole('button', { name: 'Next month' }));

    fireEvent.click(within(desktop).getByRole('button', { name: 'Logout' }));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Login screen')).toBeTruthy();
  });
});