import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf8').replace(/\s+/g, ' ')

describe('Shared card and button system', () => {
  it('gives every enabled button and CTA a pointer cursor and hover feedback', () => {
    expect(css).toContain('button:not(:disabled), :is(a, button)[role="button"]:not([aria-disabled="true"]) { cursor: pointer; }')
    expect(css).toContain(':is(button, a[href]):not(:disabled):not([aria-disabled="true"]):hover { filter: brightness(1.05); }')
    expect(css).toContain('.catalog-page.catalog-page.catalog-page :is(a, button) { cursor: pointer;')
    expect(css).toContain('.public-shell :is(a, button) { cursor: pointer;')
    expect(css).toContain('.dashboard-light button:not(:disabled), .dashboard-light :is(a, button)[role="button"]:not([aria-disabled="true"]) { cursor: pointer !important; }')
  })

  it('renders student event cards as light dashboard cards with readable status text', () => {
    expect(css).toContain('.dashboard-light :is(main, section, article, div)[class~="bg-navy-900/70"]')
    expect(css).toContain('.dashboard-light [class~="bg-slate-800"]:not([style*="width"])')
    expect(css).toContain('.dashboard-light [class~="border-slate-800"] { border-color: var(--dashboard-line) !important; }')
    expect(css).toContain('.dashboard-light [class~="text-emerald-300"]')
    expect(css).toContain('.dashboard-light [class~="text-amber-300"]')
    expect(css).toContain('.dashboard-light [class~="text-rose-300"]')
  })

  it('uses AdminLTE 4-inspired shell tokens for the control bar and KPI cards', () => {
    expect(css).toContain('.dashboard-light .dashboard-topbar::before')
    expect(css).toContain('.dashboard-light .dashboard-page-heading nav[aria-label="Breadcrumb"]')
    expect(css).toContain('.dashboard-light .small-box[class*="from-blue"]')
    expect(css).toContain('.dashboard-light .small-box-icon')
    expect(css).toContain('.dashboard-light .adminlte-card-title svg')
  })

  it('rounds dashboard hero and page-heading corners without changing their readable surfaces', () => {
    expect(css).toMatch(/\.dashboard-light \.dashboard-hero \{[^}]*border-radius: 1\.5rem !important;/)
    expect(css).toMatch(/\.dashboard-light \.dashboard-page-heading \{[^}]*border-radius: 1\.5rem !important;/)
    expect(css).toContain('.dashboard-light .dashboard-hero { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;')
    expect(css).toContain('.dashboard-light .dashboard-page-heading::before')
  })

  it('keeps lesson navigation prominent with readable text at rest and on hover', () => {
    expect(css).toContain('.dashboard-light .lesson-nav-btn:not(:disabled), .dashboard-light .lesson-nav-btn:not(:disabled) * {')
    expect(css).toMatch(/\.dashboard-light \.lesson-nav-btn:not\(:disabled\),[^}]*background-color: #16233f !important;[^}]*color: #ffffff !important;/)
    expect(css).toMatch(/\.dashboard-light \.lesson-nav-btn:not\(:disabled\):hover,[^}]*background-color: #92400e !important;[^}]*color: #ffffff !important;/)
    expect(css).toContain('.dashboard-light .lesson-nav-btn:disabled,')
  })

  it('neutralises every navy surface used by enrolled curriculum pills', () => {
    expect(css).toContain('[class~="bg-navy-950/70"]')
    expect(css).toContain('[class~="bg-navy-950/30"]')
    expect(css).toContain('[class~="bg-navy-950/60"]')
    expect(css).toContain('[class*="bg-navy"]')
  })

  it('keeps course level and preview islands readable on dark catalog imagery', () => {
    expect(css).toContain('.catalog-page.catalog-page.catalog-page .catalog-badge.catalog-level-badge {')
    expect(css).toContain('.catalog-page.catalog-page.catalog-page .catalog-badge.catalog-level-badge.is-beginner {')
    expect(css).toContain('.catalog-page.catalog-page.catalog-page .catalog-preview-surface.catalog-preview-surface,')
    expect(css).toContain('.dashboard-light .catalog-preview-surface.catalog-preview-surface')
  })

  it('enhances the logged-in account chip and shared dashboard details', () => {
    expect(css).toContain('.dashboard-light .dashboard-user-chip')
    expect(css).toContain('.dashboard-light .dashboard-user-presence')
    expect(css).toContain('.dashboard-light .dashboard-user-chip[aria-expanded="true"] .dashboard-user-chevron')
    expect(css).toContain('.dashboard-light .dashboard-badge::before')
    expect(css).toContain('.dashboard-light .dashboard-table tbody tr:hover td')
  })

  it('styles the notification bell and preference cards for light dashboards', () => {
    expect(css).toContain('.dashboard-light .dashboard-notification-btn > span')
    expect(css).toContain('.dashboard-light .dashboard-pref-row:hover')
    expect(css).toContain('.dashboard-light .dashboard-pref-row input[type="checkbox"]')
    expect(css).toContain('.dashboard-light .dashboard-pref-note')
    expect(css).toContain('.public-shell .landing-panel')
  })

  it('does not apply hover washes to cards at rest and gives cards a hover state', () => {
    expect(css).toContain('.dashboard-light [class~="bg-emerald-500/10"]')
    expect(css).toContain('.dashboard-light [class~="bg-amber-500/10"]')
    expect(css).toContain('.dashboard-light [class~="bg-rose-500/10"]')
    expect(css).toContain('.dashboard-light main :is(div, article, section)[class~="border"][class*="rounded-"][class*="p-"]:hover')
    expect(css).toContain('.catalog-page.catalog-page.catalog-page .catalog-card:hover, .catalog-page.catalog-page.catalog-page .catalog-card:focus-within')
    expect(css).toContain('.public-shell .landing-card:hover, .public-shell .landing-card:focus-within')
  })
})
