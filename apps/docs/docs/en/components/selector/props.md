---
layout: component-docs
title: Selector
outline: false
footer: false
---

## Selector Props

<div class="component-api-table" role="region" aria-label="Selector Props" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>modelValue</code></td><td><code>string | number | null</code></td><td><code>null</code></td><td>Selected value.</td></tr>
      <tr><td><code>options</code></td><td><code>SelectorEntry[]</code></td><td>Required</td><td>Options: <code>SelectorOption</code> objects, strings, or <code>{ type: 'section', title, options }</code> groups. An <code>action</code> on any item latches the popup into a two-column grid. Activating the action does not change the selection.</td></tr>
      <tr><td><code>placeholder</code></td><td><code>string</code></td><td><code>Select…</code> / <code>请选择</code></td><td>Placeholder text. English by default; Chinese when <code>zh-CN</code> is provided.</td></tr>
      <tr><td><code>searchable</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Whether to support search.</td></tr>
      <tr><td><code>clearable</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Whether clearable.</td></tr>
      <tr><td><code>hasClear</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows a clear button when a value is selected. The clear also passes <code>null</code> to <code>change</code>. A keyboard clear returns focus to the trigger; a pointer press leaves focus where it was. <code>clearable</code> is the older name; either one turns it on.</td></tr>
      <tr><td><code>disabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Whether disabled.</td></tr>
      <tr><td><code>disabledMessage</code></td><td><code>string</code></td><td>—</td><td>Why the field is disabled. With <code>disabled</code>, hovering or keyboard focus shows a tooltip and the trigger stays focusable through <code>aria-disabled</code>; it still cannot open the list. Do not wrap a disabled selector in a tooltip: it would swallow the hover. <code>disabledReason</code> is the older name.</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>'md'</code></td><td>Size.</td></tr>
      <tr><td><code>presentation</code></td><td><code>'popover' | 'bottom-sheet' | 'adaptive'</code></td><td><code>'popover'</code></td><td><code>popover</code> is the surface anchored to the trigger. <code>bottom-sheet</code> uses the BottomSheet on every screen. <code>adaptive</code> uses the BottomSheet on a compact touch screen: a coarse primary pointer, and a viewport narrower than the theme <code>md</code> breakpoint (768px by default) or shorter than 500px. The choice is made when the layer opens and held until its exit finishes, so turning the device while it is open does not swap it.</td></tr>
      <tr><td><code>variant</code></td><td><code>'input' | 'secondary' | 'ghost' | 'default'</code></td><td><code>'default'</code></td><td><code>input</code> and the older name <code>default</code> are the bordered field. <code>secondary</code> matches a secondary button. <code>ghost</code> is borderless. On the latter two, an attached status becomes detached.</td></tr>
      <tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Hides the label visually. The accessible name stays.</td></tr>
      <tr><td><code>containerClass</code> / <code>containerStyle</code></td><td><code>class</code> / <code>style</code></td><td>—</td><td>Styles for the field shell. They do not land on the trigger button.</td></tr>
      <tr><td><code>controlClass</code> / <code>controlStyle</code></td><td><code>class</code> / <code>style</code></td><td>—</td><td>Styles for the bordered box. A class or style on the component root lands here too.</td></tr>
      <tr><td><code>status</code></td><td><code>'default' | 'error' | 'warning' | 'success'</code></td><td><code>'default'</code></td><td>Status.</td></tr>
      <tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>Visible label. Without it, the placeholder is the hidden accessible name.</td></tr>
      <tr><td><code>description</code></td><td><code>string</code></td><td>—</td><td>Help text under the label.</td></tr>
      <tr><td><code>isReadOnly</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Read-only. The value stays, can be focused and submitted, and cannot be opened or cleared. It does not dim. Disabled wins when both are set.</td></tr>
      <tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Shows a spinner in the trigger. The empty state stays hidden until loading finishes.</td></tr>
      <tr><td><code>isOptional</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Marks the label as optional.</td></tr>
      <tr><td><code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Marks the label as required and sets aria-required.</td></tr>
      <tr><td><code>indicatorPosition</code></td><td><code>'start' | 'end'</code></td><td><code>'end'</code></td><td>Which edge of the option holds the selection mark. An unchosen check takes no space. After the theme maps that mark to a circle, an unchosen row draws the empty circle too.</td></tr>
      <tr><td><code>emptyText</code></td><td><code>string</code></td><td>No matches / 无匹配项</td><td>Shown when the catalog itself is empty.</td></tr>
      <tr><td><code>emptySearchText</code></td><td><code>string</code></td><td>No results found / 未找到结果</td><td>Shown when a search matches nothing.</td></tr>
      <tr><td><code>renderTrigger</code></td><td><code>(props: SelectorRenderTriggerProps) =&gt; VNodeChild</code></td><td>—</td><td>Renders your own control in place of the <code>Field</code> and built-in trigger. Spread the given props onto one element: it keeps the role, popup state, accessible name, focus return on close, and <code>name</code> form submission. <code>description</code>, status message, clear button, spinner, and chevron do not render, and <code>container*</code> / <code>control*</code> have no effect.</td></tr>
    </tbody>
  </table>
</div>

## Selector Emits

<div class="component-api-table" role="region" aria-label="Selector Emits" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Parameters</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>update:modelValue</code></td><td><code>value: string | number | null</code></td><td>Emitted when value changes.</td></tr>
      <tr><td><code>change</code></td><td><code>value: string | number | null</code></td><td>Emitted when value changes.</td></tr>
      <tr><td><code>search</code></td><td><code>query: string</code></td><td>Emitted when search input changes.</td></tr>
      <tr><td><code>click</code></td><td><code>event: MouseEvent</code></td><td>Emitted for a click on the trigger, before the list toggles. <code>preventDefault()</code> does not keep it closed.</td></tr>
      <tr><td><code>focus</code></td><td><code>event: FocusEvent</code></td><td>Emitted when the trigger takes focus.</td></tr>
      <tr><td><code>keydown</code></td><td><code>event: KeyboardEvent</code></td><td>Emitted for keys on the trigger that the built-in keyboard model leaves alone. Keys it handles and cancels are not emitted.</td></tr>
    </tbody>
  </table>
</div>

## Selector Slots

<div class="component-api-table" role="region" aria-label="Selector Slots" tabindex="0">
  <table>
    <thead><tr><th>Name</th><th>Parameters</th><th>Description</th></tr></thead>
    <tbody>
      <tr><td><code>trigger</code></td><td><code>SelectorRenderTriggerProps</code></td><td>Custom trigger slot, equivalent to <code>renderTrigger</code>. Spread the bindings onto the control element.</td></tr>
      <tr><td><code>selected</code></td><td><code>{ option: SelectorOption | null }</code></td><td>Customize selected item display.</td></tr>
      <tr><td><code>option</code></td><td><code>{ option: SelectorOption, isActive: boolean, isSelected: boolean }</code></td><td>Customize option display.</td></tr>
      <tr><td><code>empty</code></td><td>—</td><td>Customize empty state.</td></tr>
    </tbody>
  </table>
</div>
