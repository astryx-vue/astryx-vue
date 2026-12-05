---
layout: component-docs
title: Side Nav Collapse Button
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="SideNavCollapseButton props" tabindex="0">
<table><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>Accessible name of the icon-only button, used in both states. It is not shown as text. Left unset, the name follows the state: expand the sidebar or collapse the sidebar.</td></tr>
<tr><td><code>collapsible</code></td><td><code>SideNavControlledCollapsible</code></td><td>—</td><td>The same controlled <code>collapsible</code> config passed to <code>SideNav</code>, with all its keys (<code>isCollapsed</code> and <code>onCollapsedChange</code> are required; <code>defaultIsCollapsed</code>, <code>hasButton</code>, <code>buttonLabel</code> and <code>hotkey</code> are optional). Use it when the button sits outside the <code>SideNav</code>, where the sidebar's own collapse context cannot reach it, and pass the same object to the <code>SideNav</code>. It wins over <code>isCollapsed</code>.</td></tr>
<tr><td><code>isCollapsed</code></td><td><code>boolean</code></td><td>—</td><td>Controlled collapsed state, for a button placed outside a <code>SideNav</code>. Bind it with <code>v-model:is-collapsed</code> and give the same value to the <code>SideNav</code>, so the two agree.</td></tr>
<tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>'sm'</code> inside a <code>SideNav</code>, otherwise <code>'md'</code></td><td>Button size. The default follows the container.</td></tr>
</tbody></table>
</div>

The button renders as a ghost <code>Button</code>: an icon-only square at the resolved size, with the chevron in the button's icon slot. It reports the rail state with <code>aria-expanded</code>. Inside a <code>SideNav</code> it also names the rail with <code>aria-controls</code>; under its own <code>collapsible</code> config it does not know the rail and leaves <code>aria-controls</code> out.

## Events

- `update:isCollapsed(isCollapsed: boolean)`: fires when the button is clicked while `isCollapsed` is bound. Inside a `SideNav` the click goes to the sidebar's own toggle instead, and with `collapsible` the click calls `collapsible.onCollapsedChange`.

## Slots

- `default`: replaces the chevron icon. The button stays icon-only and keeps its name.
