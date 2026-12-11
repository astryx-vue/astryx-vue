---
layout: component-docs
title: Comment Pin
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="CommentPin Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>label</code></td><td><code>string</code></td><td>-</td><td>Required accessible action name and hover or focus tooltip. Include grouped or unread context when it changes the action's meaning.</td></tr>
      <tr><td><code>participants</code></td><td><code>readonly [CommentUser, ...CommentUser[]]</code></td><td>-</td><td>Non-empty participants, lead first. A single pin renders the first. A grouped pin renders distinct IDs as at most three circles: all of them when three or fewer, otherwise the first two plus an ellipsis. The pin reads each person's <code>id</code>, <code>name</code>, and optional <code>src</code>.</td></tr>
      <tr><td><code>size</code></td><td><code>'sm' | 'md' | 'lg'</code></td><td><code>'sm'</code></td><td>Pin height on the element-size scale: 28, 32, or 36px, with 20, 24, or 28px participant circles. Padding is equal on every side.</td></tr>
      <tr><td><code>threadCount</code></td><td><code>number</code></td><td><code>1</code></td><td>Total threads the pin stands for. Above one, the pin is grouped and shows the exact total. Invalid values fall back to 1.</td></tr>
      <tr><td><code>unreadCount</code></td><td><code>number</code></td><td><code>0</code></td><td>Threads with unread activity, capped to <code>threadCount</code>. Above zero, an accent dot ends the pin; the number is not shown. Invalid values are ignored.</td></tr>
      <tr><td><code>isHighlighted</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Draws the pin as the current annotation target with a 2px accent outline. Visual only: pass the open state of the area the pin opens.</td></tr>
      <tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>Blocks activation. The pin keeps its tab stop and exposes <code>aria-disabled</code>; only your focus and blur listeners still run.</td></tr>
    </tbody>
  </table>
</div>

`aria-expanded`, `aria-controls`, and other attributes land on the button.

## Events

<div class="component-api-table" role="region" aria-label="CommentPin Events" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Payload</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>click</code></td><td><code>MouseEvent</code></td><td>The pin was activated by a click, Enter, or Space. Open or close the area it annotates here. Not emitted while disabled.</td></tr>
    </tbody>
  </table>
</div>

## CommentUser

<div class="component-api-table" role="region" aria-label="CommentUser" tabindex="0">
  <table>
    <thead>
      <tr><th>Field</th><th>Type</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr><td><code>id</code></td><td><code>string</code></td><td>Stable identity. A grouped pin shows each ID once.</td></tr>
      <tr><td><code>name</code></td><td><code>string</code></td><td>Display name, also the avatar's initials.</td></tr>
      <tr><td><code>src</code></td><td><code>string</code></td><td>Optional avatar image.</td></tr>
      <tr><td><code>kind</code></td><td><code>'person' | 'agent'</code></td><td>Optional author kind, read by the Comments family. A pin draws every participant the same way.</td></tr>
      <tr><td><code>href</code></td><td><code>string</code></td><td>Optional profile link, read by the Comments family.</td></tr>
    </tbody>
  </table>
</div>
