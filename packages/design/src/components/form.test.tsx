import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from './form'
import { Input } from './input'

function Example({ onSubmit = () => {} }: { onSubmit?: (v: { name: string }) => void }) {
  const form = useForm<{ name: string }>({ defaultValues: { name: '' } })
  return (
    <Form {...form}>
      <form onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}>
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Informe o nome' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Como aparece na agenda.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <button type="submit">Salvar</button>
      </form>
    </Form>
  )
}

describe('Form', () => {
  it('wires label, description and control', async () => {
    const { container } = render(<Example />)
    const input = screen.getByLabelText('Nome')
    expect(input).toHaveAttribute('aria-invalid', 'false')
    expect(input).toHaveAccessibleDescription('Como aparece na agenda.')
    await expectNoA11yViolations(container)
  })

  it('shows the validation message and marks the control invalid', async () => {
    const onSubmit = vi.fn()
    render(<Example onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    const input = screen.getByLabelText('Nome')
    expect(await screen.findByText('Informe o nome')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Como aparece na agenda. Informe o nome')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('renders static FormMessage children when there is no error', () => {
    function Static() {
      const form = useForm<{ a: string }>()
      return (
        <Form {...form}>
          <FormField
            control={form.control}
            name="a"
            render={() => (
              <FormItem>
                <FormMessage>Dica</FormMessage>
              </FormItem>
            )}
          />
        </Form>
      )
    }
    render(<Static />)
    expect(screen.getByText('Dica')).toBeInTheDocument()
  })

  it('renders nothing for an error without message', async () => {
    function NoMessage() {
      const form = useForm<{ a: string }>()
      return (
        <Form {...form}>
          <button type="button" onClick={() => form.setError('a', { type: 'x' })}>
            Falhar
          </button>
          <FormField
            control={form.control}
            name="a"
            render={() => (
              <FormItem>
                <FormMessage>Dica</FormMessage>
              </FormItem>
            )}
          />
        </Form>
      )
    }
    render(<NoMessage />)
    expect(screen.getByText('Dica')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Falhar' }))
    expect(screen.queryByText('Dica')).not.toBeInTheDocument()
  })

  it('throws outside FormField / FormItem', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function Probe() {
      useFormField()
      return null
    }
    function Wrap({ children }: { children: React.ReactNode }) {
      const form = useForm()
      return <Form {...form}>{children}</Form>
    }
    expect(() =>
      render(
        <Wrap>
          <Probe />
        </Wrap>,
      ),
    ).toThrow('within <FormField>')
    function NoItem() {
      const form = useForm<{ a: string }>()
      return (
        <Form {...form}>
          <FormField control={form.control} name="a" render={() => <Probe />} />
        </Form>
      )
    }
    expect(() => render(<NoItem />)).toThrow('within <FormItem>')
  })

  it('leaves the control and label their own slots, so container styles reach them', () => {
    render(<Example />)
    const input = screen.getByRole('textbox', { name: 'Nome' })
    expect(input).toHaveAttribute('data-slot', 'input')
    expect(input).toHaveAttribute('data-form-control')
    expect(screen.getByText('Nome')).toHaveAttribute('data-slot', 'label')
  })
})
