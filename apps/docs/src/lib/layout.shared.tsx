import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-semibold">
          <span aria-hidden className="bg-brand size-4 rounded-sm" />
          @cbrl/design
        </span>
      ),
    },
    githubUrl: 'https://github.com/kaycabral/toolkit/tree/main/packages/design',
  }
}
