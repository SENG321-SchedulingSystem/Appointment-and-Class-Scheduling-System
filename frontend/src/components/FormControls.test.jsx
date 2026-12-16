import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBox, Field, PrimaryButton, SelectField, SuccessBox } from './FormControls'

describe('Field', () => {
  it('connects the label with the input', () => {
    render(<Field id="email" label="Email" value="" onChange={() => {}} />)
    expect(screen.getByLabelText('Email').id).toBe('email')
  })

  it('calls onChange with the typed text', () => {
    const onChange = vi.fn()
    render(<Field id="email" label="Email" value="" onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } })
    expect(onChange).toHaveBeenCalledWith('ada@example.com')
  })

  it('has no error markup when there is no error', () => {
    render(<Field id="email" label="Email" value="" onChange={() => {}} />)
    const input = screen.getByLabelText('Email')
    expect(input.getAttribute('aria-invalid')).toBe('false')
    expect(input.getAttribute('aria-describedby')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows the error and marks the input as invalid', () => {
    render(<Field id="email" label="Email" value="" onChange={() => {}} error="Email is required" />)
    const input = screen.getByLabelText('Email')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('email-error')
    expect(screen.getByRole('alert').textContent).toContain('Email is required')
  })
})

describe('SelectField', () => {
  it('shows the options and calls onChange with the chosen value', () => {
    const onChange = vi.fn()
    render(
      <SelectField id="role" label="Role" value="STUDENT" onChange={onChange}>
        <option value="STUDENT">Student</option>
        <option value="INSTRUCTOR">Instructor</option>
      </SelectField>,
    )
    const select = screen.getByLabelText('Role')
    expect(select.options).toHaveLength(2)
    fireEvent.change(select, { target: { value: 'INSTRUCTOR' } })
    expect(onChange).toHaveBeenCalledWith('INSTRUCTOR')
  })

  it('shows the error of the field', () => {
    render(
      <SelectField id="student" label="Student" value="" onChange={() => {}} error="Select a student">
        <option value="">Select a student</option>
      </SelectField>,
    )
    expect(screen.getByLabelText('Student').getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByRole('alert').textContent).toContain('Select a student')
  })
})

describe('ErrorBox and SuccessBox', () => {
  it('ErrorBox is an alert with the message', () => {
    render(<ErrorBox>Something went wrong</ErrorBox>)
    expect(screen.getByRole('alert').textContent).toContain('Something went wrong')
  })

  it('SuccessBox is a status with the message', () => {
    render(<SuccessBox>Saved</SuccessBox>)
    expect(screen.getByRole('status').textContent).toContain('Saved')
  })
})

describe('PrimaryButton', () => {
  it('shows the label and is enabled when it is not loading', () => {
    render(<PrimaryButton loading={false} loadingText="Saving...">Save</PrimaryButton>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.disabled).toBe(false)
    expect(button.type).toBe('submit')
  })

  it('shows the loading text and is disabled while loading', () => {
    render(<PrimaryButton loading loadingText="Saving...">Save</PrimaryButton>)
    const button = screen.getByRole('button', { name: 'Saving...' })
    expect(button.disabled).toBe(true)
  })

  it('keeps an extra class name', () => {
    render(<PrimaryButton className="w-full">Save</PrimaryButton>)
    expect(screen.getByRole('button').className).toContain('w-full')
  })
})
