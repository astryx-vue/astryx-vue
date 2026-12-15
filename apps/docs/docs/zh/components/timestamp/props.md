---
layout: component-docs
title: 时间戳
outline: false
footer: false
---

## 属性

<div class="component-api-table" role="region" aria-label="Timestamp 属性" tabindex="0">
  <table>
    <thead>
      <tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><code>value</code></td>
        <td><code>string | number</code></td>
        <td>-</td>
        <td>ISO 时刻，或按秒计的 unix 时间。会写到 <code>datetime</code>。</td>
      </tr>
      <tr>
        <td><code>format</code></td>
        <td><code>TimestampFormat</code></td>
        <td><code>'auto'</code></td>
        <td><code>relative</code>、<code>relative_short</code>、<code>auto</code>、<code>date</code>、<code>date_long</code>、<code>date_weekday</code>、<code>date_time</code>、<code>time</code>、<code>system_date</code>、<code>system_date_time</code>、<code>system_time</code> 或 <code>unix_seconds</code>。带日期的格式按 provider 的 <code>calendar</code> 写日期；<code>system_*</code> 和 <code>unix_seconds</code> 在任何历法下都写公历 ISO 或纯数字。</td>
      </tr>
      <tr>
        <td><code>autoThreshold</code></td>
        <td><code>number</code></td>
        <td><code>604800</code></td>
        <td><code>auto</code> 从相对时间换成 <code>date_time</code> 的秒数门槛。</td>
      </tr>
      <tr>
        <td><code>hasTooltip</code></td>
        <td><code>boolean</code></td>
        <td><code>true</code></td>
        <td>悬停或键盘聚焦时弹出卡片，里面是可复制的绝对时间。<code>tooltipEntries</code> 会替换默认行。</td>
      </tr>
      <tr>
        <td><code>tooltipEntries</code></td>
        <td><code>TimestampTooltipEntry[]</code></td>
        <td>-</td>
        <td>每一项选择一种格式、可选的 <code>timezoneID</code> 和可选标签。没写 <code>timezoneID</code> 的项跟随 <code>timezoneID</code> 属性，属性也没写就是观看者的时区；写 <code>'local'</code> 永远是观看者的时区。</td>
      </tr>
      <tr>
        <td><code>timezoneID</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>绝对格式所用的 IANA 时区，例如 <code>'UTC'</code>。不写或写 <code>'local'</code> 就是观看者自己的时区。写明时区后，服务端和浏览器写出同一段文字。相对格式不受它影响，<code>tooltipEntries</code> 里没写 <code>timezoneID</code> 的行跟随它。</td>
      </tr>
      <tr>
        <td><code>isTimezoneShown</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>在 <code>date_time</code> 和 <code>time</code> 后面加上短时区名。</td>
      </tr>
      <tr>
        <td><code>isLive</code></td>
        <td><code>boolean</code></td>
        <td><code>false</code></td>
        <td>刷新相对时间。间隔会随时刻变远而变长。</td>
      </tr>
      <tr>
        <td><code>type</code></td>
        <td><code>TextType</code></td>
        <td><code>'supporting'</code></td>
        <td>传给 <code>Text</code> 的排版角色。</td>
      </tr>
      <tr>
        <td><code>size</code></td>
        <td><code>TextSize</code></td>
        <td>-</td>
        <td>可选的字号覆盖。</td>
      </tr>
      <tr>
        <td><code>color</code></td>
        <td><code>TextColor | 'disabled'</code></td>
        <td><code>'secondary'</code></td>
        <td><code>disabled</code> 由本组件自己上色。其余名称是文字颜色。</td>
      </tr>
      <tr>
        <td><code>weight</code></td>
        <td><code>TextWeight</code></td>
        <td>-</td>
        <td>可选的字重覆盖。</td>
      </tr>
      <tr>
        <td><code>href</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>让时间戳变成链接，比如评论的永久链接。链接走共用的链接组件（<code>as</code>，其次 <code>LinkProvider</code> 给的组件，最后 <code>&lt;a&gt;</code>），沿用时间戳的颜色，在能悬停的指针下悬停时加下划线。它拿 Tab 停靠点，也是悬停卡片的触发器：悬停和键盘聚焦打开卡片，触屏轻点跟随链接。导航规则拒绝的地址不渲染链接。</td>
      </tr>
      <tr>
        <td><code>as</code></td>
        <td><code>string | Component</code></td>
        <td>-</td>
        <td><code>href</code> 用的链接组件，比如路由的链接。会收到 <code>href</code> 和 <code>to</code>，优先于 <code>LinkProvider</code> 给的组件。只在有 <code>href</code> 时生效。</td>
      </tr>
      <tr>
        <td><code>target</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>链接的 <code>target</code>。<code>'_blank'</code> 会给 <code>rel</code> 补上 <code>noopener noreferrer</code>，和 Link 一样。只在有 <code>href</code> 时生效。</td>
      </tr>
      <tr>
        <td><code>rel</code></td>
        <td><code>string</code></td>
        <td>-</td>
        <td>链接的 <code>rel</code>。只在有 <code>href</code> 时生效。</td>
      </tr>
    </tbody>
  </table>
</div>

不认识的 <code>timezoneID</code>（属性上或某一项里）会在控制台警告，并回退到本地时区。

写在 <code>Timestamp</code> 上的属性和事件监听（包括 <code>click</code>）会落到 <code>&lt;time&gt;</code> 元素上，有 <code>href</code> 变成链接时也一样。你自己写的 <code>aria-label</code> 和 <code>tabindex</code> 会替换组件原本要加的。

## 主题

可见文字使用所选颜色对应的文字 token。<code>disabled</code> 使用 <code>--astryx-color-text-disabled</code>。悬停卡片是共用的 <code>HoverCard</code>。
