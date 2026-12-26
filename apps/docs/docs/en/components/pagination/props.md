---
layout: component-docs
title: Pagination
outline: false
footer: false
---

## Pagination Props

<div class="component-api-table" role="region" aria-label="Pagination Props" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>page</code></td><td><code>number</code></td><td><code>1</code></td><td>Current page, starting at 1.</td></tr>
      <tr><td><code>pageSize</code></td><td><code>number</code></td><td><code>10</code></td><td>Items per page.</td></tr>
      <tr><td><code>total</code></td><td><code>number</code></td><td><code>0</code></td><td>Total number of items. Used to calculate the page count when <code>totalPages</code> is not given.</td></tr>
      <tr><td><code>totalItems</code></td><td><code>number</code></td><td>—</td><td>Total number of items, the original name for <code>total</code>. Wins over <code>total</code>. Used to calculate the page count when <code>totalPages</code> is not given; with both, it is only the count the total shows.</td></tr>
      <tr><td><code>totalPages</code></td><td><code>number</code></td><td>—</td><td>Total number of pages. Use it when you know the page count but not the item count, as with dots. Takes precedence over <code>totalItems</code> and <code>total</code> if both are given.</td></tr>
      <tr><td><code>label</code></td><td><code>string</code></td><td><code>Pagination</code> / <code>分页</code></td><td>Accessible name of the navigation landmark.</td></tr>
      <tr><td><code>showSizeChanger</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows the page-size selector.</td></tr>
      <tr><td><code>pageSizeOptions</code></td><td><code>number[]</code></td><td><code>[10, 20, 50, 100]</code></td><td>Page-size choices.</td></tr>
      <tr><td><code>showTotal</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows the total count.</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Disables the control.</td></tr>
      <tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Older name of <code>isDisabled</code>. Either one disables the control.</td></tr>
      <tr><td><code>prevLabel</code></td><td><code>string</code></td><td><code>Previous</code> / <code>上一页</code></td><td>Previous-page label. English by default; Chinese when <code>zh-CN</code> is provided.</td></tr>
      <tr><td><code>nextLabel</code></td><td><code>string</code></td><td><code>Next</code> / <code>下一页</code></td><td>Next-page label. English by default; Chinese when <code>zh-CN</code> is provided.</td></tr>
      <tr><td><code>pageSizeLabel</code></td><td><code>string</code></td><td><code>Per page</code> / <code>每页</code></td><td>Label for the page-size selector. English by default; Chinese when <code>zh-CN</code> is provided.</td></tr>
      <tr><td><code>variant</code></td><td><code>'pages' | 'count' | 'compact' | 'dots' | 'input' | 'none'</code></td><td><code>'pages'</code></td><td>Middle of the control. <code>dots</code> shows dot indicators (arrow keys select the page they land on; inside a Toolbar's row they only move focus while Space, Enter, or click selects, and the Tab stop stays on the current page). <code>input</code> is an editable page field (a whole-number <code>NumberInput</code>: a page past the last clamps to it, and a rejected entry stays in the box with its message on the status icon); the <code>compact</code> readout can add first/last buttons with <code>hasFirstLast</code>.</td></tr>
      <tr><td><code>getPageHref</code></td><td><code>(page: number, pageSize?: number) =&gt; string</code></td><td>—</td><td>Returns the URL of a page. The page number, previous, next, first and last controls then render as links to it, so a page opens in a new tab, its address can be copied, and it works before scripts load. <code>change</code> still fires on a plain click: use it for state or analytics and do not navigate in it, because the link navigates. A click that opens elsewhere (a modifier key, a middle click, a <code>target</code> other than this tab) changes no page here. <code>pageSize</code> is passed only when you set <code>pageSize</code> or <code>pageSizeOptions</code>. The dots, the page field and the size selector are not links. For a page-size choice, navigate in <code>pageSizeChange</code> to page 1 with the new size. An address the navigation rule rejects is not written to <code>href</code> and that control changes no page.</td></tr>
      <tr><td><code>as</code></td><td><code>NavLinkComponent</code></td><td>—</td><td>Link component for the links <code>getPageHref</code> makes, for example a router link. Overrides the <code>LinkProvider</code> default.</td></tr>
      <tr><td><code>siblingCount</code></td><td><code>number</code></td><td><code>1</code></td><td>How many page buttons sit on each side of the current page. Narrow containers drop another step.</td></tr>
      <tr><td><code>step</code></td><td><code>number</code></td><td><code>1</code></td><td>How many pages previous and next move.</td></tr>
      <tr><td><code>hasMore</code></td><td><code>boolean</code></td><td>—</td><td>Whether another page exists when the total is unknown. A <code>total</code> above 0 wins.</td></tr>
      <tr><td><code>pageLabel</code></td><td><code>string</code></td><td><code>Page</code> / <code>页</code></td><td>Noun in front of the <code>input</code> field.</td></tr>
      <tr><td><code>hasFirstLast</code></td><td><code>boolean</code></td><td><code>true</code> for <code>input</code>; <code>false</code> for <code>compact</code></td><td>Shows buttons that jump to the first and last page. Shown in the <code>input</code> variant unless <code>false</code>, and in the <code>compact</code> variant only when <code>true</code>; other variants ignore it. Both are omitted when the page count is unknown.</td></tr>
      <tr><td><code>changeAction</code></td><td><code>(page: number) =&gt; void | Promise&lt;void&gt;</code></td><td>—</td><td>Runs after the page is committed. The control stays busy until it settles, and a failure does not roll the page back.</td></tr>
    </tbody>
  </table>
</div>

## Pagination events

<div class="component-api-table" role="region" aria-label="Pagination events" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Payload</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>update:page</code></td><td><code>page: number</code></td><td>Emitted when the page changes.</td></tr>
      <tr><td><code>update:pageSize</code></td><td><code>pageSize: number</code></td><td>Emitted when the page size changes.</td></tr>
      <tr><td><code>pageSizeChange</code></td><td><code>pageSize: number</code></td><td>Emitted when the page size changes, before the page returns to the first one.</td></tr>
      <tr><td><code>change</code></td><td><code>page: number, pageSize: number</code></td><td>Emitted when the page or page size changes.</td></tr>
    </tbody>
  </table>
</div>

## Pagination slots

<div class="component-api-table" role="region" aria-label="Pagination slots" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Props</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>total</code></td><td><code>{ total, from, to }</code></td><td>Custom total label.</td></tr>
    </tbody>
  </table>
</div>

## Theme

The first and last controls in the row carry `data-first="first"` and `data-last="last"` on their `pagination-button` target. A theme that joins the controls into one strip can round the outer corners on those two: `components: { 'pagination-button': { 'first:first': { borderStartStartRadius: '8px' } } }`.
