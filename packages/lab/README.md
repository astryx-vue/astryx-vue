# @astryx-vue/lab

Vue 3 ports of the Astryx lab components (`@astryxdesign/lab`). This is an unofficial port, not affiliated with Meta.

**Lab components are experiments.** Each release publishes to the npm `latest` dist-tag like the other packages, but props and markup can change or disappear in any minor release while the package is on `0.x`. Pin a version if you depend on one.

## Install

```bash
pnpm add @astryx-vue/lab @astryx-vue/core vue
```

Each component imports its own stylesheet, so a bundler that understands `import './x.css'` is enough. If you prefer loading everything at once, import the package stylesheet once:

```js
import '@astryx-vue/lab/lab.css'
```

Or pick single files: `@astryx-vue/lab/styles/stat.css`, `.../log-stream.css`, and so on.

## Components

| Component | What it is |
| --- | --- |
| `Stat` | KPI/metric display: label, big tabular value, optional sentiment-aware delta, description, trend slot. |
| `CircularProgress` | Ring-shaped progress indicator, determinate or indeterminate. |
| `DiffViewer` | Read-only unified or split diff for one file, with inline highlighting. |
| `CommentComposer` | Controlled comment composer: a growing input, image attach and paste, an emoji picker, and Post. |
| `CommentThread` | One comment thread: first comment, replies, reactions, edit history, and a reply composer. |
| `Comments` | A comments panel: threads with replies, activity events, and a composer for new comments. |
| `CommentPin` | Avatar-first annotation marker: one thread, or a grouped set of threads with a count and optional unread dot. |
| `InfoTip` | Small "i" button that reveals a tooltip on hover, keyboard focus, and tap. |
| `SVGIcon` | CSS-variable-driven SVG icon with variations (linear, bold, twotone, bulk, broken), path roles, and mask-based gaps. |
| `LogStream` | Streaming log viewer with level accents, expandable detail rows, follow-scroll tailing, and a terminal variant. |
| `ListInput` | Editable records with custom input columns, validation, and reordering. |
| `TransferList` | Dual-panel selection with search, grouping, and reordering. |
| `EmojiPicker` | Standalone emoji panel: search every emoji by CLDR group, with frequent emoji first. Place it inline or in a Popover. |
| `ChatEmojiPicker` | Popover emoji grid with shortname filtering and arrow-key navigation. |
| `ChatReactionBar` | Emoji reaction pills under a message, with an optional add button. |
| `ChatVirtualizer` | Virtual list for long chat histories: follows new messages and keeps the reading position when history loads above. |

## Documentation

See the [Lab documentation](https://astryx-vue.pages.dev/lab/) for bilingual guides, prop tables, and interactive examples.
