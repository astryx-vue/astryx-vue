---
layout: component-docs
title: Date Range Input
outline: false
footer: false
---

## DateRangeInput Props

<div class="component-api-table" role="region" aria-label="DateRangeInput props" tabindex="0">
<table><thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>v-model</code></td><td><code>DateRange | null</code></td><td><code>null</code></td><td><code>{ start, end }</code> ISO date strings. Passing <code>Date</code> objects throws a development error that names the prop.</td></tr>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>Required accessible name.</td></tr>
<tr><td><code>presets</code></td><td><code>{ label, getRange }[]</code></td><td>—</td><td>Shortcut buttons. <code>getRange</code> returns a range. A preset with an end outside <code>min</code>, <code>max</code>, or the date constraints, or with a span out of bounds, is disabled. In the bottom sheet they form one sideways-scrolling row under the title; a chip only fills the sheet's range, and Apply writes it.</td></tr>
<tr><td><code>monthCount</code></td><td><code>number</code></td><td><code>2</code></td><td>How many months the popover shows.</td></tr>
<tr><td><code>numberOfMonths</code></td><td><code>1 | 2</code></td><td>—</td><td>Months side by side in the popover. This wins over monthCount. The bottom sheet lays out its own months.</td></tr>
<tr><td><code>presentation</code></td><td><code>'popover' | 'bottom-sheet' | 'adaptive-bottom-sheet'</code></td><td><code>'adaptive-bottom-sheet'</code></td><td>The surface that collects the range. <code>adaptive-bottom-sheet</code> opens a bottom sheet under a coarse primary pointer (a phone or a tablet, at any width) and the popover otherwise; <code>popover</code> keeps the popover on every device; <code>bottom-sheet</code> shows the sheet on every device. In the sheet two taps pick the range, Apply writes it to the field and closes the sheet, and closing without Apply keeps the value.</td></tr>
<tr><td><code>dateConstraints</code></td><td><code>Array&lt;(date: Date) =&gt; boolean&gt;</code></td><td>—</td><td>A day is disabled when any function returns false.</td></tr>
<tr><td><code>min</code> / <code>max</code></td><td><code>string</code></td><td>—</td><td>ISO dates that cannot be selected outside.</td></tr>
<tr><td><code>minRangeSpan</code></td><td><code>number</code></td><td><code>1</code></td><td>Shortest span in days, including both ends.</td></tr>
<tr><td><code>maxRangeSpan</code></td><td><code>number</code></td><td>—</td><td>Longest span in days, including both ends.</td></tr>
<tr><td><code>weekStartsOn</code></td><td><code>0-6 | 'sun' | 'mon' | ...</code></td><td>Sunday, Monday for zh-CN</td><td>First column of the calendar.</td></tr>
<tr><td><code>calendar</code></td><td><code>CalendarSystem</code></td><td>Follows the provider</td><td>Calendar system the months and the range text use. Falls back to the nearest <code>InternationalizationProvider</code>. The range is always Gregorian ISO dates. See <a href="/en/guide/calendars">Calendars</a>.</td></tr>
<tr><td><code>hasClear</code></td><td><code>boolean</code></td><td><code>true</code></td><td>Shows a clear button. Keyboard activation returns focus to the trigger without scrolling the page.</td></tr>
<tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Hides the label visually while keeping it accessible. <code>labelHidden</code> is the older name; either one hides it. Playground templates use <code>is-label-hidden</code>.</td></tr>
<tr><td><code>containerClass</code></td><td><code>string | object | array</code></td><td>—</td><td>Class for the field container. Has no effect, and warns in development, inside InputGroup and in a horizontal-labels FormLayout.</td></tr>
<tr><td><code>containerStyle</code></td><td><code>StyleValue</code></td><td>—</td><td>Inline style for the field container. Same targeting as containerClass.</td></tr>
<tr><td><code>controlClass</code></td><td><code>string | object | array</code></td><td>—</td><td>Class for the bordered control box. A class written on the component lands here too, not on the trigger button.</td></tr>
<tr><td><code>controlStyle</code></td><td><code>StyleValue</code></td><td>—</td><td>Inline style for the bordered control box.</td></tr>
<tr><td><code>placeholder</code></td><td><code>string</code></td><td><code>Select date range</code></td><td>Empty-state text. Follows the locale.</td></tr>
<tr><td><code>status</code></td><td><code>FieldStatusInput</code></td><td>—</td><td>Error, warning, or success.</td></tr>
<tr><td><code>statusVariant</code></td><td><code>'attached' | 'detached' | 'tooltip'</code></td><td><code>'attached'</code></td><td>Where the status message sits.</td></tr>
<tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Disables the field.</td></tr>
<tr><td><code>disabledMessage</code></td><td><code>string</code></td><td>—</td><td>Explains why the field is disabled. With <code>isDisabled</code>, the message shows in a tooltip on hover or keyboard focus and the trigger stays focusable with <code>aria-disabled</code>; the calendar still cannot open.</td></tr>
<tr><td><code>isLoading</code></td><td><code>boolean</code></td><td><code>false</code></td><td>The field cannot be edited while a change is saving.</td></tr>
<tr><td><code>changeAction</code></td><td><code>(value) =&gt; void | Promise&lt;void&gt;</code></td><td>—</td><td>Runs after the range is committed. A promise keeps the field busy.</td></tr>
<tr><td><code>isOptional</code></td><td><code>boolean</code></td><td>—</td><td>Marks the label as optional.</td></tr>
<tr><td><code>isRequired</code></td><td><code>boolean</code></td><td>—</td><td>Marks the field required.</td></tr>
<tr><td><code>labelTooltip</code></td><td><code>string</code></td><td>—</td><td>Hint shown from the info icon at the end of the label.</td></tr>
</tbody></table>
</div>
