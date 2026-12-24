---
layout: component-docs
title: Text Area
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="Props list" tabindex="0">
<table><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>
<tr><td><code>v-model</code></td><td><code>string</code></td><td>—</td><td>Required. Text content.</td></tr>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>Required. Field name.</td></tr>
<tr><td><code>id</code></td><td><code>string</code></td><td>—</td><td>Prefix for associated IDs. Auto-generated when omitted.</td></tr>
<tr><td><code>size</code></td><td><code>&#x27;sm&#x27; | &#x27;md&#x27; | &#x27;lg&#x27;</code></td><td>md</td><td>Text area height.</td></tr>
<tr><td><code>rows</code></td><td><code>number</code></td><td>—</td><td>Native textarea rows.</td></tr>
<tr><td><code>cols</code></td><td><code>number</code></td><td>—</td><td>Native textarea cols.</td></tr>
<tr><td><code>minlength</code></td><td><code>number | string</code></td><td>—</td><td>Native textarea minlength.</td></tr>
<tr><td><code>maxlength</code></td><td><code>number | string</code></td><td>—</td><td>Visible-character limit. One emoji counts as one. Typing past it stays allowed; a counter sits at the bottom end corner beneath the text (following writing direction), turns red when exceeded, and screen readers hear the remaining count once when entering the last 20% and the overage once when passing the limit. It is not written to the native maxlength attribute.</td></tr>
<tr><td><code>htmlMaxLength</code></td><td><code>number</code></td><td>—</td><td>Native <code>maxlength</code>: the browser stops typing past this many UTF-16 code units (an emoji can take two or more). Separate from <code>maxlength</code>, the soft counter of visible characters: it neither shows nor changes the counter, and the component adds no truncation of its own.</td></tr>
<tr><td><code>wrap</code></td><td><code>&#x27;soft&#x27; | &#x27;hard&#x27;</code></td><td>soft</td><td>Native textarea wrap.</td></tr>
<tr><td><code>resize</code></td><td><code>&#x27;none&#x27; | &#x27;both&#x27; | &#x27;horizontal&#x27; | &#x27;vertical&#x27;</code></td><td>vertical</td><td>Native textarea resize. Vertical dragging is enabled by default.</td></tr>
<tr><td><code>autoComplete</code></td><td><code>string</code></td><td>—</td><td>Native textarea autocomplete token, such as <code>off</code> or <code>email</code>. Forwarded unchanged; the controlled value is not affected.</td></tr>
<tr><td><code>hasSpellCheck</code></td><td><code>boolean</code></td><td>true</td><td>Turns the browser spell checker on or off for the textarea.</td></tr>
<tr><td><code>enterKeyHint</code></td><td><code>&#x27;enter&#x27; | &#x27;done&#x27; | &#x27;go&#x27; | &#x27;next&#x27; | &#x27;previous&#x27; | &#x27;search&#x27; | &#x27;send&#x27;</code></td><td>—</td><td>What the Return key of a touch keyboard says (native <code>enterkeyhint</code>).</td></tr>
<tr><td><code>inputMode</code></td><td><code>&#x27;none&#x27; | &#x27;text&#x27; | &#x27;tel&#x27; | &#x27;url&#x27; | &#x27;email&#x27; | &#x27;numeric&#x27; | &#x27;decimal&#x27; | &#x27;search&#x27;</code></td><td>—</td><td>Which touch keyboard the field asks for (native <code>inputmode</code>).</td></tr>
<tr><td><code>autoCapitalize</code></td><td><code>&#x27;off&#x27; | &#x27;none&#x27; | &#x27;on&#x27; | &#x27;sentences&#x27; | &#x27;words&#x27; | &#x27;characters&#x27;</code></td><td>—</td><td>When a touch keyboard capitalizes as you type (native <code>autocapitalize</code>).</td></tr>
<tr><td><code>hasAutoCorrect</code></td><td><code>boolean</code></td><td>—</td><td>Whether a touch keyboard corrects words as you type (native <code>autocorrect</code>).</td></tr>
<tr><td><code>startIcon</code></td><td><code>IconName | Component</code></td><td>—</td><td>Decorative leading icon: a built-in meaning such as <code>'search'</code>, or an icon component.</td></tr>
<tr><td><code>placeholder</code></td><td><code>string</code></td><td>—</td><td>Placeholder text.</td></tr>
<tr><td><code>description</code></td><td><code>string</code></td><td>—</td><td>Description below the label.</td></tr>
<tr><td><code>isLabelHidden</code></td><td><code>boolean</code></td><td>false</td><td>Hide the visual label. Keep the accessible name.</td></tr>
<tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td>false</td><td>Prevent edits. It stays in the tab order with <code>aria-disabled</code>, runs no caller handler except focus and blur, and does not submit the form value.</td></tr>
<tr><td><code>disabledMessage</code></td><td><code>string</code></td><td>—</td><td>Reason for disabling. The disabled text area stays focusable when provided.</td></tr>
<tr><td><code>isReadOnly</code></td><td><code>boolean</code></td><td>false</td><td>Prevent edits. Include the value in form submission.</td></tr>
<tr><td><code>isRequired</code></td><td><code>boolean</code></td><td>false</td><td>Show a required description. Does not run native required validation.</td></tr>
<tr><td><code>isOptional</code></td><td><code>boolean</code></td><td>false</td><td>Show an optional description. Takes precedence over isRequired.</td></tr>
<tr><td><code>requiredLabel</code></td><td><code>string</code></td><td>Required</td><td>Required description text.</td></tr>
<tr><td><code>optionalLabel</code></td><td><code>string</code></td><td>Optional</td><td>Optional description text.</td></tr>
<tr><td><code>width</code></td><td><code>number | string</code></td><td>—</td><td>Width of the whole field. Numbers are treated as px.</td></tr>
<tr><td><code>htmlName</code></td><td><code>string</code></td><td>—</td><td>Native textarea name.</td></tr>
<tr><td><code>form</code></td><td><code>string</code></td><td>—</td><td>ID of the associated form.</td></tr>
<tr><td><code>status</code></td><td><code>FieldStatusInput</code></td><td>—</td><td>Error, warning, or success status.</td></tr>
<tr><td><code>statusVariant</code></td><td><code>&#x27;attached&#x27; | &#x27;detached&#x27; | &#x27;tooltip&#x27;</code></td><td>detached</td><td>How the status message is displayed. Text area defaults to below the control.</td></tr>
<tr><td><code>changeAction</code></td><td><code>(value: string, event) =&gt; void | Promise&lt;void&gt;</code></td><td>—</td><td>Action to run after content changes, unless the <code>change</code> event calls <code>preventDefault()</code>.</td></tr>
<tr><td><code>isLoading</code></td><td><code>boolean</code></td><td>false</td><td>Show a loading indicator.</td></tr>
<tr><td><code>hasClear</code></td><td><code>boolean</code></td><td>false</td><td>Show a clear button.</td></tr>
<tr><td><code>hasAutoFocus</code></td><td><code>boolean</code></td><td>false</td><td>Focus on mount.</td></tr>
<tr><td><code>clearLabel</code></td><td><code>string</code></td><td>—</td><td>Accessible name of the clear button. It includes the field label by default. The tooltip only says “Clear”.</td></tr>
<tr><td><code>containerClass</code></td><td><code>string | object | array</code></td><td>—</td><td>Class for the field container. Has no effect, and warns in development, inside InputGroup and in a horizontal-labels FormLayout.</td></tr>
<tr><td><code>containerStyle</code></td><td><code>StyleValue</code></td><td>—</td><td>Inline style for the field container.</td></tr>
<tr><td><code>controlClass</code></td><td><code>string | object | array</code></td><td>—</td><td>Class for the text area box. A class written on the component lands here too, with no warning.</td></tr>
<tr><td><code>controlStyle</code></td><td><code>StyleValue</code></td><td>—</td><td>Inline style for the text area box. A style written on the component lands here too.</td></tr>
<tr><td><code>loadingLabel</code></td><td><code>string</code></td><td>Loading</td><td>Accessible label for the loading indicator.</td></tr>
<tr><td><code>labelIcon</code></td><td><code>Component</code></td><td>—</td><td>Decorative icon before the label.</td></tr>
<tr><td><code>labelTooltip</code></td><td><code>string</code></td><td>—</td><td>Info tooltip beside the label.</td></tr>
</tbody></table>
</div>

## Events

- `update:modelValue(value)`：update text content.
- `change(value, event)`：fired when content changes.
- `clear(event)`：fired when the clear button is clicked.
- `enter(event)`：fired on Enter. Shift + Enter does not fire it.
- `keydown(event)`：fired on any key press.
- `actionError(error, value, event)`：fired when changeAction throws.

When content changes, `update:modelValue` and `change` fire before `changeAction`.
Cancelling the `change` event prevents `changeAction` from running.

## Native attributes

- `class`, `style`, and other attributes are applied to the field wrapper.
- `aria-labelledby` and `aria-describedby` are merged into the native textarea.
- `focus`, `blur` and `paste` listeners land on the native textarea.
- The component manages `disabled`, `readonly`, `spellcheck`, and `aria-invalid`.
- The `icon` slot shows a decorative icon on the left.
- The `end` slot shows extra content on the right.
- The `labelIcon` slot replaces the icon before the label.

## Theming

```css
.my-text-area {
  --astryx-text-area-min-height-md: 120px;
}
```

- `--astryx-text-area-min-height-sm`: minimum height for the sm size.
- `--astryx-text-area-min-height-md`: minimum height for the md size.
- `--astryx-text-area-min-height-lg`: minimum height for the lg size.

Other color and border variables are shared with TextInput. Neutral adapts to light and dark modes.
