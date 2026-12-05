---
layout: component-docs
title: useHotkeys
outline: false
footer: false
---

## Parameters

<div class="component-api-table" role="region" aria-label="useHotkeys parameters" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>hotkeys</code></td>
        <td><code>MaybeRefOrGetter&lt;readonly Hotkey[]&gt;</code></td>
        <td>—</td>
        <td>Shortcut registrations. A plain array, a ref, or a getter all work; the list is read on each key press. Required.</td>
      </tr>
      <tr>
        <td><code>hotkeys[].keys</code></td>
        <td><code>string</code></td>
        <td>—</td>
        <td>A <code>"+"</code>-separated combo like <code>"mod+k"</code>, <code>"?"</code>, <code>"escape"</code>. Register a punctuation key that shift changes as the character it produces: <code>"?"</code>, not <code>"shift+/"</code>, because the final key is compared against <code>event.key</code>. <code>mod</code> is ⌘ on macOS and Ctrl elsewhere. Aliases: <code>esc</code>, <code>space</code>, <code>up</code>, <code>down</code>, <code>left</code>, <code>right</code>, <code>return</code>, and <code>plus</code> for a literal <code>+</code>. Without <code>shift</code> in the combo, the shift state is ignored, so a single letter does not care about case. On Apple platforms (macOS, and iPadOS or iOS with a hardware keyboard), where Option changes the typed character (Option+A types <code>"å"</code>), an <code>alt</code> combo with a letter, digit, punctuation or space key also matches that key at its US position, on every layout, when Option typed a dead key or a non-ASCII character; when Option types a plain ASCII character, the combo matches that character (a German Mac types <code>"@"</code> for Option+L, so it fires <code>"alt+@"</code>). On Apple platforms, name shifted punctuation as <code>"alt+shift+/"</code>, not <code>"alt+?"</code>.</td>
      </tr>
      <tr>
        <td><code>hotkeys[].onPress</code></td>
        <td><code>(event: KeyboardEvent) =&gt; void</code></td>
        <td>—</td>
        <td>Called when the combo matches, after <code>preventDefault()</code>.</td>
      </tr>
      <tr>
        <td><code>hotkeys[].allowInInputs</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>Lets the hotkey fire while typing in an input, textarea, select, or contenteditable region.</td>
      </tr>
      <tr>
        <td><code>hotkeys[].isDisabled</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>Temporarily disables this entry without removing the listener.</td>
      </tr>
    </tbody>
  </table>
</div>

## Returns

<div class="component-api-table" role="region" aria-label="useHotkeys return value" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>—</td>
        <td><code>void</code></td>
        <td>Nothing is returned. The window listener is removed when the component unmounts.</td>
      </tr>
    </tbody>
  </table>
</div>
