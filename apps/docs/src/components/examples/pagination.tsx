'use client'

import { Pagination } from '@cbrl/design'
import { useState } from 'react'

export function PaginationExample({ pageCount = 12 }: { pageCount?: number }) {
  const [page, setPage] = useState(1)

  return (
    <Pagination
      page={page}
      pageCount={pageCount}
      onPageChange={setPage}
      labels={{
        root: 'Paginação',
        previous: 'Página anterior',
        next: 'Próxima página',
        page: (n) => `Ir para a página ${n}`,
      }}
    />
  )
}
