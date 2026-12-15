---
layout: component-docs
title: Timestamp
outline: false
footer: false
---

## Props

<div class="component-api-table" role="region" aria-label="Timestamp Props" tabindex="0">
  <table>
    <thead>
      <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>value</code></td>
        <td><code>string | number</code></td>
        <td>-</td>
        <td>An ISO instant, or unix seconds. Written to the <code>datetime</code> attribute.</td>
      </tr>
      <tr>
        <td><code>format</code></td>
        <td><code>TimestampFormat</code></td>
        <td><code>'auto'</code></td>
        <td><code>relative</code>, <code>relative_short</code>, <code>auto</code>, <code>date</code>, <code>date_long</code>, <code>date_weekday</code>, <code>date_time</code>, <code>time</code>, <code>system_date</code>, <code>system_date_time</code>, <code>system_time</code>, or <code>unix_seconds</code>. Date-bearing formats write the date in the provider's <code>calendar</code>; <code>system_*</code> and <code>unix_seconds</code> stay Gregorian ISO or plain numbers in every calendar.</td>
      </tr>
      <tr>
        <td><code>autoThreshold</code></td>
        <td><code>number</code></td>
        <td><code>604800</code></td>
        <td>Seconds before <code>auto</code> switches from a relative phrase to <code>date_time</code>.</td>
      </tr>
      <tr>
        <td><code>hasTooltip</code></td>
        <td><code>boolean</code></td>
        <td><code>true</code></td>
        <td>Shows a card with a copyable absolute time on hover or keyboard focus. <code>tooltipEntries</code> replaces the default lines.</td>
      </tr>
      <tr>
        <td><code>tooltipEntries</code></td>
        <td><code>TimestampTooltipEntry[]</code></td>
        <td>-</td>
        <td>Each entry picks a format, an optional <code>timezoneID</code>, and an optional label. An entry without a <code>timezoneID</code> follows the <code>timezoneID</code> prop, or the viewer's zone when that is not set; <code>'local'</code> always means the viewer's zone.</td>
      </tr>
      <tr>
        <td><code>timezoneID</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>IANA zone the absolute formats are written in, such as <code>'UTC'</code>. Omit it, or pass <code>'local'</code>, for the viewer's own zone. A named zone gives the same text on the server and in the browser. Relative formats ignore it, and a <code>tooltipEntries</code> row without its own <code>timezoneID</code> follows it.</td>
      </tr>
      <tr>
        <td><code>isTimezoneShown</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>Appends a short zone name to <code>date_time</code> and <code>time</code>.</td>
      </tr>
      <tr>
        <td><code>isLive</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>Refreshes a relative reading. The interval lengthens as the instant gets older.</td>
      </tr>
      <tr>
        <td><code>type</code></td>
        <td><code>TextType</code></td>
        <td><code>'supporting'</code></td>
        <td>Typography role passed to <code>Text</code>.</td>
      </tr>
      <tr>
        <td><code>size</code></td>
        <td><code>TextSize</code></td>
        <td>-</td>
        <td>Optional size override.</td>
      </tr>
      <tr>
        <td><code>color</code></td>
        <td><code>TextColor | 'disabled'</code></td>
        <td><code>'secondary'</code></td>
        <td><code>disabled</code> is painted by this component. The other names are text colors.</td>
      </tr>
      <tr>
        <td><code>weight</code></td>
        <td><code>TextWeight</code></td>
        <td>-</td>
        <td>Optional weight override.</td>
      </tr>
      <tr>
        <td><code>href</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>Makes the timestamp a link, such as a comment's permalink. The link renders through the shared link component (<code>as</code>, else the <code>LinkProvider</code> component, else <code>&lt;a&gt;</code>), keeps the timestamp's color, and underlines on hover on hover-capable pointers. It takes the tab stop and is the hover card's trigger: hover and keyboard focus open the card, and a tap on touch follows the link. A destination the navigation rule rejects renders no link.</td>
      </tr>
      <tr>
        <td><code>as</code></td>
        <td><code>string | Component</code></td>
        <td>-</td>
        <td>Link component for <code>href</code>, such as a router link. Receives <code>href</code> and <code>to</code>, and wins over the <code>LinkProvider</code> component. Applies only with <code>href</code>.</td>
      </tr>
      <tr>
        <td><code>target</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>The link's <code>target</code>. <code>'_blank'</code> adds <code>noopener noreferrer</code> to <code>rel</code>, as Link does. Applies only with <code>href</code>.</td>
      </tr>
      <tr>
        <td><code>rel</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>The link's <code>rel</code>. Applies only with <code>href</code>.</td>
      </tr>
    </tbody>
  </table>
</div>

An unknown <code>timezoneID</code>, on the prop or in an entry, warns in the console and falls back to the local zone.

Attributes and event listeners you put on <code>Timestamp</code>, <code>click</code> included, land on the <code>&lt;time&gt;</code> element, also when <code>href</code> makes it a link. Your own <code>aria-label</code> and <code>tabindex</code> replace the ones the component would add.

## Theming

The visible text uses the text tokens for the chosen color. <code>disabled</code> uses <code>--astryx-color-text-disabled</code>. The hover card is the shared <code>HoverCard</code>.
