// 读写自定义属性的值：找出 `var()` 引用、判断有没有 `light-dark()`，以及替换引用。
// 只扫描括号和字符串，不解析整套 CSS 语法；主题源码里的值都是这种简单形态。

const VAR_NAME = /^\s*(--[\w-]+)/

/** 在最外层逗号处切开参数列表；括号和字符串里的逗号不算。 */
function splitArguments(text) {
  const parts = []
  let depth = 0
  let quote = null
  let start = 0
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quote) {
      if (char === '\\')
        index += 1
      else if (char === quote)
        quote = null
    }
    else if (char === '"' || char === '\'') {
      quote = char
    }
    else if (char === '(') {
      depth += 1
    }
    else if (char === ')') {
      depth -= 1
    }
    else if (char === ',' && depth === 0) {
      parts.push(text.slice(start, index))
      start = index + 1
    }
  }
  parts.push(text.slice(start))
  return parts.map(part => part.replace(/\s+/g, ' ').trim().toLowerCase())
}

/**
 * 值里有没有两档不同的 `light-dark()`（函数名不分大小写）。两档写成同一个值的，
 * 降级后在哪个元素上解析都一样，不算依赖配色。
 */
export function switchesWithScheme(value) {
  const pattern = /light-dark\(/gi
  let match = pattern.exec(value)
  while (match) {
    const open = match.index + match[0].length - 1
    const end = closingParen(value, open)
    const [light, dark] = splitArguments(value.slice(open + 1, end))
    if (light !== dark || switchesWithScheme(light ?? ''))
      return true
    pattern.lastIndex = end + 1
    match = pattern.exec(value)
  }
  return false
}

/** 从 `open`（左括号的位置）开始，找到与它配对的右括号位置；跳过字符串里的括号。 */
function closingParen(value, open) {
  let depth = 0
  let quote = null
  for (let index = open; index < value.length; index += 1) {
    const char = value[index]
    if (quote) {
      if (char === '\\')
        index += 1
      else if (char === quote)
        quote = null
      continue
    }
    if (char === '"' || char === '\'') {
      quote = char
    }
    else if (char === '(') {
      depth += 1
    }
    else if (char === ')') {
      depth -= 1
      if (depth === 0)
        return index
    }
  }
  throw new Error(`括号没有配对：${value}`)
}

/**
 * 值里最外层的每个 `var()` 调用：引用的名字、调用的起止位置，以及名字后面
 * （逗号和回退值）在调用内部的起点。回退值里嵌套的 `var()` 不在这一层列出。
 */
export function varCalls(value) {
  const calls = []
  const pattern = /var\(/gi
  let match = pattern.exec(value)
  while (match) {
    const open = match.index + match[0].length - 1
    const end = closingParen(value, open)
    const name = VAR_NAME.exec(value.slice(open + 1, end))
    if (name) {
      calls.push({
        name: name[1],
        start: match.index,
        end: end + 1,
        restStart: open + 1 + name[0].length,
      })
    }
    pattern.lastIndex = end + 1
    match = pattern.exec(value)
  }
  return calls
}

/** 值里引用到的全部自定义属性名，包括回退值里嵌套的引用。 */
export function references(value) {
  const names = new Set()
  for (const call of varCalls(value)) {
    names.add(call.name)
    for (const nested of references(value.slice(call.restStart, call.end - 1)))
      names.add(nested)
  }
  return names
}

/**
 * 逐个替换值里的 `var()` 调用。`replace(name)` 返回字符串时，整个调用换成它；
 * 返回 `undefined` 时保留调用本身，只继续处理它回退值里的引用。
 */
export function replaceReferences(value, replace) {
  let result = ''
  let cursor = 0
  for (const call of varCalls(value)) {
    result += value.slice(cursor, call.start)
    const replacement = replace(call.name)
    if (replacement === undefined) {
      const rest = value.slice(call.restStart, call.end - 1)
      result += `${value.slice(call.start, call.restStart)}${replaceReferences(rest, replace)})`
    }
    else {
      result += replacement
    }
    cursor = call.end
  }
  return result + value.slice(cursor)
}
