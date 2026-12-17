import { expectNoA11yViolations } from '@cbrl/testing/a11y'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Dropzone, DropzonePreview, DropzonePreviews } from './dropzone'

const png = new File(['x'], 'foto.png', { type: 'image/png' })
const pdf = new File(['x'], 'Contrato.PDF', { type: 'application/pdf' })
const big = new File(['x'.repeat(20)], 'grande.png', { type: 'image/png' })

describe('Dropzone', () => {
  it('opens the picker from the keyboard and delivers picked files', async () => {
    const onFiles = vi.fn()
    render(<Dropzone onFiles={onFiles} />)
    const input = screen.getByLabelText('Selecionar arquivos')
    const click = vi.spyOn(input, 'click')
    screen.getByRole('button', { name: /arraste arquivos/i }).focus()
    await userEvent.keyboard('{Enter}')
    expect(click).toHaveBeenCalled()
    await userEvent.upload(input, png)
    expect(onFiles).toHaveBeenCalledWith([png], [])
    expect(input).toHaveValue('')
  })

  it('filters by accept, size and count', () => {
    const onFiles = vi.fn()
    render(
      <Dropzone onFiles={onFiles} accept="image/*, .pdf, text/plain" maxSize={10}>
        Enviar
      </Dropzone>,
    )
    const txt = new File(['x'], 'a.txt', { type: 'text/plain' })
    const zip = new File(['x'], 'a.zip', { type: 'application/zip' })
    fireEvent.drop(screen.getByRole('button', { name: 'Enviar' }), {
      dataTransfer: { files: [png, pdf, big, zip, txt] },
    })
    expect(onFiles).toHaveBeenCalledWith(
      [png],
      [
        { file: pdf, reason: 'count' },
        { file: big, reason: 'size' },
        { file: zip, reason: 'type' },
        { file: txt, reason: 'count' },
      ],
    )
  })

  it('accepts several files when multiple', () => {
    const onFiles = vi.fn()
    render(<Dropzone onFiles={onFiles} multiple accept=".pdf,image/png" />)
    fireEvent.drop(screen.getByRole('button'), { dataTransfer: { files: [png, pdf] } })
    expect(onFiles).toHaveBeenCalledWith([png, pdf], [])
  })

  it('treats a drop without files as empty', () => {
    const onFiles = vi.fn()
    render(<Dropzone onFiles={onFiles} />)
    fireEvent.drop(screen.getByRole('button'), { dataTransfer: { files: null } })
    expect(onFiles).toHaveBeenCalledWith([], [])
  })

  it('shows the drag-over state until the pointer leaves', () => {
    render(<Dropzone onFiles={vi.fn()} />)
    const zone = screen.getByRole('button')
    fireEvent.dragLeave(zone)
    fireEvent.dragEnter(zone)
    fireEvent.dragEnter(zone)
    fireEvent.dragOver(zone)
    expect(zone).toHaveAttribute('data-dragging', 'true')
    fireEvent.dragLeave(zone)
    expect(zone).toHaveAttribute('data-dragging', 'true')
    fireEvent.dragLeave(zone)
    expect(zone).not.toHaveAttribute('data-dragging')
  })

  it('ignores drags and drops when disabled', () => {
    const onFiles = vi.fn()
    render(<Dropzone onFiles={onFiles} disabled />)
    const zone = screen.getByRole('button')
    fireEvent.dragEnter(zone)
    expect(zone).not.toHaveAttribute('data-dragging')
    fireEvent.drop(zone, { dataTransfer: { files: [png] } })
    expect(onFiles).not.toHaveBeenCalled()
  })

  it('links the hint and error and marks the zone invalid', () => {
    render(<Dropzone onFiles={vi.fn()} hint="PNG até 5 MB" error="Arquivo grande demais" />)
    const zone = screen.getByRole('button')
    expect(zone).toHaveAccessibleDescription('PNG até 5 MB Arquivo grande demais')
    expect(zone).toHaveAttribute('data-invalid', 'true')
  })

  it('has no description or invalid state by default', () => {
    render(<Dropzone onFiles={vi.fn()} />)
    const zone = screen.getByRole('button')
    expect(zone).not.toHaveAttribute('aria-describedby')
    expect(zone).not.toHaveAttribute('data-invalid')
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<Dropzone onFiles={vi.fn()} hint="PNG até 5 MB" error="Erro" />)
    await expectNoA11yViolations(container)
  })
})

describe('Dropzone name', () => {
  it('keeps the picked file in the input so the form submits it', async () => {
    const onFiles = vi.fn()
    render(
      <form aria-label="Envio">
        <Dropzone onFiles={onFiles} name="certificate" accept=".pfx" inputLabel="Certificado" />
      </form>,
    )
    const input = screen.getByLabelText<HTMLInputElement>('Certificado')
    const cert = new File(['x'], 'empresa.pfx')
    await userEvent.upload(input, cert)
    expect(onFiles).toHaveBeenCalledWith([cert], [])
    expect(input).toHaveAttribute('name', 'certificate')
    expect(input.files?.[0]).toBe(cert)
  })

  it('moves dropped files into the input, dropping rejected ones', () => {
    const added: File[] = []
    class FakeTransfer {
      items = { add: (file: File) => added.push(file) }
      files = null
    }
    vi.stubGlobal('DataTransfer', FakeTransfer)
    render(<Dropzone onFiles={vi.fn()} name="certificate" accept=".pfx" />)
    const cert = new File(['x'], 'empresa.pfx')
    fireEvent.drop(screen.getByRole('button'), { dataTransfer: { files: [cert, png] } })
    expect(added).toEqual([cert])
    vi.unstubAllGlobals()
  })

  it('clears the input when nothing dropped is accepted', () => {
    render(<Dropzone onFiles={vi.fn()} name="certificate" accept=".pfx" />)
    fireEvent.drop(screen.getByRole('button'), { dataTransfer: { files: [png] } })
    expect(screen.getByLabelText<HTMLInputElement>('Selecionar arquivos')).toHaveValue('')
  })
})

describe('Dropzone inputLabel', () => {
  it('names the hidden input', () => {
    render(<Dropzone inputLabel="Fotos do imóvel" onFiles={() => {}} />)
    expect(screen.getByLabelText('Fotos do imóvel', { selector: 'input' })).toBeInTheDocument()
  })
})

describe('DropzonePreviews', () => {
  it('lists the tiles and removes one from its ✕', async () => {
    const onRemove = vi.fn()
    const { container } = render(
      <DropzonePreviews aria-label="Fotos">
        <DropzonePreview onRemove={onRemove} removeLabel="Remover sala.jpg">
          <img src="/sala.jpg" alt="Sala" />
        </DropzonePreview>
        <DropzonePreview pending>
          <img src="/quarto.jpg" alt="Quarto" />
        </DropzonePreview>
      </DropzonePreviews>,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Remover sala.jpg' }))
    expect(onRemove).toHaveBeenCalledOnce()
    // A tile still uploading is busy and cannot be removed yet.
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-busy', 'true')
    await expectNoA11yViolations(container)
  })
})
