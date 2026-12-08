declare module 'adonisjs-livewire/plugins/japa/browser' {
  interface LivewireComponents {
    'dashboard': {
      props: { 'revealed': boolean }
      methods: { 'reveal': [] }
      events: {}
    }
    'docs.search': {
      props: { 'term': string }
      methods: {}
      events: {}
    }
  }

  interface LivewireRoutes {
    'dashboard': 'dashboard'
  }
}

export {}
