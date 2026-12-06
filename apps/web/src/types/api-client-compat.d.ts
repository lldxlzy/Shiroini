/**
 * @mx-space/api-client v2 → v6 compatibility shims.
 *
 * Shiro was written against api-client v2, which returned responses wrapped in
 * `{ data, meta }` and used field names such as `created` / `modified`.
 * v6 unwraps the envelope (exposing `$serialized` / `$meta` instead) and
 * renamed `created` → `createdAt`, `modified` → `modifiedAt`, etc.
 *
 * This module augments `@mx-space/api-client` so the existing v2 access
 * patterns keep type-checking:
 *   - `.data` accessor on every proxy result (points at the deserialized body)
 *   - `currentPage` alias on `Pager` (→ `page`)
 *   - `created` / `modified` aliases on models (→ `createdAt` / `modifiedAt`)
 *   - `allowComment`, `pageMeta`, `blurHash`, `count`, `source`, `mode`, … aliases
 *   - Missing v2 types re-declared (PostListItem, NoteTopicListItem, …)
 *
 * Runtime behaviour is restored by the response adapter in
 * src/lib/fetch/shared.ts; this file only satisfies the type checker.
 */

import type {
  AggregateRoot,
  CategoryModel,
  CommentModel,
  Image,
  NoteModel,
  PageModel,
  PostModel,
  RecentlyModel,
  SayModel,
  TagModel,
  TopicModel,
} from '@mx-space/api-client'
import type { Pager, ResponseMeta } from '@mx-space/api-client'

declare module '@mx-space/api-client' {
  // --- .data envelope accessor on every proxy result -----------------------

  export type ResponseProxyExtraRaw<
    T,
    RawData = unknown,
    Response = unknown,
    Meta = ResponseMeta,
  > = (T extends object
    ? T & ResponseWrapperType<Response, RawData, T, Meta>
    : T extends unknown
      ? T & ResponseWrapperType<Response, RawData, T, Meta>
      : unknown) & { data: T }

  // --- Pager: currentPage alias -------------------------------------------

  export interface Pager {
    /** v2 alias for `page`. */
    currentPage?: number
  }

  // --- Model field aliases (v2 -> v6 renames) ------------------------------

  export interface PostModelMarkdown {
    created?: string
    modified?: string
  }
  export interface PostModelLexical {
    created?: string
    modified?: string
  }
  export interface PageModelMarkdown {
    modified?: string
    allowComment?: boolean
  }
  export interface PageModelLexical {
    modified?: string
    allowComment?: boolean
  }
  export interface SayModel {
    created?: string
  }
  export interface RecentlyModel {
    created?: string
    modified?: string
  }
  export interface CommentModel {
    created?: string
  }

  // --- AggregateRoot -------------------------------------------------------

  export interface AggregateRoot {
    pageMeta?: Record<string, any>
  }

  // --- Image ---------------------------------------------------------------

  export interface Image {
    blurHash?: string
  }

  // --- Comment types -------------------------------------------------------

  export interface CommentThreadViewItem {
    created?: string
    source?: string
    mode?: 'edit' | 'view' | 'reply'
    quote?: string
    blockId?: string
    lang?: string
  }
  export interface CommentWithAnchor {
    created?: string
    anchor?: CommentAnchorModel | null
  }

  // --- ResponseMeta: interaction count alias -------------------------------

  export interface BaseResponseMeta {
    interaction?: {
      isLiked?: boolean
      likeCount?: number
      readCount?: number
      count?: number
    } | Record<string, {
      isLiked?: boolean
      likeCount?: number
      readCount?: number
      count?: number
    }>
  }

  // --- Missing v2 types re-declared ----------------------------------------

  export type PostListItem = Pick<
    PostModel,
    | 'id'
    | 'title'
    | 'slug'
    | 'createdAt'
    | 'modifiedAt'
    | 'category'
    | 'images'
    | 'summary'
    | 'tags'
    | 'text'
    | 'pinAt'
    | 'pinOrder'
  > & {
    url?: string
  }

  export type NoteTopicListItem = Pick<
    NoteModel,
    | 'id'
    | 'title'
    | 'nid'
    | 'slug'
    | 'createdAt'
    | 'modifiedAt'
    | 'mood'
    | 'weather'
    | 'bookmark'
  >

  export type TagDetailPost = Pick<
    PostModel,
    | 'id'
    | 'title'
    | 'slug'
    | 'createdAt'
    | 'modifiedAt'
    | 'category'
    | 'images'
    | 'summary'
  >

  export type TopicModel = {
    id: string
    name: string
    slug: string
    description?: string | null
    cover?: string | null
    createdAt: string
    modifiedAt: string | null
    noteCount?: number
  }

  export type NoteEnrichmentMap = Record<string, any>

  export type NoteWrappedWithLikedAndTranslationPayload = NoteModel & {
    next?: Partial<NoteModel> | null
    prev?: Partial<NoteModel> | null
  } & {
    isLiked?: boolean
    likeCount?: number
  } & {
    translation?: {
      isTranslated?: boolean
      sourceLang?: string
      targetLang?: string
      model?: string
      translatedAt?: string
      title?: string
      text?: string
      subtitle?: string | null
      summary?: string | null
      tags?: string[]
      content?: string
      contentFormat?: string
      availableTranslations?: string[]
    } | null
  }

  export type NoteWrappedWithLikedPayload = NoteModel & {
    next?: Partial<NoteModel> | null
    prev?: Partial<NoteModel> | null
  } & {
    isLiked?: boolean
    likeCount?: number
  }

  export type PostWithTranslation = PostModel & {
    isLiked?: boolean
    likeCount?: number
  } & {
    translation?: {
      isTranslated?: boolean
      sourceLang?: string
      targetLang?: string
      model?: string
      translatedAt?: string
      title?: string
      text?: string
      subtitle?: string | null
      summary?: string | null
      tags?: string[]
      content?: string
      contentFormat?: string
      availableTranslations?: string[]
    } | null
  }

  // --- Comment DTOs --------------------------------------------------------

  export interface CommentDto {
    id: string
    text: string
    source?: string
    avatar?: string | null
    createdAt: string
    [key: string]: any
  }
  export interface ReaderCommentDto {
    id: string
    text: string
    source?: string
    avatar?: string | null
    createdAt: string
    [key: string]: any
  }
  export interface CommentAnchorModel {
    id: string
    text: string
    createdAt: string
  }
  export type CommentRefSummary = string | { id: string; title: string }
  export interface ReaderModel {
    id: string
    name: string
    avatar: string | null
  }
  export type CommentModerationStatus = 'pending' | 'approved' | 'rejected' | 'manual'
  export interface CommentReplyWindow {
    enabled: boolean
    expiresAt: string | null
  }
}

export {}
