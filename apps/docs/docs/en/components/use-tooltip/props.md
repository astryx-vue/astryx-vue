---
layout: component-docs
title: useTooltip
outline: false
footer: false
---

## Parameters

<div class="component-api-table" role="region" aria-label="useTooltip parameters" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>placement</code></td>
        <td><code>'above' | 'below' | 'start' | 'end' | MaybeRefOrGetter</code></td>
        <td><code>'above'</code></td>
        <td>Position relative to the trigger. Logical: <code>start</code> / <code>end</code> mirror under RTL. Flips when there is no room.</td>
      </tr>
      <tr>
        <td><code>alignment</code></td>
        <td><code>'start' | 'center' | 'end' | MaybeRefOrGetter</code></td>
        <td><code>'center'</code></td>
        <td>Alignment along the placement axis.</td>
      </tr>
      <tr>
        <td><code>delay</code></td>
        <td><code>number | MaybeRefOrGetter</code></td>
        <td><code>200</code></td>
        <td>Delay before showing on hover, in milliseconds. It starts when a mouse or pen first moves over the trigger, so a trigger that appears under a still pointer does not open.</td>
      </tr>
      <tr>
        <td><code>hideDelay</code></td>
        <td><code>number | MaybeRefOrGetter</code></td>
        <td><code>0</code></td>
        <td>Delay before hiding after the pointer or focus leaves, in milliseconds. <code>0</code> uses the internal 100 ms bridge instead.</td>
      </tr>
      <tr>
        <td><code>focusTrigger</code></td>
        <td><code>'auto' | 'always' | 'never' | MaybeRefOrGetter</code></td>
        <td><code>'auto'</code></td>
        <td>When focus opens the tooltip. <code>auto</code> decides when focus arrives: focus on the trigger itself counts, and focus inside it counts while the trigger is focusable. <code>always</code> counts any focus inside; <code>never</code> ignores focus.</td>
      </tr>
      <tr>
        <td><code>touchTrigger</code></td>
        <td><code>'auto' | 'tap' | 'none' | MaybeRefOrGetter</code></td>
        <td><code>'auto'</code></td>
        <td>What a tap does where there is no hover. <code>auto</code> opens on tap unless the trigger performs an action of its own (an aria-disabled control performs none, so its reason opens); <code>tap</code> always opens; <code>none</code> never opens on touch.</td>
      </tr>
      <tr>
        <td><code>clickTrigger</code></td>
        <td><code>'none' | 'toggle' | MaybeRefOrGetter</code></td>
        <td><code>'none'</code></td>
        <td>What a click on the trigger does. <code>none</code>: a press closes a showing preview and nothing pins it. <code>toggle</code>: makes the trigger your own button so a click pins the tooltip open and the next click closes it. Spread <code>triggerProps</code> on that button; it keeps its own accessible name, and hover and focus previews keep their behavior.</td>
      </tr>
      <tr>
        <td><code>isEnabled</code></td>
        <td><code>boolean | MaybeRefOrGetter</code></td>
        <td><code>true</code></td>
        <td>Whether hover and focus triggers are enabled.</td>
      </tr>
      <tr>
        <td><code>isOpen</code></td>
        <td><code>boolean | undefined | MaybeRefOrGetter</code></td>
        <td>—</td>
        <td>Controlled open state. <code>true</code> force-shows, <code>false</code> force-hides, <code>undefined</code> lets hover and focus manage visibility. With <code>false</code>, focus that would open the tooltip calls <code>onShow</code> and shows nothing.</td>
      </tr>
      <tr>
        <td><code>isDefaultOpen</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>Whether the tooltip is shown on mount.</td>
      </tr>
      <tr>
        <td><code>maxWidth</code></td>
        <td><code>SizeValue | MaybeRefOrGetter</code></td>
        <td><code>300</code></td>
        <td>Maximum width of the tooltip, padding included, before content wraps. Accepts a positive finite pixel number or an unsigned positive CSS length without an exponent (such as <code>'24rem'</code> or <code>'50vw'</code>). Invalid values (percentages, keywords, functions like <code>calc()</code>/<code>var()</code>, zero/negative, unitless strings, or unknown units) fall back to <code>300px</code>.</td>
      </tr>
      <tr>
        <td><code>onShow</code></td>
        <td><code>() =&gt; void</code></td>
        <td>—</td>
        <td>Called when the tooltip becomes visible.</td>
      </tr>
      <tr>
        <td><code>onHide</code></td>
        <td><code>() =&gt; void</code></td>
        <td>—</td>
        <td>Called when the tooltip is hidden.</td>
      </tr>
    </tbody>
  </table>
</div>

## Returns

<div class="component-api-table" role="region" aria-label="useTooltip returns" tabindex="0">
  <table>
    <thead>
      <tr><th>Field</th><th>Type</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>isOpen</code></td>
        <td><code>ComputedRef&lt;boolean&gt;</code></td>
        <td>Whether the tooltip is showing. A controlled <code>isOpen</code> wins over the hover state.</td>
      </tr>
      <tr>
        <td><code>triggerRef</code></td>
        <td><code>Ref&lt;HTMLElement | null&gt;</code></td>
        <td>Trigger element. Bind it with <code>:ref</code>; the hook attaches the handlers and the ARIA link.</td>
      </tr>
      <tr>
        <td><code>contentRef</code></td>
        <td><code>Ref&lt;HTMLElement | null&gt;</code></td>
        <td>Bubble container.</td>
      </tr>
      <tr>
        <td><code>id</code></td>
        <td><code>string</code></td>
        <td>Unique ID of the bubble.</td>
      </tr>
      <tr>
        <td><code>anchorId</code></td>
        <td><code>string</code></td>
        <td>CSS identifier for the anchor element, for advanced positioning cases.</td>
      </tr>
      <tr>
        <td><code>describedBy</code></td>
        <td><code>string</code></td>
        <td>ID to compose into <code>aria-describedby</code>. The hook already writes it onto <code>triggerRef</code>; it is here for hand-written ARIA.</td>
      </tr>
      <tr>
        <td><code>contentStyle</code></td>
        <td><code>ComputedRef&lt;CSSProperties&gt;</code></td>
        <td>Inline coordinates and resolved <code>maxWidth</code> for the bubble.</td>
      </tr>
      <tr>
        <td><code>resolvedPlacement</code></td>
        <td><code>ComputedRef&lt;'above' | 'below' | 'start' | 'end'&gt;</code></td>
        <td>Placement actually in effect, after flipping for available space.</td>
      </tr>
      <tr>
        <td><code>contentProps</code></td>
        <td><code>ComputedRef&lt;Record&lt;string, unknown&gt;&gt;</code></td>
        <td>Attributes for the bubble: <code>id</code>, <code>role="tooltip"</code>, and the pointer handlers that keep it open.</td>
      </tr>
      <tr>
        <td><code>triggerProps</code></td>
        <td><code>ComputedRef&lt;TooltipTriggerProps&gt;</code></td>
        <td>Props to spread on the trigger: <code>ref</code> and <code>aria-describedby</code>. With <code>clickTrigger: 'toggle'</code> while the tooltip is enabled, also <code>aria-expanded</code> (<code>true</code> while pinned) and the <code>onClick</code> that pins or closes it. On a non-button element it also adds <code>role="button"</code>, <code>tabindex="0"</code>, and Enter/Space activation. Compose your own <code>onClick</code>, <code>onKeydown</code>, or <code>aria-describedby</code> yourself.</td>
      </tr>
    </tbody>
  </table>
</div>
