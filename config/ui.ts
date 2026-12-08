import type { UiConfig } from '@izzyjs/ui/types'

const uiConfig: Partial<UiConfig> = {
  componentsPath: 'resources/views/components/ui',
  icon: () => import('@iconify-json/ph').then((m) => ({ icons: m.icons })),
}

export default uiConfig
