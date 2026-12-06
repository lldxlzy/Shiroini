export type ArticleDataType =
  | {
      type: 'post'
      category: string
      slug: string
    }
  | {
      type: 'note'
      nid: number
    }
  | {
      type: 'page'
      slug: string
    }

/**
 * Compatibility shims for @mx-space/api-client v6.
 *
 * v6 carries interaction (like/read) and translation metadata in response
 * meta (`$meta`) rather than flattening them onto the model types. Shiro was
 * written against v2.x which flattened these into the model types, so we
 * re-declare them here to keep the existing type assertions compiling.
 */

import type { NoteModel, PostModel } from '@mx-space/api-client'

export type ModelWithLiked<T> = T & {
  isLiked?: boolean
  likeCount?: number
}

export type ModelWithTranslation<T> = T & {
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

export type PostWithTranslation = ModelWithLiked<
  ModelWithTranslation<PostModel>
>

export type NoteWrappedWithLikedPayload = NoteModel & {
  next?: Partial<NoteModel> | null
  prev?: Partial<NoteModel> | null
} & ModelWithLiked<NoteModel>

export type NoteWrappedWithLikedAndTranslationPayload =
  NoteWrappedWithLikedPayload & ModelWithTranslation<NoteModel>
