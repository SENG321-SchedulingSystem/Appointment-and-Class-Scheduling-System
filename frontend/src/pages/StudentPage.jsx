import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import {
  ErrorBox,
  PrimaryButton,
  SuccessBox,
} from '../components/FormControls';
import { CalendarIcon, LogoutIcon, UserIcon } from '../components/Icons';

const HOUR_HEIGHT = 32;
const DEFAULT_START_HOUR = 9;
const DEFAULT_END_HOUR = 18;
const MOBILE_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function ChevronLeftIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.5 5L7.5 10L12.5 15" />
    </svg>
  );
}

function ChevronRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.5 5L12.5 10L7.5 15" />
    </svg>
  );
}

function CheckIcon({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 10.5L8.2 14.2L15.5 6.5" />
    </svg>
  );
}

function InfoIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="8" />
      <path d="M10 9V14" />
      <circle cx="10" cy="6.2" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function normalizeSlots(data) {
  let raw = [];
  if (Array.isArray(data)) {
    raw = data;
  } else if (Array.isArray(data?.items)) {
    raw = data.items;
  } else if (Array.isArray(data?.slots)) {
    raw = data.slots;
  } else if (Array.isArray(data?.availability)) {
    raw = data.availability;
  }

  return raw
    .filter(
      (slot) =>
        slot &&
        slot.id &&
        slot.startTime &&
        slot.endTime &&
        (!slot.status || slot.status === 'AVAILABLE'),
    )
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
}

function normalizeAppointments(data) {
  const raw = Array.isArray(data) ? data : [];
  return raw
    .filter((item) => item && item.id && item.startTime && item.endTime)
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
    );
}

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date, days) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fromDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function isDateInWeek(date, weekStart) {
  const start = new Date(
    weekStart.getFullYear(),
    weekStart.getMonth(),
    weekStart.getDate(),
  );
  const end = addDays(start, 7);
  return date >= start && date < end;
}

function getWeekdayShort(date) {
  return date.toLocaleDateString('en-GB', { weekday: 'short' });
}

function getMonthShort(date) {
  return date.toLocaleDateString('en-GB', { month: 'short' });
}

function getMonthLong(date) {
  return date.toLocaleDateString('en-GB', { month: 'long' });
}

function formatTime(date) {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatTimeRange(startDate, endDate) {
  return `${formatTime(startDate)}–${formatTime(endDate)}`;
}

function formatSlotDateShort(date) {
  return `${getWeekdayShort(date)} ${date.getDate()} ${getMonthShort(date)}`;
}

function formatReadableDate(date) {
  return `${getWeekdayShort(date)} ${date.getDate()} ${getMonthShort(date)} ${date.getFullYear()}`;
}

function formatSlotSummary(slot) {
  const start = new Date(slot.startTime);
  const end = new Date(slot.endTime);
  return `${formatSlotDateShort(start)}, ${formatTimeRange(start, end)}`;
}

function formatSlotAriaLabel(slot) {
  const start = new Date(slot.startTime);
  const end = new Date(slot.endTime);
  return `Select slot ${formatSlotDateShort(start)}, ${formatTime(start)} to ${formatTime(end)}`;
}

function formatDayColumnHeader(date) {
  return `${getWeekdayShort(date)} ${date.getDate()}`;
}

function formatWeekRange(days) {
  if (!days.length) return '';
  const first = days[0];
  const last = days[days.length - 1];

  if (
    first.getFullYear() === last.getFullYear() &&
    first.getMonth() === last.getMonth()
  ) {
    return `${first.getDate()}–${last.getDate()} ${getMonthShort(last)} ${last.getFullYear()}`;
  }

  if (first.getFullYear() === last.getFullYear()) {
    return `${first.getDate()} ${getMonthShort(first)}–${last.getDate()} ${getMonthShort(last)} ${last.getFullYear()}`;
  }

  return `${first.getDate()} ${getMonthShort(first)} ${first.getFullYear()}–${last.getDate()} ${getMonthShort(last)} ${last.getFullYear()}`;
}

function formatMonthTitle(monthDate) {
  return `${getMonthLong(monthDate)} ${monthDate.getFullYear()}`;
}

function getMonthCalendarCells(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const mondayBasedOffset = (firstDay.getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < mondayBasedOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  return cells;
}

function getMinutesFromMidnight(date) {
  return date.getHours() * 60 + date.getMinutes();
}

function getSlotPosition(startIso, endIso, startHour) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const startMins = getMinutesFromMidnight(start);
  let endMins = getMinutesFromMidnight(end);
  if (endMins <= startMins) {
    endMins = Math.min(24 * 60, startMins + 60);
  }
  const top = ((startMins - startHour * 60) / 60) * HOUR_HEIGHT + 3;
  const height = Math.max(
    ((endMins - startMins) / 60) * HOUR_HEIGHT - 6,
    24,
  );
  return { start, end, top, height };
}

function getGenericErrorMessage(err) {
  if ((err instanceof ApiError && err.status === 0) || err instanceof TypeError) {
    return 'Cannot reach the server, please try again';
  }
  return 'Something went wrong, please try again';
}

function getAppointmentsErrorMessage(err) {
  if ((err instanceof ApiError && err.status === 0) || err instanceof TypeError) {
    return 'Cannot reach the server, please try again';
  }
  return 'Could not load your appointments, please refresh the page';
}

function getAppointmentStatusClass(status) {
  if (status === 'SCHEDULED') {
    return 'bg-[#ECFDF5] text-[#047857]';
  }
  if (status === 'CANCELLED') {
    return 'bg-[#FEF2F2] text-[#B91C1C]';
  }
  return 'bg-[#EDF1F7] text-slate-600';
}

function getMobileDayButtonClass(isSelected, hasSlots, hasBookings) {
  if (isSelected) {
    return 'bg-[#0F2A4A] font-semibold text-white';
  }
  if (hasBookings) {
    return 'border-2 border-[#047857] font-medium text-[#065F46] hover:bg-[#ECFDF5]';
  }
  if (hasSlots) {
    return 'border-2 border-[#0F2A4A] font-medium text-[#0B1F38] hover:bg-[#EDF1F7]';
  }
  return 'text-[#0B1F38] hover:bg-[#EDF1F7]';
}

function MyAppointmentsCard({ appointments, error }) {
  return (
    <section
      aria-label="My Appointments"
      className="rounded-2xl border border-[#DCE4EF] bg-white px-6 py-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0B1F38]">
          My Appointments
        </h2>
        {!error && (
          <span className="rounded-full bg-[#EDF1F7] px-2.5 py-0.5 text-xs font-medium text-[#0F2A4A]">
            {appointments.length}
          </span>
        )}
      </div>

      {error && (
        <div className="mt-3">
          <ErrorBox>{error}</ErrorBox>
        </div>
      )}

      {!error && appointments.length === 0 && (
        <p className="mt-3 text-sm text-slate-500">
          You have no booked appointments yet.
        </p>
      )}

      {!error && appointments.length > 0 && (
        <ul className="mt-3 divide-y divide-[#EDF1F7]">
          {appointments.map((appt) => (
            <li
              key={appt.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0B1F38]">
                  {formatSlotSummary(appt)}
                </p>
                {appt.instructorName && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    Instructor:{' '}
                    <span className="font-medium text-slate-700">
                      {appt.instructorName}
                    </span>
                  </p>
                )}
              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${getAppointmentStatusClass(
                  appt.status,
                )}`}
              >
                {appt.status || 'SCHEDULED'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function StudentPage() {
  const navigate = useNavigate();
  const { user, logout, callApi } = useAuth();

  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notAssigned, setNotAssigned] = useState(false);

  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [bookingSlotId, setBookingSlotId] = useState(null);

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [appointmentsError, setAppointmentsError] = useState('');

  const [weekStart, setWeekStart] = useState(() => getMondayOfWeek(new Date()));
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    toDateKey(new Date()),
  );
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    let cancelled = false;

    void Promise.allSettled([
      callApi((token) => api.listAvailability(token)),
      callApi((token) => api.listAppointments(token)),
    ])
      .then(([availRes, apptsRes]) => {
        if (cancelled) return;

        let loadedSlots = [];
        let loadedAppointments = [];

        if (availRes.status === 'fulfilled') {
          loadedSlots = normalizeSlots(availRes.value);
          setSlots(loadedSlots);
          setNotAssigned(false);
          setErrorMessage('');
        } else {
          const err = availRes.reason;
          if (err instanceof ApiError && err.status === 401) {
            return;
          }
          if (
            err instanceof ApiError &&
            err.status === 403 &&
            err.code === 'INSTRUCTOR_NOT_ASSIGNED'
          ) {
            setNotAssigned(true);
            setSlots([]);
          } else {
            setErrorMessage(getGenericErrorMessage(err));
          }
        }

        if (apptsRes.status === 'fulfilled') {
          loadedAppointments = normalizeAppointments(apptsRes.value);
          setAppointments(loadedAppointments);
          setAppointmentsError('');
        } else {
          const err = apptsRes.reason;
          if (!(err instanceof ApiError && err.status === 401)) {
            setAppointmentsError(getAppointmentsErrorMessage(err));
          }
        }

        const focusItems =
          loadedSlots.length > 0 ? loadedSlots : loadedAppointments;
        if (focusItems.length > 0) {
          const firstDate = new Date(focusItems[0].startTime);
          const currentWeekStart = getMondayOfWeek(new Date());
          const hasItemInCurrentWeek = focusItems.some((item) =>
            isDateInWeek(new Date(item.startTime), currentWeekStart),
          );
          if (!hasItemInCurrentWeek) {
            setWeekStart(getMondayOfWeek(firstDate));
          }

          const todayKey = toDateKey(new Date());
          const hasItemToday = focusItems.some(
            (item) => toDateKey(new Date(item.startTime)) === todayKey,
          );
          if (!hasItemToday) {
            setSelectedDateKey(toDateKey(firstDate));
            setCalendarMonth(
              new Date(firstDate.getFullYear(), firstDate.getMonth(), 1),
            );
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [callApi]);

  const refreshSlots = useCallback(async () => {
    try {
      const data = await callApi((token) => api.listAvailability(token));
      const list = normalizeSlots(data);
      setSlots(list);
      setNotAssigned(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return;
      }
      if (
        err instanceof ApiError &&
        err.status === 403 &&
        err.code === 'INSTRUCTOR_NOT_ASSIGNED'
      ) {
        setNotAssigned(true);
        setSlots([]);
      }
    }
  }, [callApi]);

  const refreshAppointments = useCallback(async () => {
    try {
      const data = await callApi((token) => api.listAppointments(token));
      setAppointments(normalizeAppointments(data));
      setAppointmentsError('');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return;
      }
      setAppointmentsError(getAppointmentsErrorMessage(err));
    }
  }, [callApi]);

  const activeAppointments = useMemo(
    () => appointments.filter((appt) => appt.status !== 'CANCELLED'),
    [appointments],
  );

  const assignedInstructorName = useMemo(() => {
    const currentInstructorId = slots.find(
      (slot) => slot.instructorId,
    )?.instructorId;
    if (!currentInstructorId) return '';
    return (
      appointments.find(
        (appt) =>
          appt.instructorId === currentInstructorId && appt.instructorName,
      )?.instructorName || ''
    );
  }, [slots, appointments]);

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot.id === selectedSlotId) || null,
    [slots, selectedSlotId],
  );

  const slotsByDateKey = useMemo(() => {
    const map = new Map();
    for (const slot of slots) {
      const key = toDateKey(new Date(slot.startTime));
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key).push(slot);
    }
    return map;
  }, [slots]);

  const appointmentsByDateKey = useMemo(() => {
    const map = new Map();
    for (const appt of activeAppointments) {
      const key = toDateKey(new Date(appt.startTime));
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key).push(appt);
    }
    return map;
  }, [activeAppointments]);

  const weekCalendarItems = useMemo(() => {
    const inWeekSlots = slots.filter((slot) =>
      isDateInWeek(new Date(slot.startTime), weekStart),
    );
    const inWeekAppts = activeAppointments.filter((appt) =>
      isDateInWeek(new Date(appt.startTime), weekStart),
    );
    return [...inWeekSlots, ...inWeekAppts];
  }, [slots, activeAppointments, weekStart]);

  const showWeekend = useMemo(
    () =>
      weekCalendarItems.some((item) => {
        const day = new Date(item.startTime).getDay();
        return day === 0 || day === 6;
      }),
    [weekCalendarItems],
  );

  const weekDays = useMemo(() => {
    const count = showWeekend ? 7 : 5;
    return Array.from({ length: count }, (_, idx) => addDays(weekStart, idx));
  }, [weekStart, showWeekend]);

  const { startHour, endHour } = useMemo(() => {
    let minHour = DEFAULT_START_HOUR;
    let maxHour = DEFAULT_END_HOUR;

    for (const item of weekCalendarItems) {
      const start = new Date(item.startTime);
      const end = new Date(item.endTime);
      const startMins = getMinutesFromMidnight(start);
      let endMins = getMinutesFromMidnight(end);
      if (endMins <= startMins) {
        endMins = Math.min(24 * 60, startMins + 60);
      }
      minHour = Math.min(minHour, Math.floor(startMins / 60));
      maxHour = Math.max(maxHour, Math.ceil(endMins / 60));
    }

    return {
      startHour: Math.max(0, minHour),
      endHour: Math.min(24, Math.max(minHour + 1, maxHour)),
    };
  }, [weekCalendarItems]);

  const hourMarks = useMemo(
    () =>
      Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i),
    [startHour, endHour],
  );

  const monthCells = useMemo(
    () => getMonthCalendarCells(calendarMonth),
    [calendarMonth],
  );

  const mobileSelectedDate = useMemo(
    () => fromDateKey(selectedDateKey),
    [selectedDateKey],
  );

  const mobileSelectedDaySlots = useMemo(
    () => slotsByDateKey.get(selectedDateKey) || [],
    [slotsByDateKey, selectedDateKey],
  );

  const isBooking = bookingSlotId !== null;
  const gridHeight = (endHour - startHour) * HOUR_HEIGHT;
  const hasCalendarContent =
    slots.length > 0 || activeAppointments.length > 0;

  function handleLogout() {
    logout();
    void navigate('/login', { replace: true });
  }

  function handlePrevWeek() {
    setWeekStart((prev) => addDays(prev, -7));
  }

  function handleTodayWeek() {
    setWeekStart(getMondayOfWeek(new Date()));
  }

  function handleNextWeek() {
    setWeekStart((prev) => addDays(prev, 7));
  }

  function handlePrevMonth() {
    setCalendarMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  }

  function handleNextMonth() {
    setCalendarMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  }

  function handleSelectSlot(slotId) {
    setSelectedSlotId((prev) => (prev === slotId ? null : slotId));
  }

  async function handleBookSlot(slot) {
    if (!slot || isBooking) return;

    setSuccessMessage('');
    setErrorMessage('');
    setBookingSlotId(slot.id);

    try {
      await callApi((token) => api.bookAppointment(token, slot.id));
      setSuccessMessage(`Appointment booked for ${formatSlotSummary(slot)}`);
      setSlots((prev) => prev.filter((item) => item.id !== slot.id));
      setSelectedSlotId(null);
      await refreshAppointments();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return;
      }

      if (
        err instanceof ApiError &&
        err.status === 409 &&
        err.code === 'SLOT_UNAVAILABLE'
      ) {
        setErrorMessage(
          'This slot has just been taken by another student. The calendar has been refreshed.',
        );
        setSelectedSlotId(null);
        await refreshSlots();
      } else if (
        err instanceof ApiError &&
        err.status === 400 &&
        err.code === 'PAST_START_TIME'
      ) {
        setErrorMessage(
          'This slot has already started. Please choose another time.',
        );
        setSelectedSlotId(null);
        await refreshSlots();
      } else if (err instanceof ApiError && err.status === 404) {
        setErrorMessage(
          'This slot no longer exists. The calendar has been refreshed.',
        );
        setSelectedSlotId(null);
        await refreshSlots();
      } else {
        setErrorMessage(getGenericErrorMessage(err));
      }
    } finally {
      setBookingSlotId(null);
    }
  }

  const notAssignedBox = (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-[#DCE4EF] bg-[#EDF1F7] p-5 text-sm text-[#0B1F38]"
    >
      <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2A4A]" />
      <p>
        You have not been assigned to an instructor yet. Please contact the
        administrator.
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#0B1F38]">
      {/* Desktop Layout */}
      <div className="hidden min-h-screen lg:flex">
        <aside className="flex w-64 shrink-0 flex-col border-r border-[#DCE4EF] bg-white px-4 py-5">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2A4A] text-white">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold leading-tight text-[#0B1F38]">
              Appointment Scheduling System
            </span>
          </div>

          <div className="mt-5 border-b border-[#DCE4EF] pb-3.5 text-xs text-slate-500">
            Student workspace
          </div>

          <nav className="mt-3.5 space-y-1" aria-label="Student navigation">
            <div className="flex items-center gap-3 rounded-xl bg-[#EDF1F7] px-4 py-2.5 text-sm font-medium text-[#0B1F38]">
              <CalendarIcon className="h-5 w-5 shrink-0 text-[#0F2A4A]" />
              <span>Book appointment</span>
            </div>
          </nav>

          <div className="mt-auto border-t border-[#DCE4EF] pt-4">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-[#EDF1F7] hover:text-[#0B1F38]"
            >
              <LogoutIcon className="h-5 w-5 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[#DCE4EF] bg-white px-8 py-3">
            <span className="text-sm font-semibold text-[#0B1F38]">
              Book appointment
            </span>

            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDF1F7] text-[#0F2A4A]">
                <UserIcon className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-[#0B1F38]">
                {user?.name || 'Student'}
              </span>
            </div>
          </header>

          <main className="flex-1 px-8 py-4">
            <div className="mx-auto max-w-5xl">
              <h1 className="text-2xl font-semibold text-[#0B1F38]">
                Book appointment
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Choose an available time for your private lesson.
              </p>

              <div className="mt-4 space-y-3.5">
                {/* 1. Assigned Instructor Card */}
                <section className="rounded-2xl border border-[#DCE4EF] bg-white px-6 py-3">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDF1F7] text-[#0F2A4A]">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B1F38]">
                        Your assigned instructor
                      </p>
                      {assignedInstructorName && (
                        <p className="text-xs text-slate-500">
                          {assignedInstructorName}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* 2. Messages Area */}
                {(successMessage || errorMessage) && (
                  <div className="space-y-2">
                    {successMessage && (
                      <SuccessBox>{successMessage}</SuccessBox>
                    )}
                    {errorMessage && <ErrorBox>{errorMessage}</ErrorBox>}
                  </div>
                )}

                {/* 3, 4 & 5. Calendar + Selected Appointment + My Appointments */}
                {isLoading && (
                  <section className="rounded-2xl border border-[#DCE4EF] bg-white px-6 py-5">
                    <p className="text-sm text-slate-500">
                      Loading available slots...
                    </p>
                  </section>
                )}

                {!isLoading && notAssigned && notAssignedBox}

                {!isLoading && !notAssigned && (
                  <>
                    <section className="rounded-2xl border border-[#DCE4EF] bg-white px-6 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="text-base font-semibold text-[#0B1F38]">
                            {formatWeekRange(weekDays)}
                          </h2>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handlePrevWeek}
                              className="rounded-lg border border-[#DCE4EF] bg-white px-2.5 py-1 text-xs font-medium text-[#0B1F38] transition-colors hover:bg-[#EDF1F7]"
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              onClick={handleTodayWeek}
                              className="rounded-lg border border-[#DCE4EF] bg-white px-2.5 py-1 text-xs font-medium text-[#0B1F38] transition-colors hover:bg-[#EDF1F7]"
                            >
                              Today
                            </button>
                            <button
                              type="button"
                              onClick={handleNextWeek}
                              className="rounded-lg border border-[#DCE4EF] bg-white px-2.5 py-1 text-xs font-medium text-[#0B1F38] transition-colors hover:bg-[#EDF1F7]"
                            >
                              Next
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#0F2A4A]" />
                            Available
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#0B1F38] ring-2 ring-[#94A3B8] ring-offset-1" />
                            Selected
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-[#047857]" />
                            My booking
                          </span>
                        </div>
                      </div>

                      {!hasCalendarContent ? (
                        <div className="mt-4 rounded-xl border border-dashed border-[#DCE4EF] bg-[#F8FAFC] px-6 py-8 text-center text-sm text-slate-500">
                          Your instructor has no available slots yet. Please
                          check back later.
                        </div>
                      ) : (
                        <div className="mt-3 overflow-x-auto">
                          <div className="min-w-[640px]">
                            {/* Day column headers */}
                            <div className="flex">
                              <div className="w-14 shrink-0" />
                              <div
                                className={`grid flex-1 ${
                                  weekDays.length === 7
                                    ? 'grid-cols-7'
                                    : 'grid-cols-5'
                                }`}
                              >
                                {weekDays.map((day) => (
                                  <div
                                    key={toDateKey(day)}
                                    className="pb-1.5 text-center text-xs font-medium text-[#0B1F38]"
                                  >
                                    {formatDayColumnHeader(day)}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Time grid */}
                            <div className="flex py-1">
                              {/* Left hour labels */}
                              <div
                                className="relative w-14 shrink-0"
                                style={{ height: `${gridHeight}px` }}
                              >
                                {hourMarks.map((hour) => (
                                  <span
                                    key={hour}
                                    className="absolute right-2.5 -translate-y-1/2 text-[11px] text-slate-400"
                                    style={{
                                      top: `${(hour - startHour) * HOUR_HEIGHT}px`,
                                    }}
                                  >
                                    {`${String(hour).padStart(2, '0')}:00`}
                                  </span>
                                ))}
                              </div>

                              {/* Day columns */}
                              <div
                                className={`relative grid flex-1 border-b border-t border-[#EDF1F7] ${
                                  weekDays.length === 7
                                    ? 'grid-cols-7'
                                    : 'grid-cols-5'
                                }`}
                                style={{ height: `${gridHeight}px` }}
                              >
                                {weekDays.map((day, colIdx) => {
                                  const dayKey = toDateKey(day);
                                  const daySlots =
                                    slotsByDateKey.get(dayKey) || [];
                                  const dayBookings =
                                    appointmentsByDateKey.get(dayKey) || [];

                                  return (
                                    <div
                                      key={dayKey}
                                      className={`relative h-full ${
                                        colIdx > 0
                                          ? 'border-l border-[#EDF1F7]'
                                          : ''
                                      }`}
                                    >
                                      {/* Horizontal hour dividers */}
                                      {hourMarks.slice(1, -1).map((hour) => (
                                        <div
                                          key={hour}
                                          className="pointer-events-none absolute inset-x-0 border-t border-[#EDF1F7]"
                                          style={{
                                            top: `${(hour - startHour) * HOUR_HEIGHT}px`,
                                          }}
                                        />
                                      ))}

                                      {/* Positioned available slot buttons */}
                                      {daySlots.map((slot) => {
                                        const { start, end, top, height } =
                                          getSlotPosition(
                                            slot.startTime,
                                            slot.endTime,
                                            startHour,
                                          );
                                        const isSelected =
                                          selectedSlotId === slot.id;

                                        return (
                                          <button
                                            key={slot.id}
                                            type="button"
                                            onClick={() =>
                                              handleSelectSlot(slot.id)
                                            }
                                            aria-pressed={isSelected}
                                            aria-label={formatSlotAriaLabel(
                                              slot,
                                            )}
                                            style={{
                                              top: `${top}px`,
                                              height: `${height}px`,
                                            }}
                                            className={`absolute inset-x-1.5 flex items-center justify-between gap-1 rounded-full px-2.5 text-[11px] font-medium leading-none text-white transition-all focus:outline-none focus:ring-2 focus:ring-[#0F2A4A] focus:ring-offset-1 ${
                                              isSelected
                                                ? 'bg-[#0B1F38] ring-2 ring-[#94A3B8] ring-offset-1'
                                                : 'bg-[#0F2A4A] hover:bg-[#163A63]'
                                            }`}
                                          >
                                            <span className="truncate">
                                              {formatTimeRange(start, end)}
                                            </span>
                                            {isSelected ? (
                                              <CheckIcon className="h-3 w-3 shrink-0" />
                                            ) : (
                                              <ChevronRightIcon className="h-3 w-3 shrink-0" />
                                            )}
                                          </button>
                                        );
                                      })}

                                      {/* Own-booked slot indicators (US-06) */}
                                      {dayBookings.map((appt) => {
                                        const { start, end, top, height } =
                                          getSlotPosition(
                                            appt.startTime,
                                            appt.endTime,
                                            startHour,
                                          );

                                        return (
                                          <div
                                            key={appt.id}
                                            data-testid="student-booked-slot"
                                            title={
                                              appt.instructorName
                                                ? `Booked with ${appt.instructorName}`
                                                : 'Booked appointment'
                                            }
                                            style={{
                                              top: `${top}px`,
                                              height: `${height}px`,
                                            }}
                                            className="absolute inset-x-1.5 flex items-center justify-between gap-1 rounded-full border border-[#6EE7B7] bg-[#ECFDF5] px-2.5 text-[11px] font-medium leading-none text-[#065F46]"
                                          >
                                            <span className="truncate">
                                              {formatTimeRange(start, end)} ·
                                              Booked
                                            </span>
                                            <CheckIcon className="h-3 w-3 shrink-0 text-[#047857]" />
                                          </div>
                                        );
                                      })}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </section>

                    {/* 4. Selected Appointment Card */}
                    <section className="rounded-2xl border border-[#DCE4EF] bg-white px-6 py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium text-slate-500">
                            Selected appointment
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#0B1F38]">
                            {selectedSlot
                              ? formatSlotSummary(selectedSlot)
                              : 'No slot selected'}
                          </p>
                        </div>

                        <PrimaryButton
                          type="button"
                          onClick={() => handleBookSlot(selectedSlot)}
                          disabled={!selectedSlot || isBooking}
                        >
                          {isBooking ? 'Booking...' : 'Book appointment'}
                        </PrimaryButton>
                      </div>
                    </section>
                  </>
                )}

                {!isLoading && (
                  <MyAppointmentsCard
                    appointments={appointments}
                    error={appointmentsError}
                  />
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="min-h-screen w-full overflow-x-hidden px-4 py-4 lg:hidden">
        <div className="mx-auto max-w-md space-y-3.5">
          {/* 1. Mobile Header Card */}
          <header className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE4EF] bg-white px-5 py-3.5">
            <span className="text-sm font-semibold leading-snug text-[#0B1F38]">
              Appointment
              <br />
              Scheduling System
            </span>
            <span className="shrink-0 text-xs font-semibold tracking-wider text-[#0F2A4A]">
              STUDENT
            </span>
          </header>

          <main className="space-y-3.5">
            <h1 className="text-xl font-semibold text-[#0B1F38]">
              Book appointment
            </h1>

            {/* 2. Assigned Instructor Card */}
            <section className="flex items-center gap-3 rounded-2xl border border-[#DCE4EF] bg-white px-5 py-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDF1F7] text-[#0F2A4A]">
                <UserIcon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0B1F38]">
                  Your assigned instructor
                </p>
                {assignedInstructorName && (
                  <p className="text-xs text-slate-500">
                    {assignedInstructorName}
                  </p>
                )}
              </div>
            </section>

            {/* Mobile Messages */}
            {successMessage && <SuccessBox>{successMessage}</SuccessBox>}
            {errorMessage && <ErrorBox>{errorMessage}</ErrorBox>}

            {isLoading && (
              <section className="rounded-2xl border border-[#DCE4EF] bg-white p-5">
                <p className="text-sm text-slate-500">
                  Loading available slots...
                </p>
              </section>
            )}

            {!isLoading && notAssigned && notAssignedBox}

            {!isLoading && !notAssigned && (
              <>
                {/* 3. Selected Date Box */}
                <section className="space-y-1.5">
                  <p className="text-sm font-medium text-[#0B1F38]">
                    Selected date
                  </p>
                  <div className="rounded-2xl border border-[#DCE4EF] bg-white px-4 py-2.5 text-sm font-medium text-[#0B1F38]">
                    {formatReadableDate(mobileSelectedDate)}
                  </div>
                </section>

                {/* 4. Month Calendar */}
                <section className="rounded-2xl border border-[#DCE4EF] bg-white p-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      aria-label="Previous month"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF1F7] text-[#0B1F38] transition-colors hover:bg-[#DCE4EF]"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </button>

                    <h2 className="text-sm font-semibold text-[#0B1F38]">
                      {formatMonthTitle(calendarMonth)}
                    </h2>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Next month"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF1F7] text-[#0B1F38] transition-colors hover:bg-[#DCE4EF]"
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">
                    {MOBILE_WEEKDAYS.map((dayName) => (
                      <div key={dayName} className="py-1">
                        {dayName}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1">
                    {monthCells.map((cellDate, idx) => {
                      if (!cellDate) {
                        return <div key={`empty-${idx}`} className="h-8" />;
                      }

                      const key = toDateKey(cellDate);
                      const isSelected = key === selectedDateKey;
                      const hasSlots = slotsByDateKey.has(key);
                      const hasBookings = appointmentsByDateKey.has(key);

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedDateKey(key)}
                          aria-label={formatReadableDate(cellDate)}
                          aria-pressed={isSelected}
                          className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm transition-colors ${getMobileDayButtonClass(
                            isSelected,
                            hasSlots,
                            hasBookings,
                          )}`}
                        >
                          {cellDate.getDate()}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 5. Available Slots List */}
                <section className="space-y-2.5">
                  <h2 className="text-sm font-semibold text-[#0B1F38]">
                    Available slots
                  </h2>

                  {slots.length === 0 && (
                    <div className="rounded-2xl border border-[#DCE4EF] bg-white p-4 text-sm text-slate-500">
                      Your instructor has no available slots yet. Please check
                      back later.
                    </div>
                  )}

                  {slots.length > 0 && mobileSelectedDaySlots.length === 0 && (
                    <div className="rounded-2xl border border-[#DCE4EF] bg-white p-4 text-sm text-slate-500">
                      No available slots for this date.
                    </div>
                  )}

                  {slots.length > 0 && mobileSelectedDaySlots.length > 0 && (
                    <div className="space-y-2.5">
                      {mobileSelectedDaySlots.map((slot) => {
                        const start = new Date(slot.startTime);
                        const end = new Date(slot.endTime);
                        const isThisSlotBooking = bookingSlotId === slot.id;

                        return (
                          <div
                            key={slot.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE4EF] bg-white px-5 py-3.5"
                          >
                            <span className="text-sm font-semibold text-[#0B1F38]">
                              {formatTimeRange(start, end)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleBookSlot(slot)}
                              disabled={isBooking}
                              className="shrink-0 rounded-xl bg-[#0F2A4A] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#163A63] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isThisSlotBooking ? 'Booking...' : 'Book'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )}

            {!isLoading && (
              <MyAppointmentsCard
                appointments={appointments}
                error={appointmentsError}
              />
            )}

            {/* 6. Mobile Logout Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-xl bg-[#E2E8F0] py-3 text-sm font-semibold text-[#0B1F38] transition-colors hover:bg-[#CBD5E1]"
              >
                Logout
              </button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}