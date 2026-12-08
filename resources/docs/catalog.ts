/**
 * Authored documentation for the public component catalog.
 *
 * This file holds only what a machine cannot derive: the title, the
 * description, and the live examples. Props, parts, slots, hooks, runtime
 * elements and registry dependencies are read out of the installed package by
 * `registry_docs.ts` — never typed here, because a hand-copied prop table
 * drifts on the next release and this one already had.
 *
 * Every `code` string is compiled by Edge at request time and rendered into
 * the page, so it must be valid markup against the installed registry:
 *
 *   - a compound prop is `iconLeading` or `icon:leading`, never `icon-leading`
 *     — the `<ui::…>` processor camelCases colon-separated keys, so a kebab
 *     prop is silently dropped and its icon never renders;
 *   - a component with a `trigger` slot needs `@slot('trigger')`, and its
 *     default slot is the panel.
 *
 * `tests/unit/docs/catalog.spec.ts` compiles every snippet.
 */

export type ComponentCategory = 'Actions' | 'Forms' | 'Overlays' | 'Navigation' | 'Feedback' | 'Data display' | 'Layout'

export interface ExampleDoc {
  /** Anchor title, also the label in the on-page contents. */
  title: string
  description: string | null
  /** Edge markup, rendered live and shown as source. */
  code: string
}

export interface DocContent {
  /** Must equal a `name` in the @izzyjs/ui registry index. */
  name: string
  title: string
  description: string
  category: ComponentCategory
  examples: ExampleDoc[]
}

export const docsContent: DocContent[] = [
  {
    name: 'avatar',
    title: 'Avatar',
    description: 'A user portrait with initials, icon, badge and grouping.',
    category: 'Feedback',
    examples: [
      {
        title: 'Sizes',
        description: null,
        code: `<div class="flex items-center gap-3">
  <ui::avatar initials="AL" size="xs" />
  <ui::avatar initials="AL" size="sm" />
  <ui::avatar initials="AL" size="md" />
  <ui::avatar initials="AL" size="lg" />
  <ui::avatar initials="AL" size="xl" />
</div>`,
      },
      {
        title: 'Color, circle and badge',
        description:
          'Without an explicit color, one is hashed from the name, so the same person always gets the same color.',
        code: `<div class="flex items-center gap-3">
  <ui::avatar name="Ada Lovelace" circle />
  <ui::avatar initials="GH" color="orange" />
  <ui::avatar initials="ON" circle badge badgeColor="green" />
  <ui::avatar icon="ph:user" />
</div>`,
      },
      {
        title: 'Group',
        description: null,
        code: `<ui::avatar.group>
  <ui::avatar initials="AL" circle />
  <ui::avatar initials="GH" circle />
  <ui::avatar initials="ON" circle />
</ui::avatar.group>`,
      },
    ],
  },
  {
    name: 'badge',
    title: 'Badge',
    description: 'A compact label for status, counts and tags.',
    category: 'Feedback',
    examples: [
      {
        title: 'Variants',
        description: 'Badges support outline and solid variants across standard palette colors.',
        code: `<div class="flex flex-wrap items-center gap-2">
  <ui::badge variant="outline" color="zinc">Zinc</ui::badge>
  <ui::badge variant="solid" color="blue">Solid</ui::badge>
  <ui::badge variant="outline" color="green">Success</ui::badge>
  <ui::badge variant="outline" color="amber">Warning</ui::badge>
  <ui::badge variant="outline" color="red">Danger</ui::badge>
</div>`,
      },
      {
        title: 'With icons and dismiss',
        description:
          'Icons can be placed at the leading or trailing edge, or combined with a close button.',
        code: `<div class="flex flex-wrap items-center gap-2">
  <ui::badge icon="ph:check" color="green">Verified</ui::badge>
  <ui::badge iconTrailing="ph:arrow-right" color="blue">Updates</ui::badge>
  <ui::badge rounded color="purple">
    Featured
    <ui::badge.close />
  </ui::badge>
</div>`,
      },
    ],
  },
  {
    name: 'brand',
    title: 'Brand',
    description: 'An application logomark and title link.',
    category: 'Layout',
    examples: [
      {
        title: 'Default',
        description: 'A linked brand title that can include an image or vector logo.',
        code: `<ui::brand name="Acme Inc." href="/" />`,
      },
    ],
  },
  {
    name: 'breadcrumbs',
    title: 'Breadcrumbs',
    description: 'A navigational trail showing page hierarchy.',
    category: 'Navigation',
    examples: [
      {
        title: 'Default',
        description: 'Separators are placed automatically between items.',
        code: `<ui::breadcrumbs>
  <ui::breadcrumbs.item href="/">Home</ui::breadcrumbs.item>
  <ui::breadcrumbs.item href="/docs">Documentation</ui::breadcrumbs.item>
  <ui::breadcrumbs.item>Breadcrumbs</ui::breadcrumbs.item>
</ui::breadcrumbs>`,
      },
    ],
  },
  {
    name: 'button',
    title: 'Button',
    description: 'An action button with variants, sizes, icons and a loading state.',
    category: 'Actions',
    examples: [
      {
        title: 'Variants',
        description:
          'The default is outline. Use primary for the main action on a screen, and danger for destructive ones.',
        code: `<div class="flex flex-wrap items-center gap-3">
  <ui::button variant="primary">Publish</ui::button>
  <ui::button variant="filled">Save draft</ui::button>
  <ui::button variant="outline">Cancel</ui::button>
  <ui::button variant="ghost">Discard</ui::button>
  <ui::button variant="subtle">Skip</ui::button>
  <ui::button variant="danger">Delete</ui::button>
</div>`,
      },
      {
        title: 'Sizes',
        description: null,
        code: `<div class="flex flex-wrap items-center gap-3">
  <ui::button size="base">Base</ui::button>
  <ui::button size="sm">Small</ui::button>
  <ui::button size="xs">Extra small</ui::button>
</div>`,
      },
      {
        title: 'With an icon',
        description:
          'Names follow Phosphor. A button with no label becomes square on its own, but still needs an aria-label.',
        code: `<div class="flex flex-wrap items-center gap-3">
  <ui::button iconLeading="ph:plus" variant="primary">New component</ui::button>
  <ui::button iconTrailing="ph:arrow-right">Continue</ui::button>
  <ui::button icon="ph:trash" variant="danger" aria-label="Delete" />
</div>`,
      },
      {
        title: 'Keyboard shortcut',
        description: null,
        code: `<ui::button iconLeading="ph:magnifying-glass" kbd="⌘K">Search</ui::button>`,
      },
      {
        title: 'Loading and disabled',
        description:
          'Loading turns itself on for type="submit" and for wire:click, so a form is protected against double submission by default.',
        code: `<div class="flex flex-wrap items-center gap-3">
  <ui::button variant="primary" loading>Sending</ui::button>
  <ui::button disabled>Unavailable</ui::button>
</div>`,
      },
      {
        title: 'Group',
        description: 'ui::button.group joins the buttons and rounds only the outer corners.',
        code: `<ui::button.group>
  <ui::button iconLeading="ph:text-align-left" aria-label="Align left" />
  <ui::button iconLeading="ph:text-align-center" aria-label="Center" />
  <ui::button iconLeading="ph:text-align-right" aria-label="Align right" />
</ui::button.group>`,
      },
    ],
  },
  {
    name: 'callout',
    title: 'Callout',
    description: 'An alert box for tips, warnings, and contextual notices.',
    category: 'Feedback',
    examples: [
      {
        title: 'Colors and variants',
        description: 'Semantic colors draw appropriate attention to notes and warnings.',
        code: `<div class="flex flex-col gap-3">
  <ui::callout icon="ph:info" color="zinc" heading="Note" text="Changes will take effect on the next billing cycle." />
  <ui::callout icon="ph:check-circle" color="green" heading="Success" text="Your deployment completed successfully." />
  <ui::callout icon="ph:warning-circle" color="red" heading="Error" text="Could not connect to the remote database." />
</div>`,
      },
      {
        title: 'Composed parts',
        description: 'Use child components to insert rich content and links.',
        code: `<ui::callout color="zinc" icon="ph:lightbulb">
  <ui::callout.heading>Pro tip</ui::callout.heading>
  <ui::callout.text>
    You can customize keyboard shortcuts in your preferences.
    <ui::callout.link href="/settings">Configure shortcuts</ui::callout.link>
  </ui::callout.text>
</ui::callout>`,
      },
    ],
  },
  {
    name: 'card',
    title: 'Card',
    description: 'A bordered container for grouping related content.',
    category: 'Data display',
    examples: [
      {
        title: 'Default',
        description: 'Cards provide surface padding and border radius.',
        code: `<ui::card>
  <ui::heading level="3" size="lg">Project statistics</ui::heading>
  <ui::text variant="subtle" size="sm" class="mt-1">Active deployments across regions.</ui::text>
</ui::card>`,
      },
      {
        title: 'Small size',
        description: null,
        code: `<ui::card size="sm">
  <ui::text size="sm">Compact summary card.</ui::text>
</ui::card>`,
      },
    ],
  },
  {
    name: 'checkbox',
    title: 'Checkbox',
    description: 'A form control for toggling boolean values or selecting multiple items.',
    category: 'Actions',
    examples: [
      {
        title: 'Single checkbox',
        description: 'Labels and descriptions can be attached directly as props.',
        code: `<ui::checkbox name="terms" label="I agree to the terms of service" description="You must accept before proceeding." />`,
      },
      {
        title: 'Group',
        description: null,
        code: `<ui::checkbox.group label="Notifications">
  <ui::checkbox name="email" label="Email updates" checked />
  <ui::checkbox name="sms" label="SMS alerts" />
  <ui::checkbox name="push" label="Push notifications" />
</ui::checkbox.group>`,
      },
    ],
  },
  {
    name: 'dropdown',
    title: 'Dropdown',
    description: 'A floating popover anchored to a trigger button.',
    category: 'Overlays',
    examples: [
      {
        title: 'Default',
        description: 'Anchors a popover panel to a button trigger.',
        code: `<ui::dropdown>
  @slot('trigger')
    <ui::button iconTrailing="ph:caret-down">Options</ui::button>
  @end
  <div class="p-3">
    <ui::text size="sm">Dropdown panel content</ui::text>
  </div>
</ui::dropdown>`,
      },
    ],
  },
  {
    name: 'field',
    title: 'Field',
    description: 'A wrapper coordinating labels, controls, descriptions and error messages.',
    category: 'Layout',
    examples: [
      {
        title: 'Block layout',
        description: 'Stacks the label, description, and control vertically.',
        code: `<ui::field>
  <ui::label>Username</ui::label>
  <ui::description>Your public display handle.</ui::description>
  <ui::input name="username" placeholder="ada" />
</ui::field>`,
      },
    ],
  },
  {
    name: 'heading',
    title: 'Heading',
    description: 'A typographic title with semantic heading levels and size scales.',
    category: 'Layout',
    examples: [
      {
        title: 'Sizes',
        description: 'Heading sizes decouple presentation from HTML heading level semantics.',
        code: `<div class="flex flex-col gap-2">
  <ui::heading level="1" size="2xl">Page title</ui::heading>
  <ui::heading level="2" size="xl">Section header</ui::heading>
  <ui::heading level="3" size="lg">Subsection header</ui::heading>
</div>`,
      },
    ],
  },
  {
    name: 'icon',
    title: 'Icon',
    description: 'Vector icons from the Phosphor collection.',
    category: 'Layout',
    examples: [
      {
        title: 'Default and variants',
        description: 'Render Phosphor icons by prefixing the icon name.',
        code: `<div class="flex items-center gap-3">
  <ui::icon name="ph:heart" />
  <ui::icon name="ph:star" />
  <ui::icon name="ph:bell" />
  <ui::icon name="ph:shield-check" />
</div>`,
      },
    ],
  },
  {
    name: 'input',
    title: 'Input',
    description: 'A text field with field decoration, prefix and suffix add-ons, and utilities.',
    category: 'Actions',
    examples: [
      {
        title: 'With field decorations',
        description: 'Labels, descriptions and placeholders configure directly on the component.',
        code: `<ui::input label="Email address" name="email" type="email" placeholder="ada@example.com" description="We will send your verification link here." />`,
      },
      {
        title: 'With icons',
        description: null,
        code: `<div class="flex flex-col gap-3">
  <ui::input iconLeading="ph:magnifying-glass" placeholder="Search files..." />
  <ui::input iconTrailing="ph:eye" placeholder="Password" type="password" />
</div>`,
      },
      {
        title: 'Input group',
        description: 'Group prefixes and suffixes around a text control.',
        code: `<ui::input.group label="Website URL">
  <ui::input.group.prefix>https://</ui::input.group.prefix>
  <ui::input name="domain" placeholder="example.com" />
</ui::input.group>`,
      },
    ],
  },
  {
    name: 'modal',
    title: 'Modal',
    description: 'A dialog overlay for focused workflows, confirmations, and alerts.',
    category: 'Overlays',
    examples: [
      {
        title: 'Default dialog',
        description:
          'Modals open via a named trigger and can be dismissed with a close button or Escape.',
        code: `<ui::modal.trigger name="delete-account">
  <ui::button variant="danger">Delete account</ui::button>
</ui::modal.trigger>

<ui::modal name="delete-account">
  <div class="p-6">
    <ui::heading level="3" size="lg">Are you sure?</ui::heading>
    <ui::text class="mt-2" variant="subtle">This action cannot be undone.</ui::text>
    <div class="mt-6 flex justify-end gap-3">
      <ui::modal.close>
        <ui::button variant="ghost">Cancel</ui::button>
      </ui::modal.close>
      <ui::button variant="danger">Confirm delete</ui::button>
    </div>
  </div>
</ui::modal>`,
      },
    ],
  },
  {
    name: 'navbar',
    title: 'Navbar',
    description: 'Horizontal navigation items with active link tracking.',
    category: 'Navigation',
    examples: [
      {
        title: 'Default',
        description: 'Navbar items resolve active state automatically based on current URL.',
        code: `<ui::navbar>
  <ui::navbar.item href="/" current>Overview</ui::navbar.item>
  <ui::navbar.item href="/analytics">Analytics</ui::navbar.item>
  <ui::navbar.item href="/settings">Settings</ui::navbar.item>
</ui::navbar>`,
      },
    ],
  },
  {
    name: 'otp',
    title: 'OTP',
    description: 'A segmented one-time passcode input for verification codes.',
    category: 'Actions',
    examples: [
      {
        title: 'Default',
        description: 'Generates segmented inputs with automated focus progression.',
        code: `<ui::otp label="Security code" name="code" length="6" description="Enter the 6-digit code sent to your device." />`,
      },
      {
        title: 'Split group',
        description: 'Group segmented inputs with a separator.',
        code: `<ui::otp.group label="Two-factor authentication">
  <ui::otp.input length="3" />
  <ui::otp.separator />
  <ui::otp.input length="3" />
</ui::otp.group>`,
      },
    ],
  },
  {
    name: 'pagination',
    title: 'Pagination',
    description: 'Controls for navigating across pages of divided content.',
    category: 'Navigation',
    examples: [
      {
        title: 'Default',
        description: 'Includes page numbers, active state, and ellipsis markers.',
        code: `<ui::pagination>
  <div class="flex items-center gap-1">
    <ui::pagination.item href="?page=1" current>1</ui::pagination.item>
    <ui::pagination.item href="?page=2">2</ui::pagination.item>
    <ui::pagination.item href="?page=3">3</ui::pagination.item>
    <ui::pagination.ellipsis />
    <ui::pagination.item href="?page=10">10</ui::pagination.item>
  </div>
</ui::pagination>`,
      },
    ],
  },
  {
    name: 'profile',
    title: 'Profile',
    description: 'A user identity summary showing an avatar, name, and optional chevron.',
    category: 'Layout',
    examples: [
      {
        title: 'Default',
        description: 'Combines user details with an optional dropdown indicator.',
        code: `<div class="flex flex-col gap-3">
  <ui::profile name="Ada Lovelace" initials="AL" />
  <ui::profile name="Grace Hopper" initials="GH" circle chevron />
</div>`,
      },
    ],
  },
  {
    name: 'progress',
    title: 'Progress',
    description: 'A visual indicator of task or loading progress.',
    category: 'Feedback',
    examples: [
      {
        title: 'Default',
        description: 'Displays a progress bar bounded between 0 and a maximum value.',
        code: `<div class="flex flex-col gap-4">
  <ui::progress value="30" max="100" />
  <ui::progress value="75" max="100" color="green" />
</div>`,
      },
    ],
  },
  {
    name: 'radio',
    title: 'Radio',
    description: 'A single-selection control for picking one option from a set.',
    category: 'Actions',
    examples: [
      {
        title: 'Group',
        description: 'Radio groups coordinate mutually exclusive choices.',
        code: `<ui::radio.group label="Storage tier" name="tier">
  <ui::radio value="starter" label="Starter" description="5 GB included for personal projects." checked />
  <ui::radio value="pro" label="Pro" description="100 GB for growing teams." />
  <ui::radio value="enterprise" label="Enterprise" description="Unlimited storage with dedicated support." />
</ui::radio.group>`,
      },
    ],
  },
  {
    name: 'select',
    title: 'Select',
    description: 'A native dropdown select menu with field decoration support.',
    category: 'Actions',
    examples: [
      {
        title: 'Default',
        description: 'Supports label, placeholder, and option tags or components.',
        code: `<ui::select label="Country" name="country" placeholder="Choose a country...">
  <ui::select.option value="us">United States</ui::select.option>
  <ui::select.option value="ca">Canada</ui::select.option>
  <ui::select.option value="uk">United Kingdom</ui::select.option>
</ui::select>`,
      },
    ],
  },
  {
    name: 'separator',
    title: 'Separator',
    description: 'A divider line separating sections of content.',
    category: 'Layout',
    examples: [
      {
        title: 'Horizontal and labeled',
        description: 'Separators can be plain dividing lines or feature centered text labels.',
        code: `<div class="flex flex-col gap-4">
  <ui::separator />
  <ui::separator text="or continue with" />
</div>`,
      },
    ],
  },
  {
    name: 'skeleton',
    title: 'Skeleton',
    description: 'A placeholder preview shown while content is loading.',
    category: 'Feedback',
    examples: [
      {
        title: 'Card placeholder',
        description: 'Simulates headlines, avatars and text paragraphs during content load.',
        code: `<div class="flex flex-col gap-3">
  <div class="flex items-center gap-3">
    <ui::skeleton class="size-10 rounded-full" />
    <div class="flex-1 space-y-2">
      <ui::skeleton class="h-4 w-1/3" />
      <ui::skeleton class="h-3 w-1/2" />
    </div>
  </div>
  <ui::skeleton.group animate="pulse">
    <ui::skeleton.line />
    <ui::skeleton.line />
  </ui::skeleton.group>
</div>`,
      },
    ],
  },
  {
    name: 'switch',
    title: 'Switch',
    description: 'A toggle control for switching between on and off states.',
    category: 'Actions',
    examples: [
      {
        title: 'Default',
        description: 'Includes built-in accessible labeling and description text.',
        code: `<div class="flex flex-col gap-4">
  <ui::switch name="notifications" label="Enable email alerts" />
  <ui::switch name="auto_renew" label="Automatic renewal" description="Your subscription renews at the start of each period." checked />
</div>`,
      },
    ],
  },
  {
    name: 'table',
    title: 'Table',
    description: 'A structured data table with sortable columns and cell styling.',
    category: 'Data display',
    examples: [
      {
        title: 'Data grid',
        description: 'Organizes structured records with header columns and row cells.',
        code: `<ui::table>
  <ui::table.columns>
    <ui::table.column>Name</ui::table.column>
    <ui::table.column>Role</ui::table.column>
    <ui::table.column>Status</ui::table.column>
  </ui::table.columns>
  <ui::table.rows>
    <ui::table.row>
      <ui::table.cell>Ada Lovelace</ui::table.cell>
      <ui::table.cell>Mathematician</ui::table.cell>
      <ui::table.cell><ui::badge color="green">Active</ui::badge></ui::table.cell>
    </ui::table.row>
    <ui::table.row>
      <ui::table.cell>Grace Hopper</ui::table.cell>
      <ui::table.cell>Computer Scientist</ui::table.cell>
      <ui::table.cell><ui::badge color="blue">Verified</ui::badge></ui::table.cell>
    </ui::table.row>
  </ui::table.rows>
</ui::table>`,
      },
    ],
  },
  {
    name: 'text',
    title: 'Text',
    description: 'A typography primitive for body copy, captions, and secondary notes.',
    category: 'Layout',
    examples: [
      {
        title: 'Variants and sizes',
        description: 'Standardizes typographic weight and colors across interfaces.',
        code: `<div class="flex flex-col gap-2">
  <ui::text size="lg">Lead paragraph introducing the section.</ui::text>
  <ui::text>Regular body copy describing interface elements.</ui::text>
  <ui::text variant="subtle" size="sm">Subtle secondary caption.</ui::text>
</div>`,
      },
    ],
  },
  {
    name: 'textarea',
    title: 'Textarea',
    description: 'A multi-line text input field for longer form responses.',
    category: 'Actions',
    examples: [
      {
        title: 'With field decoration',
        description: 'Supports label, description, placeholder and rows customization.',
        code: `<ui::textarea label="Project description" name="description" placeholder="Summarize your project goals..." rows="4" description="Maximum 500 characters." />`,
      },
    ],
  },
  {
    name: 'toast',
    title: 'Toast',
    description: 'A transient notification popover for feedback and alerts.',
    category: 'Overlays',
    examples: [
      {
        title: 'Toast container',
        description: 'Mounts a toast element ready to receive dispatched notifications.',
        code: `<ui::toast position="top end" />`,
      },
      {
        title: 'Toast group',
        description: 'Groups multiple notification toasts in a designated screen corner.',
        code: `<ui::toast.group position="bottom end">
  <ui::toast />
</ui::toast.group>`,
      },
    ],
  },
  {
    name: 'tooltip',
    title: 'Tooltip',
    description: 'A brief contextual hint displayed on hover or keyboard focus.',
    category: 'Overlays',
    examples: [
      {
        title: 'Default',
        description: 'Wraps an element and presents a hint message on hover.',
        code: `<div class="flex items-center gap-3">
  <ui::tooltip content="Bookmark this page">
    <ui::button icon="ph:bookmark-simple" aria-label="Bookmark" />
  </ui::tooltip>
  <ui::tooltip content="Search workspace" kbd="⌘K">
    <ui::button icon="ph:magnifying-glass" aria-label="Search" />
  </ui::tooltip>
</div>`,
      },
    ],
  },
]

export const layoutsContent: DocContent[] = [
  {
    name: 'header',
    title: 'Header',
    description: 'The top bar of an application shell, with an optional sticky mode.',
    category: 'Layout',
    examples: [
      {
        title: 'Application shell',
        description:
          'ui::header, ui::main and ui::footer each target a named grid area. The shell declares the template; the components fill it.',
        code: `<div
  class="grid h-72 grid-cols-1 overflow-hidden rounded-ui-lg border border-ui-border [grid-template-areas:'header''main''footer'] [grid-template-rows:auto_1fr_auto]"
>
  <ui::header container class="border-b border-ui-border">
    <div class="flex w-full items-center gap-4">
      <ui::brand name="Acme" href="/" />
      <ui::navbar class="ms-2">
        <ui::navbar.item href="/">Overview</ui::navbar.item>
        <ui::navbar.item href="/reports">Reports</ui::navbar.item>
      </ui::navbar>
      <ui::spacer />
      <ui::avatar initials="AL" circle size="sm" />
    </div>
  </ui::header>

  <ui::main container>
    <ui::text>Page content.</ui::text>
  </ui::main>

  <ui::footer container class="border-t border-ui-border">
    <ui::text size="sm" variant="subtle">Acme Inc.</ui::text>
  </ui::footer>
</div>`,
      },
      {
        title: 'Sticky',
        description:
          'The sticky mode positions the header through Alpine, which ships inside livewire.js.',
        code: `<ui::header sticky container class="border-b border-ui-border">
  <ui::brand name="Acme" href="/" />
</ui::header>`,
      },
    ],
  },
  {
    name: 'sidebar',
    title: 'Sidebar',
    description:
      'The side rail of an application shell: collapsible on desktop, a drawer on mobile.',
    category: 'Layout',
    examples: [
      {
        title: 'Application shell',
        description:
          'ui::navlist supplies the navigation, and its items resolve their own current state from the request URL.',
        code: `<div
  class="grid h-80 overflow-hidden rounded-ui-lg border border-ui-border [grid-template-areas:'sidebar_main'] [grid-template-columns:16rem_minmax(0,1fr)]"
>
  <ui::sidebar class="border-e border-ui-border">
    <ui::sidebar.header>
      <ui::sidebar.brand name="Acme" href="/" />
    </ui::sidebar.header>

    <ui::sidebar.nav>
      <ui::navlist>
        <ui::navlist.group heading="Workspace">
          <ui::navlist.item href="/projects" icon="ph:folders">Projects</ui::navlist.item>
          <ui::navlist.item href="/reports" icon="ph:chart-bar">Reports</ui::navlist.item>
        </ui::navlist.group>
      </ui::navlist>

      <ui::sidebar.spacer />
      <ui::sidebar.profile name="Ada Lovelace" initials="AL" />
    </ui::sidebar.nav>
  </ui::sidebar>

  <ui::main>
    <ui::text>Page content.</ui::text>
  </ui::main>
</div>`,
      },
      {
        title: 'Mobile drawer',
        description:
          'ui::sidebar.toggle dispatches ui-sidebar-toggle; the sidebar listens and the backdrop follows. No script of your own.',
        code: `<div class="flex items-center gap-3">
  <ui::sidebar.toggle ariaLabel="Open navigation" />
  <ui::text size="sm">Stashable sidebars open and close from this control.</ui::text>
</div>`,
      },
    ],
  },
]

/**
 * Components the reference list names that `@izzyjs/ui` does not ship yet.
 * They are the Pro roadmap. Nothing on the site may present them as
 * available — there is no code behind them.
 */
export const proRoadmap: string[] = [
  'Accordion',
  'Autocomplete',
  'Calendar',
  'Carousel',
  'Chart',
  'Color picker',
  'Command',
  'Composer',
  'Context',
  'Date picker',
  'Editor',
  'File upload',
  'Kanban',
  'Pillbox',
  'Popover',
  'Slider',
  'Tabs',
  'Time picker',
  'Timeline',
]
