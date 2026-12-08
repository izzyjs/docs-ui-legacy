// @ts-nocheck
/**
 * Safari Tab Navigation Investigation
 *
 * Tests whether interactive elements on the homepage are reachable via Tab
 * in WebKit (Safari engine). Run with: npx playwright test safari-tab-investigation.spec.ts --project=webkit
 */
import { test, expect } from '@playwright/test'

test.describe('Safari Tab Navigation Investigation', () => {
  test('all interactive elements should be reachable via Tab', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const reachableElements: string[] = []
    const skippedElements: string[] = []

    // List of interactive elements that should be reachable
    const expectedInteractive = [
      { selector: 'ui::button[href]', description: 'Browse components (hero CTA)' },
      { selector: 'ui::input.copyable', description: 'Copy to clipboard button' },
      { selector: 'ui-dropdown button', description: 'Dropdown trigger' },
      { selector: 'ui::button[variant="primary"]', description: 'Primary button' },
      { selector: 'ui::button[variant="outline"]', description: 'Outline button' },
      { selector: 'ui::button[variant="filled"]', description: 'Filled button' },
      { selector: 'ui::button[variant="ghost"]', description: 'Ghost button' },
      { selector: 'ui::button[variant="danger"]', description: 'Danger button' },
      { selector: 'ui-modal-trigger button', description: 'Modal trigger button' },
    ]

    // Press Tab up to 50 times and collect focused elements
    const maxTabs = 50
    for (let i = 0; i < maxTabs; i++) {
      await page.keyboard.press('Tab')

      const focusedElement = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null

        const tag = el.tagName.toLowerCase()
        const id = el.id ? `#${el.id}` : ''
        const classes = el.className && typeof el.className === 'string'
          ? `.${el.className.split(' ').slice(0, 2).join('.')}`
          : ''
        const text = el.textContent?.trim().slice(0, 30) || ''
        const role = el.getAttribute('role') || ''
        const tabindex = el.getAttribute('tabindex') || ''
        const isCustomElement = tag.includes('-')

        return {
          tag,
          id,
          classes,
          text,
          role,
          tabindex,
          isCustomElement,
          ariaLabel: el.getAttribute('aria-label') || '',
          outerHTML: el.outerHTML.slice(0, 200),
        }
      })

      if (focusedElement) {
        const desc = `${focusedElement.tag}${focusedElement.id}${focusedElement.classes} "${focusedElement.text}" [role=${focusedElement.role}, tabindex=${focusedElement.tabindex}]`
        reachableElements.push(desc)
      }
    }

    // Check which expected elements are reachable
    for (const expected of expectedInteractive) {
      const found = reachableElements.some(el =>
        el.includes(expected.description.toLowerCase()) ||
        el.includes(expected.selector.replace(/[>~\[\]="']/g, ''))
      )
      if (found) {
        console.log(`✅ REACHABLE: ${expected.description}`)
      } else {
        console.log(`❌ SKIPPED: ${expected.description}`)
        skippedElements.push(expected.description)
      }
    }

    console.log('\n--- All reachable elements ---')
    reachableElements.forEach((el, i) => console.log(`  ${i + 1}. ${el}`))

    console.log(`\n--- Summary ---`)
    console.log(`Total Tab presses: ${maxTabs}`)
    console.log(`Elements reached: ${reachableElements.length}`)
    console.log(`Expected but skipped: ${skippedElements.length}`)
    if (skippedElements.length > 0) {
      console.log(`Skipped: ${skippedElements.join(', ')}`)
    }

    // This test documents findings — it doesn't assert pass/fail
    // since we're investigating, not fixing yet
    expect(reachableElements.length).toBeGreaterThan(0)
  })

  test('check if popover attribute affects Tab order', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    // Find all elements with [popover] attribute
    const popoverInfo = await page.evaluate(() => {
      const popovers = document.querySelectorAll('[popover]')
      return Array.from(popovers).map(el => ({
        tag: el.tagName.toLowerCase(),
        popover: el.getAttribute('popover'),
        parent: el.parentElement?.tagName.toLowerCase(),
        siblings: el.parentElement
          ? Array.from(el.parentElement.children).map(c => c.tagName.toLowerCase())
          : [],
      }))
    })

    console.log('--- Popover elements found ---')
    popoverInfo.forEach(p => {
      console.log(`  <${p.tag} popover="${p.popover}"> inside <${p.parent}>`)
      console.log(`    Siblings: ${p.siblings.join(', ')}`)
    })

    // Check if any buttons are siblings of popover elements
    const buttonNearPopover = await page.evaluate(() => {
      const popovers = document.querySelectorAll('[popover]')
      const results: string[] = []

      popovers.forEach(popover => {
        const parent = popover.parentElement
        if (!parent) return

        const buttons = parent.querySelectorAll('button, a[href], [role="button"]')
        buttons.forEach(btn => {
          const tag = btn.tagName.toLowerCase()
          const text = btn.textContent?.trim().slice(0, 30) || ''
          results.push(`Button "${text}" (<${tag}>) is sibling of <${popover.tagName.toLowerCase()} [popover]>`)
        })
      })

      return results
    })

    console.log('\n--- Buttons near popovers ---')
    buttonNearPopover.forEach(r => console.log(`  ${r}`))

    expect(true).toBe(true) // Documentation test
  })

  test('check if custom elements affect focus order', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const customElementInfo = await page.evaluate(() => {
      const customElements = document.querySelectorAll('*')
      const results: { tag: string; tabindex: string; role: string }[] = []

      customElements.forEach(el => {
        const tag = el.tagName.toLowerCase()
        if (tag.includes('-')) {
          results.push({
            tag,
            tabindex: el.getAttribute('tabindex') || 'none',
            role: el.getAttribute('role') || 'none',
          })
        }
      })

      return results
    })

    console.log('--- Custom elements on page ---')
    const uniqueTags = [...new Set(customElementInfo.map(e => e.tag))]
    uniqueTags.forEach(tag => {
      const instances = customElementInfo.filter(e => e.tag === tag)
      const tabbable = instances.filter(e => e.tabindex !== 'none')
      console.log(`  <${tag}>: ${instances.length} instances, ${tabbable.length} with tabindex`)
    })

    expect(true).toBe(true) // Documentation test
  })
})
