---
layout: component-docs
title: 单选列表
outline: false
footer: false
---

## RadioList 属性

<div class="component-api-table" role="region" aria-label="RadioList 属性" tabindex="0">
<table><thead><tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead><tbody>
<tr><td><code>v-model</code></td><td><code>string | number | null</code></td><td>—</td><td>必填。当前选中的值；开启 <code>isClearable</code> 清空后为 <code>null</code>。</td></tr>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>必填。这一组的无障碍名称。</td></tr>
<tr><td><code>options</code></td><td><code>RadioOption[]</code></td><td>—</td><td>纯文本选项。行尾需要内容时改用子项。</td></tr>
<tr><td><code>orientation</code></td><td><code>'vertical' | 'horizontal'</code></td><td><code>'vertical'</code></td><td>纵向排列，或排成一行。</td></tr>
<tr><td><code>size</code></td><td><code>'sm' | 'md'</code></td><td><code>'md'</code></td><td>指示器尺寸，20px 或 24px。单独的 Radio 仍是 18px。</td></tr>
<tr><td><code>description</code></td><td><code>string</code></td><td>—</td><td>组标签下的说明。</td></tr>
<tr><td><code>status</code></td><td><code>FieldStatusInput</code></td><td>—</td><td>错误、警告或成功。</td></tr>
<tr><td><code>statusVariant</code></td><td><code>'attached' | 'detached' | 'tooltip'</code></td><td><code>'detached'</code></td><td>状态消息的位置。</td></tr>
<tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>禁用整组。各个单选项带 <code>aria-disabled</code> 保持可聚焦，键盘用户仍能进入这一组，但选不中；整组脱离表单提交，全部禁用时不阻塞必填校验。</td></tr>
<tr><td><code>disabledMessage</code></td><td><code>string</code></td><td>—</td><td>整组被禁用的原因。和 <code>isDisabled</code> 一起用时，悬停或键盘聚焦会显示这段提示，并用它描述每个单选项。</td></tr>
<tr><td><code>isClearable</code></td><td><code>boolean</code></td><td><code>false</code></td><td>再次点击、轻触或按 Space 激活已选中项时清空为 <code>null</code>。方向键、Enter 与获焦不会清空。</td></tr>
<tr><td><code>isRequired</code></td><td><code>boolean</code></td><td><code>false</code></td><td>标记为必填。</td></tr>
<tr><td><code>containerClass</code></td><td><code>string</code></td><td>—</td><td>加到字段外壳上的 class。横向标签的表单里没有外壳，这时不生效。</td></tr>
<tr><td><code>containerStyle</code></td><td><code>StyleValue</code></td><td>—</td><td>加到字段外壳上的行内样式。</td></tr>
<tr><td><code>controlClass</code></td><td><code>string</code></td><td>—</td><td>加到单选组（<code>role="radiogroup"</code>）上的 class。</td></tr>
<tr><td><code>controlStyle</code></td><td><code>StyleValue</code></td><td>—</td><td>加到单选组上的行内样式。</td></tr>
</tbody></table>
</div>

## RadioListItem 属性

<div class="component-api-table" role="region" aria-label="RadioListItem 属性" tabindex="0">
<table><thead><tr><th>名称</th><th>类型</th><th>默认值</th><th>说明</th></tr></thead><tbody>
<tr><td><code>value</code></td><td><code>string | number</code></td><td>—</td><td>必填。选中后提交的值。</td></tr>
<tr><td><code>label</code></td><td><code>string</code></td><td>—</td><td>必填。行标题。需要链接等富内容时用 <code>label</code> 插槽，点链接不会选中这一行。</td></tr>
<tr><td><code>description</code></td><td><code>string</code></td><td>—</td><td>标题下的说明。富内容用 <code>description</code> 插槽。</td></tr>
<tr><td><code>isDisabled</code></td><td><code>boolean</code></td><td><code>false</code></td><td>禁用这一行。通过 <code>aria-disabled="true"</code> 保持可聚焦但不可选中；若当前选中项被禁用，整组脱离表单不提交其值。</td></tr>
</tbody></table>
</div>

`end` 插槽画在标题后面。纵向列表里它靠行的尾端对齐。
