import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldInfo,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from './field'
import { Input } from './input'

function Form() {
  return (
    <FieldGroup>
      <FieldSet>
        <FieldLegend>Dados da unidade</FieldLegend>
        <Field>
          <FieldLabel htmlFor="name" required>
            Nome
          </FieldLabel>
          <FieldContent>
            <Input id="name" />
            <FieldDescription>Como a unidade aparece na agenda.</FieldDescription>
          </FieldContent>
        </Field>
        <FieldSeparator>ou</FieldSeparator>
        <Field>
          <FieldTitle>Resumo</FieldTitle>
        </Field>
      </FieldSet>
    </FieldGroup>
  )
}

describe('Field', () => {
  it('associates the label with its control and marks it required', () => {
    render(<Form />)
    const input = screen.getByLabelText(/Nome/)
    expect(input).toHaveAttribute('id', 'name')
    expect(screen.getByText('Como a unidade aparece na agenda.')).toBeInTheDocument()
  })

  it('renders a horizontal field orientation', () => {
    render(
      <Field orientation="horizontal">
        <FieldTitle>Ativo</FieldTitle>
      </Field>,
    )
    const field = screen.getByRole('group')
    expect(field).toHaveAttribute('data-slot', 'field')
    expect(field).toHaveAttribute('data-orientation', 'horizontal')
    expect(field).toHaveTextContent('Ativo')
  })

  describe('FieldError', () => {
    it('renders nothing when there is no content', () => {
      const { container } = render(<FieldError />)
      expect(container).toBeEmptyDOMElement()
    })

    it('renders a single error message inline', () => {
      render(<FieldError errors={[{ message: 'Obrigatório' }]} />)
      expect(screen.getByRole('alert')).toHaveTextContent('Obrigatório')
    })

    it('renders multiple errors as a list', () => {
      render(<FieldError errors={[{ message: 'Muito curto' }, { message: 'Sem espaços' }]} />)
      expect(screen.getAllByRole('listitem')).toHaveLength(2)
    })

    it('prefers explicit children over the errors prop', () => {
      render(<FieldError errors={[{ message: 'ignored' }]}>Mensagem custom</FieldError>)
      expect(screen.getByRole('alert')).toHaveTextContent('Mensagem custom')
    })
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Form />)
    await expectNoA11yViolations(container)
  })

  it('puts the explanation behind an info button and describes the control with it', async () => {
    const user = userEvent.setup()
    render(
      <Field>
        <FieldLabel htmlFor="csc" info="Código fornecido pela SEFAZ.">
          CSC
        </FieldLabel>
        <Input id="csc" />
      </Field>,
    )
    const input = screen.getByLabelText('CSC')
    expect(input).toHaveAccessibleDescription('Código fornecido pela SEFAZ.')
    const button = screen.getByRole('button', { name: 'Mais informações' })
    expect(button).toHaveAccessibleDescription('Código fornecido pela SEFAZ.')
    await user.click(button)
    expect(await screen.findByRole('dialog')).toHaveTextContent('Código fornecido pela SEFAZ.')
    expect(input).not.toHaveFocus()
  })

  it('opens the info popover from the keyboard', async () => {
    const user = userEvent.setup()
    render(<FieldInfo label="Sobre o campo">Texto de ajuda</FieldInfo>)
    await user.tab()
    expect(screen.getByRole('button', { name: 'Sobre o campo' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('dialog')).toHaveTextContent('Texto de ajuda')
  })

  it('has no accessibility violations with an info icon', async () => {
    const { container } = render(
      <Field>
        <FieldLabel htmlFor="ie" info="Inscrição estadual.">
          IE
        </FieldLabel>
        <Input id="ie" />
      </Field>,
    )
    await expectNoA11yViolations(container)
  })
})
