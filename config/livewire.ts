import { defineConfig } from 'adonisjs-livewire'

const livewireConfig = defineConfig({
  class_namespace: 'app/livewire',
  view_namespace: 'resources/views/livewire',
  /**
   * The package default is `components.layouts.main`, which does not exist in
   * this app. Dots become slashes at render time.
   */
  layout: 'components.layouts.app',
})

export default livewireConfig
