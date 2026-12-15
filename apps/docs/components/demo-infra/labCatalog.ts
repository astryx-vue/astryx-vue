import type { DemoModule } from './types'
import {
  labAudioPlayer,
  labChatEmojiPicker,
  labChatReactionBar,
  labChatVirtualizer,
  labCircleCheckIndicator,
  labCircularProgress,
  labCodeEditor,
  labCommentComposer,
  labComments,
  labCommentThread,
  labDialogHeroHeader,
  labDiffViewerOverview,
  labEmojiPicker,
  labIconNext,
  labLineClamp,
  labLogStreamOverview,
  labMediaPlayer,
  labNavigationStack,
  labPageControl,
  labRefreshControl,
  labStat,
  labTabBar,
  labTableInfinity,
  labTableRowExpansionDataSource,
  labTableServerPagination,
  labTableTreeDataSource,
  labTourOverview,
  labVideoPlayer,
} from '../lab-demos'

export interface LabCatalogEntry {
  slug: string
  name: string
  demo: DemoModule
}

/** 主站 overview 的 Lab 卡片。正文和安装说明仍由 /lab/ 页面维护。 */
export const LAB_COMPONENTS: readonly LabCatalogEntry[] = [
  { slug: 'audio-player', name: 'AudioPlayer', demo: labAudioPlayer },
  { slug: 'chat-emoji-picker', name: 'ChatEmojiPicker', demo: labChatEmojiPicker },
  { slug: 'chat-reaction-bar', name: 'ChatReactionBar', demo: labChatReactionBar },
  { slug: 'chat-virtualizer', name: 'ChatVirtualizer', demo: labChatVirtualizer },
  { slug: 'circular-progress', name: 'CircularProgress', demo: labCircularProgress },
  { slug: 'code-editor', name: 'CodeEditor', demo: labCodeEditor },
  { slug: 'comment-composer', name: 'CommentComposer', demo: labCommentComposer },
  { slug: 'comment-thread', name: 'CommentThread', demo: labCommentThread },
  { slug: 'comments', name: 'Comments', demo: labComments },
  { slug: 'circle-check-indicator', name: 'CircleCheckIndicator', demo: labCircleCheckIndicator },
  { slug: 'dialog-hero-header', name: 'DialogHeroHeader', demo: labDialogHeroHeader },
  { slug: 'diff-viewer', name: 'DiffViewer', demo: labDiffViewerOverview },
  { slug: 'emoji-picker', name: 'EmojiPicker', demo: labEmojiPicker },
  { slug: 'icon-next', name: 'IconNext', demo: labIconNext },
  { slug: 'line-clamp', name: 'LineClamp', demo: labLineClamp },
  { slug: 'log-stream', name: 'LogStream', demo: labLogStreamOverview },
  { slug: 'media-player', name: 'MediaPlayer', demo: labMediaPlayer },
  { slug: 'navigation-stack', name: 'NavigationStack', demo: labNavigationStack },
  { slug: 'page-control', name: 'PageControl', demo: labPageControl },
  { slug: 'refresh-control', name: 'useRefreshControl', demo: labRefreshControl },
  { slug: 'stat', name: 'Stat', demo: labStat },
  { slug: 'tab-bar', name: 'TabBar', demo: labTabBar },
  { slug: 'use-table-infinity-virtualization', name: 'useTableInfinityVirtualization', demo: labTableInfinity },
  { slug: 'use-table-server-pagination', name: 'useTableServerPagination', demo: labTableServerPagination },
  { slug: 'use-table-row-expansion-data-source', name: 'useTableRowExpansionDataSource', demo: labTableRowExpansionDataSource },
  { slug: 'use-table-tree-data-source', name: 'useTableTreeDataSource', demo: labTableTreeDataSource },
  { slug: 'tour', name: 'Tour', demo: labTourOverview },
  { slug: 'video-player', name: 'VideoPlayer', demo: labVideoPlayer },
]
