import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { ErrorBox, Field, PrimaryButton, SuccessBox } from '../components/FormControls'
import { CalendarIcon, LogoutIcon, UserIcon } from '../components/Icons'

const LOCALE = 'en-GB'
const HOUR_HEIGHT = 44
const DEFAULT_START_HOUR = 9
const DEFAULT_END_HOUR = 18
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const ICON_BASE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  'aria-hidden': true,
}

function TrashIcon({ className = 'h-3 w-3' }) {
  return (
    <svg {...ICON_BASE} className={className}>
      <path
        d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronLeftIcon({ className = 'h-4 w-4' }) {
  return (
    <svg {...ICON_BASE} className={className}>
      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronRightIcon({ className = 'h-4 w-4' }) {
  return (
    <svg {...ICON_BASE} className={className}>
      <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function toLocalDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseLocalDateKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addDays(date, amount) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + amount)
  return next
}

function getMondayOfWeek(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diff = (copy.getDay() + 6) % 7
  copy.setDate(copy.getDate() - diff)
  return copy
}

function formatDisplayDate(key) {
  if (!key) return 'Select a date'
  const parsed = parseLocalDateKey(key)
  if (Number.isNaN(parsed.getTime())) return key
  return parsed.toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}

function formatDayHeader(date) {
  const weekday = date.toLocaleDateString(LOCALE, { weekday: 'short' })
  return `${weekday} ${date.getDate()}`
}

function formatWeekRange(firstDay, lastDay) {
  const sameYear = firstDay.getFullYear() === lastDay.getFullYear()
  const sameMonth = sameYear && firstDay.getMonth() === lastDay.getMonth()

  if (sameMonth) {
    const monthYear = lastDay.toLocaleDateString(LOCALE, { month: 'short', year: 'numeric' })
    return `${firstDay.getDate()}–${lastDay.getDate()} ${monthYear}`
  }
  if (sameYear) {
    const startPart = firstDay.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
    const endPart = lastDay.toLocaleDateString(LOCALE, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    return `${startPart} – ${endPart}`
  }
  const startFull = firstDay.toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const endFull = lastDay.toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return `${startFull} – ${endFull}`
}

function formatMonthYear(date) {
  return date.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
}

function buildMonthGrid(monthDate) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push(null)
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day))
  }
  return cells
}

function sortByStartTime(list) {
  return [...list].sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
}

function getListErrorMessage(err) {
  if (err instanceof ApiError && err.status === 0) {
    return 'Cannot reach the server, please try again'
  }
  if (err instanceof ApiError && err.status === 403) {
    return 'You do not have permission to view these availability slots'
  }
  return 'Could not load availability slots, please refresh the page'
}

function getAssignmentsErrorMessage(err) {
  if (err instanceof ApiError && err.status === 0) {
    return 'Cannot reach the server, please try again'
  }
  if (err instanceof ApiError && err.status === 403) {
    return 'You do not have permission to view assigned students'
  }
  return 'Could not load assigned students, please refresh the page'
}

function getStudentTooltip(bookedAppointment) {
  if (!bookedAppointment?.studentName) return undefined
  if (bookedAppointment.studentEmail) {
    return `${bookedAppointment.studentName} (${bookedAppointment.studentEmail})`
  }
  return bookedAppointment.studentName
}

function openNativePicker(input) {
  try {
    if (typeof input?.showPicker === 'function') {
      input.showPicker()
    }
  } catch {
    return
  }
}

function DateField({ id, label, value, onChange, error }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <div
        className={`relative mt-2 flex w-full items-center justify-between rounded-lg border bg-white px-4 py-3 text-sm focus-within:ring-2 focus-within:ring-[#0F2A4A]/20 ${
          error ? 'border-[#FCA5A5]' : 'border-[#DCE4EF]'
        }`}
      >
        <span className={value ? 'text-slate-700' : 'text-slate-400'}>
          {formatDisplayDate(value)}
        </span>
        <CalendarIcon className="h-4 w-4 shrink-0 text-slate-500" />
        <input
          id={id}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => openNativePicker(e.currentTarget)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
      {error && (
        <div id={`${id}-error`} className="mt-2">
          <ErrorBox>{error}</ErrorBox>
        </div>
      )}
    </div>
  )
}

function MyStudentsCard({ assignments, loading, error }) {
  return (
    <section
      aria-label="My Students"
      className="rounded-2xl border border-[#DCE4EF] bg-white p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0B1F38]">My Students</h2>
        {!loading && !error && (
          <span className="rounded-full bg-[#EDF1F7] px-2.5 py-0.5 text-xs font-medium text-[#0F2A4A]">
            {assignments.length}
          </span>
        )}
      </div>

      {loading && (
        <p className="mt-3 text-sm text-slate-500">Loading assigned students...</p>
      )}

      {!loading && error && (
        <div className="mt-3">
          <ErrorBox>{error}</ErrorBox>
        </div>
      )}

      {!loading && !error && assignments.length === 0 && (
        <p className="mt-3 text-sm text-slate-500">No students assigned yet.</p>
      )}

      {!loading && !error && assignments.length > 0 && (
        <ul className="mt-3 divide-y divide-[#EDF1F7]">
          {assignments.map((assignment) => (
            <li
              key={assignment.studentId}
              className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDF1F7] text-[#0F2A4A]">
                <UserIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#0B1F38]">
                  {assignment.studentName}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {assignment.studentEmail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// Screen 3 (Figma 3a / 3b / 3m) - Instructor availability management (FR-05 add, FR-06 delete, FR-07 view)
// plus US-06 booked student metadata and US-07 My Students listing.
export default function InstructorPage() {
  const { user, callApi, logout } = useAuth()
  const navigate = useNavigate()
  const instructorId = user?.userId

  const todayKey = toLocalDateKey(new Date())

  const [slots, setSlots] = useState([])
  const [appointments, setAppointments] = useState([])
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(Boolean(instructorId))
  const [listError, setListError] = useState('')
  const [assignmentsError, setAssignmentsError] = useState('')
  const [bannerSuccess, setBannerSuccess] = useState('')
  const [bannerError, setBannerError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const [weekStart, setWeekStart] = useState(() => getMondayOfWeek(new Date()))
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [mobileAddOpen, setMobileAddOpen] = useState(false)

  const [date, setDate] = useState(todayKey)
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!instructorId) return
    let cancelled = false

    void Promise.allSettled([
      callApi((token) => api.listAvailability(token, { instructorId })),
      callApi((token) => api.listAppointments(token)),
      callApi((token) => api.listAssignments(token)),
    ])
      .then(([slotsRes, apptsRes, assignmentsRes]) => {
        if (cancelled) return

        if (slotsRes.status === 'fulfilled') {
          setSlots(sortByStartTime(Array.isArray(slotsRes.value) ? slotsRes.value : []))
          setListError('')
        } else if (!(slotsRes.reason instanceof ApiError && slotsRes.reason.status === 401)) {
          setListError(getListErrorMessage(slotsRes.reason))
        }

        if (apptsRes.status === 'fulfilled') {
          setAppointments(Array.isArray(apptsRes.value) ? apptsRes.value : [])
        }

        if (assignmentsRes.status === 'fulfilled') {
          setAssignments(Array.isArray(assignmentsRes.value) ? assignmentsRes.value : [])
          setAssignmentsError('')
        } else if (
          !(assignmentsRes.reason instanceof ApiError && assignmentsRes.reason.status === 401)
        ) {
          setAssignmentsError(getAssignmentsErrorMessage(assignmentsRes.reason))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [callApi, instructorId])

  async function refreshSlots() {
    if (!instructorId) return
    setLoading(true)
    setListError('')
    try {
      const [slotsRes, apptsRes] = await Promise.allSettled([
        callApi((token) => api.listAvailability(token, { instructorId })),
        callApi((token) => api.listAppointments(token)),
      ])

      if (slotsRes.status === 'fulfilled') {
        setSlots(sortByStartTime(Array.isArray(slotsRes.value) ? slotsRes.value : []))
      } else if (!(slotsRes.reason instanceof ApiError && slotsRes.reason.status === 401)) {
        setListError(getListErrorMessage(slotsRes.reason))
      }

      if (apptsRes.status === 'fulfilled') {
        setAppointments(Array.isArray(apptsRes.value) ? apptsRes.value : [])
      }
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    logout()
    void navigate('/login', { replace: true })
  }

  function handleSelectMobileDate(nextKey) {
    if (!nextKey) return
    setSelectedDate(nextKey)
    setDate(nextKey)
    const parsed = parseLocalDateKey(nextKey)
    if (!Number.isNaN(parsed.getTime())) {
      setCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1))
      setWeekStart(getMondayOfWeek(parsed))
    }
  }

  async function handleAddSlot(e) {
    e.preventDefault()
    setFormError('')
    setBannerError('')
    setBannerSuccess('')

    const errors = {}
    if (!date) errors.date = 'Select a date'
    if (!startTime) errors.startTime = 'Select a start time'
    if (!endTime) errors.endTime = 'Select an end time'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    const startDate = new Date(`${date}T${startTime}`)
    const endDate = new Date(`${date}T${endTime}`)

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      setFieldErrors({})
      setFormError('Enter a valid start and end time')
      return
    }
    if (startDate <= new Date()) {
      setFieldErrors({})
      setFormError('Start time cannot be in the past')
      return
    }
    if (endDate <= startDate) {
      setFieldErrors({})
      setFormError('End time must be after start time')
      return
    }

    setFieldErrors({})
    setSaving(true)
    try {
      const created = await callApi((token) =>
        api.addAvailability(token, startDate.toISOString(), endDate.toISOString()),
      )
      setSlots((prev) => sortByStartTime([...prev, created]))
      setBannerSuccess('Slot added')
      setFormError('')
      setMobileAddOpen(false)

      const createdDate = new Date(created.startTime)
      if (!Number.isNaN(createdDate.getTime())) {
        const createdKey = toLocalDateKey(createdDate)
        setSelectedDate(createdKey)
        setWeekStart(getMondayOfWeek(createdDate))
        setCalendarMonth(new Date(createdDate.getFullYear(), createdDate.getMonth(), 1))
      }
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setFormError('Something went wrong, please try again')
      } else if (err.status === 400 || err.status === 409) {
        setFormError(err.detail || 'Invalid time range or overlaps with an existing slot')
      } else if (err.status === 403) {
        setFormError('You do not have permission to add availability slots')
      } else if (err.status === 0) {
        setFormError('Cannot reach the server, please try again')
      } else if (err.status !== 401) {
        setFormError('Something went wrong, please try again')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteSlot(slot) {
    if (slot.status === 'BOOKED') {
      setBannerSuccess('')
      setBannerError('This slot has already been booked and cannot be deleted')
      return
    }

    setBannerError('')
    setBannerSuccess('')
    setDeletingId(slot.id)

    try {
      await callApi((token) => api.deleteAvailability(token, slot.id))
      setSlots((prev) => prev.filter((item) => item.id !== slot.id))
      setBannerSuccess('Slot deleted')
    } catch (err) {
      if (!(err instanceof ApiError)) {
        setBannerError('Could not delete slot, please try again')
      } else if (err.status === 409) {
        setBannerError('This slot has already been booked and cannot be deleted')
        void refreshSlots()
      } else if (err.status === 404) {
        setBannerError('This slot no longer exists')
        setSlots((prev) => prev.filter((item) => item.id !== slot.id))
      } else if (err.status === 403) {
        setBannerError('You do not have permission to delete this slot')
      } else if (err.status === 0) {
        setBannerError('Cannot reach the server, please try again')
      } else if (err.status !== 401) {
        setBannerError('Could not delete slot, please try again')
      }
    } finally {
      setDeletingId(null)
    }
  }

  const appointmentsBySlotId = useMemo(() => {
    const map = new Map()
    for (const appt of appointments) {
      if (appt?.availabilityId && appt.status !== 'CANCELLED') {
        map.set(appt.availabilityId, appt)
      }
    }
    return map
  }, [appointments])

  const slotsByDate = useMemo(() => {
    const map = new Map()
    for (const slot of slots) {
      const start = new Date(slot.startTime)
      if (Number.isNaN(start.getTime())) continue
      const key = toLocalDateKey(start)
      const list = map.get(key) || []
      list.push(slot)
      map.set(key, list)
    }
    return map
  }, [slots])

  const hasWeekendSlotsInWeek = useMemo(() => {
    const satKey = toLocalDateKey(addDays(weekStart, 5))
    const sunKey = toLocalDateKey(addDays(weekStart, 6))
    return (slotsByDate.get(satKey)?.length || 0) > 0 || (slotsByDate.get(sunKey)?.length || 0) > 0
  }, [slotsByDate, weekStart])

  // Show Mon–Fri like Figma 3a/3b, expanding to Mon–Sun automatically when the week has weekend slots.
  const visibleDays = useMemo(() => {
    const count = hasWeekendSlotsInWeek ? 7 : 5
    return Array.from({ length: count }, (_, idx) => addDays(weekStart, idx))
  }, [weekStart, hasWeekendSlotsInWeek])

  const { startHour, endHour } = useMemo(() => {
    let minHour = DEFAULT_START_HOUR
    let maxHour = DEFAULT_END_HOUR

    for (const day of visibleDays) {
      const daySlots = slotsByDate.get(toLocalDateKey(day)) || []
      for (const slot of daySlots) {
        const s = new Date(slot.startTime)
        const e = new Date(slot.endTime)
        if (!Number.isNaN(s.getTime())) {
          minHour = Math.min(minHour, s.getHours())
        }
        if (!Number.isNaN(e.getTime())) {
          const endCeil = e.getMinutes() > 0 ? e.getHours() + 1 : e.getHours()
          maxHour = Math.max(maxHour, endCeil)
        }
      }
    }

    return {
      startHour: Math.max(0, minHour),
      endHour: Math.min(24, Math.max(maxHour, minHour + 1)),
    }
  }, [visibleDays, slotsByDate])

  const hours = useMemo(
    () => Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i),
    [startHour, endHour],
  )
  const gridHeight = (endHour - startHour) * HOUR_HEIGHT

  const selectedDaySlots = slotsByDate.get(selectedDate) || []
  const monthCells = useMemo(() => buildMonthGrid(calendarMonth), [calendarMonth])

  function renderAddForm(idPrefix) {
    return (
      <form onSubmit={handleAddSlot} noValidate className="mt-4 space-y-4">
        <DateField
          id={`${idPrefix}-slot-date`}
          label="Date"
          value={date}
          onChange={setDate}
          error={fieldErrors.date}
        />
        <Field
          id={`${idPrefix}-slot-start`}
          label="Start time"
          type="time"
          value={startTime}
          onChange={setStartTime}
          error={fieldErrors.startTime}
        />
        <Field
          id={`${idPrefix}-slot-end`}
          label="End time"
          type="time"
          value={endTime}
          onChange={setEndTime}
          error={fieldErrors.endTime}
        />

        <PrimaryButton className="w-full" loading={saving} loadingText="Adding slot...">
          Add slot
        </PrimaryButton>

        {formError && <ErrorBox>{formError}</ErrorBox>}
      </form>
    )
  }

  return (
    <>
      {/* Desktop view (Figma 3a / 3b, matching AdminLayout structure) */}
      <div className="hidden min-h-screen bg-slate-50 lg:flex">
        <aside className="flex w-64 shrink-0 flex-col border-r border-[#DCE4EF] bg-white px-4 py-5">
          <div className="flex items-center gap-3 px-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2A4A] text-white">
              <CalendarIcon className="h-5 w-5" />
            </span>
            <span className="text-sm leading-tight font-semibold text-[#0B1F38]">
              Appointment Scheduling System
            </span>
          </div>

          <p className="mt-5 border-b border-[#DCE4EF] px-2 pb-3 text-xs text-slate-500">
            Instructor workspace
          </p>

          <nav className="mt-3 space-y-1">
            <div className="flex items-center gap-3 rounded-xl bg-[#EDF1F7] px-4 py-2.5 text-sm font-medium text-[#0B1F38]">
              <CalendarIcon className="h-5 w-5" />
              <span>My availability</span>
            </div>
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-auto flex items-center gap-3 border-t border-[#DCE4EF] px-4 pt-3 text-sm text-slate-600 hover:text-[#0B1F38]"
          >
            <LogoutIcon /> Logout
          </button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[#DCE4EF] bg-white px-8 py-3">
            <span className="font-semibold text-[#0B1F38]">My availability</span>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDF1F7] text-[#0F2A4A]">
                <UserIcon />
              </span>
              <span>{user?.name || 'Instructor'}</span>
            </div>
          </header>

          <main className="flex-1 px-8 py-4">
            <section className="max-w-6xl">
              <h1 className="text-2xl font-semibold text-[#0B1F38]">My availability</h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Set the times you&apos;re available for private lessons.
              </p>

              {(bannerSuccess || bannerError || listError) && (
                <div className="mt-3 space-y-2">
                  {bannerSuccess && <SuccessBox>{bannerSuccess}</SuccessBox>}
                  {bannerError && <ErrorBox>{bannerError}</ErrorBox>}
                  {listError && <ErrorBox>{listError}</ErrorBox>}
                </div>
              )}

              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_310px] items-start gap-6">
                {/* Weekly calendar card */}
                <div className="rounded-2xl border border-[#DCE4EF] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <h2 className="text-base font-semibold text-[#0B1F38]">
                        {formatWeekRange(visibleDays[0], visibleDays[visibleDays.length - 1])}
                      </h2>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setWeekStart((prev) => addDays(prev, -7))}
                          aria-label="Previous week"
                          className="rounded-lg border border-[#DCE4EF] p-1 text-slate-600 hover:bg-slate-50 hover:text-[#0B1F38]"
                        >
                          <ChevronLeftIcon />
                        </button>
                        <button
                          type="button"
                          onClick={() => setWeekStart(getMondayOfWeek(new Date()))}
                          className="rounded-lg border border-[#DCE4EF] px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0B1F38]"
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => setWeekStart((prev) => addDays(prev, 7))}
                          aria-label="Next week"
                          className="rounded-lg border border-[#DCE4EF] p-1 text-slate-600 hover:bg-slate-50 hover:text-[#0B1F38]"
                        >
                          <ChevronRightIcon />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#0F2A4A]" />
                        Available
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-slate-400" />
                        Booked
                      </span>
                    </div>
                  </div>

                  {loading ? (
                    <p className="mt-6 text-sm text-slate-500">Loading your availability slots...</p>
                  ) : (
                    <div className="mt-3">
                      {/* Day headers */}
                      <div className="grid grid-cols-[48px_minmax(0,1fr)]">
                        <div />
                        <div
                          className="grid"
                          style={{
                            gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))`,
                          }}
                        >
                          {visibleDays.map((day) => {
                            const key = toLocalDateKey(day)
                            const isToday = key === todayKey
                            return (
                              <div
                                key={key}
                                className={`pb-2 text-center text-xs font-medium ${
                                  isToday ? 'font-semibold text-[#0F2A4A]' : 'text-slate-600'
                                }`}
                              >
                                {formatDayHeader(day)}
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      {/* Time grid */}
                      <div className="grid grid-cols-[48px_minmax(0,1fr)]">
                        <div className="relative" style={{ height: `${gridHeight}px` }}>
                          {hours.map((hour, index) => (
                            <span
                              key={hour}
                              style={{ top: `${index * HOUR_HEIGHT}px` }}
                              className="absolute right-2 -translate-y-1/2 text-[11px] text-slate-400"
                            >
                              {`${String(hour).padStart(2, '0')}:00`}
                            </span>
                          ))}
                        </div>

                        <div
                          className="relative grid border-t border-l border-[#EDF1F7]"
                          style={{
                            height: `${gridHeight}px`,
                            gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))`,
                          }}
                        >
                          {hours.slice(1).map((hour, idx) => (
                            <div
                              key={hour}
                              style={{ top: `${(idx + 1) * HOUR_HEIGHT}px` }}
                              className="pointer-events-none absolute right-0 left-0 border-t border-[#EDF1F7]"
                            />
                          ))}

                          {visibleDays.map((day) => {
                            const dayKey = toLocalDateKey(day)
                            const daySlots = slotsByDate.get(dayKey) || []

                            return (
                              <div key={dayKey} className="relative border-r border-[#EDF1F7]">
                                {daySlots.map((slot) => {
                                  const start = new Date(slot.startTime)
                                  const end = new Date(slot.endTime)
                                  const startMinutes = start.getHours() * 60 + start.getMinutes()
                                  const endMinutes = end.getHours() * 60 + end.getMinutes()
                                  const top = ((startMinutes - startHour * 60) / 60) * HOUR_HEIGHT + 2
                                  const rawHeight = ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT - 4
                                  const height = Math.max(rawHeight, 36)

                                  const isBooked = slot.status === 'BOOKED'
                                  const isDeleting = deletingId === slot.id
                                  const bookedAppt = isBooked
                                    ? appointmentsBySlotId.get(slot.id)
                                    : null
                                  const studentTooltip = getStudentTooltip(bookedAppt)

                                  return (
                                    <div
                                      key={slot.id}
                                      style={{ top: `${top}px`, height: `${height}px` }}
                                      title={studentTooltip}
                                      className={`absolute right-1 left-1 flex flex-col justify-between overflow-hidden rounded-lg px-2 py-1 ${
                                        isBooked
                                          ? 'border border-[#CBD5E1] bg-[#EDF1F7] text-[#334155]'
                                          : 'bg-[#0F2A4A] text-white'
                                      }`}
                                    >
                                      <p className="truncate text-[11px] leading-tight font-semibold">
                                        {formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                                      </p>

                                      <div className="flex items-center justify-between gap-1">
                                        {isBooked && bookedAppt?.studentName ? (
                                          <span className="truncate text-[10px] leading-tight text-slate-500">
                                            <span>Booked</span>
                                            {' · '}
                                            <span className="font-medium text-[#0B1F38]">
                                              {bookedAppt.studentName}
                                            </span>
                                          </span>
                                        ) : (
                                          <span
                                            className={`truncate text-[10px] leading-tight ${
                                              isBooked ? 'text-slate-500' : 'text-slate-200'
                                            }`}
                                          >
                                            {isBooked ? 'Booked' : 'Available'}
                                          </span>
                                        )}

                                        <button
                                          type="button"
                                          onClick={() => handleDeleteSlot(slot)}
                                          disabled={isDeleting}
                                          aria-label={`Delete slot ${formatTime(slot.startTime)} to ${formatTime(slot.endTime)}`}
                                          title="Delete slot"
                                          className={`shrink-0 rounded p-0.5 disabled:opacity-50 ${
                                            isBooked
                                              ? 'text-slate-400 hover:bg-slate-200/70 hover:text-slate-600'
                                              : 'text-slate-200 hover:bg-white/15 hover:text-white'
                                          }`}
                                        >
                                          <TrashIcon />
                                        </button>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right column: Add availability + My Students */}
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#DCE4EF] bg-white p-5">
                    <h2 className="text-lg font-semibold text-[#0B1F38]">Add availability</h2>
                    {renderAddForm('desktop')}
                  </div>

                  <MyStudentsCard
                    assignments={assignments}
                    loading={loading}
                    error={assignmentsError}
                  />
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Mobile view (Figma 3m) */}
      <div className="min-h-screen bg-slate-50 px-4 py-5 lg:hidden">
        <div className="mx-auto max-w-md space-y-5">
          <header className="flex items-center justify-between rounded-2xl border border-[#DCE4EF] bg-white px-5 py-4">
            <span className="text-base leading-snug font-semibold text-[#0B1F38]">
              Appointment
              <br />
              Scheduling System
            </span>
            <span className="text-xs font-semibold tracking-wider text-[#0F2A4A] uppercase">
              INSTRUCTOR
            </span>
          </header>

          <main className="space-y-5">
            <h1 className="text-xl font-semibold text-[#0B1F38]">My availability</h1>

            {(bannerSuccess || bannerError || listError) && (
              <div className="space-y-2.5">
                {bannerSuccess && <SuccessBox>{bannerSuccess}</SuccessBox>}
                {bannerError && <ErrorBox>{bannerError}</ErrorBox>}
                {listError && <ErrorBox>{listError}</ErrorBox>}
              </div>
            )}

            <div>
              <label htmlFor="mobile-selected-date" className="block text-sm font-medium text-slate-800">
                Selected date
              </label>
              <div className="relative mt-2 flex w-full items-center justify-between rounded-xl border border-[#DCE4EF] bg-white px-4 py-3 text-sm font-medium text-[#0B1F38] focus-within:ring-2 focus-within:ring-[#0F2A4A]/20">
                <span>{formatDisplayDate(selectedDate)}</span>
                <CalendarIcon className="h-4 w-4 shrink-0 text-slate-500" />
                <input
                  id="mobile-selected-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleSelectMobileDate(e.target.value)}
                  onClick={(e) => openNativePicker(e.currentTarget)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </div>
            </div>

            <section className="rounded-2xl border border-[#DCE4EF] bg-white p-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF1F7] text-[#0B1F38] hover:bg-[#DCE4EF]"
                >
                  <ChevronLeftIcon />
                </button>
                <span className="text-sm font-semibold text-[#0B1F38]">
                  {formatMonthYear(calendarMonth)}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF1F7] text-[#0B1F38] hover:bg-[#DCE4EF]"
                >
                  <ChevronRightIcon />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-7 text-center text-xs font-medium text-slate-500">
                {WEEKDAY_LABELS.map((dayLabel) => (
                  <div key={dayLabel} className="py-1">
                    {dayLabel}
                  </div>
                ))}
              </div>

              <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
                {monthCells.map((cellDate, idx) => {
                  if (!cellDate) {
                    return <div key={`blank-${idx}`} className="h-10" />
                  }

                  const key = toLocalDateKey(cellDate)
                  const isSelected = key === selectedDate
                  const isToday = key === todayKey
                  const hasSlots = (slotsByDate.get(key)?.length || 0) > 0

                  return (
                    <div key={key} className="flex flex-col items-center justify-center">
                      <button
                        type="button"
                        onClick={() => handleSelectMobileDate(key)}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors ${
                          isSelected
                            ? 'bg-[#0F2A4A] font-semibold text-white'
                            : isToday
                              ? 'border-2 border-[#0F2A4A] font-semibold text-[#0B1F38]'
                              : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {cellDate.getDate()}
                      </button>
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          hasSlots ? 'bg-[#0F2A4A]' : 'bg-transparent'
                        }`}
                      />
                    </div>
                  )
                })}
              </div>
            </section>

            <button
              type="button"
              onClick={() => {
                setDate(selectedDate)
                setFormError('')
                setFieldErrors({})
                setMobileAddOpen((prev) => !prev)
              }}
              className="w-full rounded-xl bg-[#0F2A4A] py-3.5 text-sm font-medium text-white hover:bg-[#0B1F38]"
            >
              {mobileAddOpen ? 'Close form' : '+ Add slot'}
            </button>

            {mobileAddOpen && (
              <section className="rounded-2xl border border-[#DCE4EF] bg-white p-5">
                <h2 className="text-base font-semibold text-[#0B1F38]">Add availability</h2>
                {renderAddForm('mobile')}
              </section>
            )}

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-[#0B1F38]">Slots for selected day</h2>

              {loading && <p className="text-sm text-slate-500">Loading slots...</p>}

              {!loading && selectedDaySlots.length === 0 && (
                <p className="rounded-2xl border border-[#DCE4EF] bg-white px-5 py-4 text-sm text-slate-500">
                  No availability slots for this day.
                </p>
              )}

              {!loading &&
                selectedDaySlots.map((slot) => {
                  const isBooked = slot.status === 'BOOKED'
                  const isDeleting = deletingId === slot.id
                  const bookedAppt = isBooked ? appointmentsBySlotId.get(slot.id) : null

                  return (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE4EF] bg-white px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-[#0B1F38]">
                          {formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-medium ${
                            isBooked ? 'text-slate-500' : 'text-[#047857]'
                          }`}
                        >
                          {isBooked ? 'Booked' : 'Available'}
                        </p>
                        {isBooked && bookedAppt?.studentName && (
                          <p className="mt-1 truncate text-xs text-slate-600">
                            <span className="font-medium text-[#0B1F38]">
                              {bookedAppt.studentName}
                            </span>
                            {bookedAppt.studentEmail ? ` (${bookedAppt.studentEmail})` : ''}
                          </p>
                        )}
                      </div>

                      {!isBooked && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot)}
                          disabled={isDeleting}
                          className="shrink-0 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-medium text-white hover:bg-[#B91C1C] disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      )}
                    </div>
                  )
                })}
            </section>

            <MyStudentsCard
              assignments={assignments}
              loading={loading}
              error={assignmentsError}
            />

            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-xl bg-[#E2E8F0] py-3.5 text-sm font-medium text-[#0B1F38] hover:bg-[#CBD5E1]"
            >
              Logout
            </button>
          </main>
        </div>
      </div>
    </>
  )
}