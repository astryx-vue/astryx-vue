/**
 * 给同仓库、同版本发布的包（如 Charts）使用的字符切分内部入口。
 * 不进入 Core 主入口，不写公开文档，也不承担公开 API 的兼容承诺。
 */
export {
  type CharacterFallback,
  hasGraphemeSegmenter,
  splitCharacters,
} from '../utils/characters.js'
