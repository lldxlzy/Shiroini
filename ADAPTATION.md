# Shiro (adapted to mx-space/core current)

本仓库是 [`lldxlzy/shiro`](https://github.com/lldxlzy/shiro)（Innei/Shiro 的 fork）在本地克隆后，与 **mx-space/core 当前主分支版本（v18.x，`@mx-space/api-client` v6 / `@mx-space/webhook` v1）**进行内核适配后的结果。

> 原仓库 README 说明：Shiro 要求 Mix Space Core 版本 == 10.x，不兼容更高版本。本仓库将其依赖向前适配到 mx-space/core 当前版本。

## 适配变更

### 依赖升级（`apps/web/package.json`）
| 依赖 | 原版本 | 当前版本 |
|------|--------|----------|
| `@mx-space/api-client` | `2.3.0` | `6.0.0` |
| `@mx-space/webhook` | `0.5.0` | `1.0.0` |

### 兼容层（`apps/web/src/lib/fetch/shared.ts`）
`@mx-space/api-client` v6 默认会拆开响应信封（只返回 `body.data`），而 Shiro 写于 v2，全局调用 `.data` / `$meta` / `pagination.currentPage` / `created` / `modified` 等旧字段。新增响应适配器，在运行时把 v6 响应重新包装成 v2 风格的信封，并挂载字段别名（`created`→`createdAt`、`modified`→`modifiedAt`、`currentPage`→`page` 等），避免逐个改写数百处调用点。

### 类型补丁（`apps/web/src/types/api-client-compat.d.ts`）
通过 TypeScript module augmentation 为 `@mx-space/api-client` v6 补齐 v2 已移除的类型与字段别名：
- 重新声明 `PostListItem`、`NoteTopicListItem`、`TagDetailPost`、`TopicModel` 等已移除类型
- 补全 `PostWithTranslation`、`NoteWrappedWithLikedAndTranslationPayload`、`NoteWrappedWithLikedPayload` 等组合类型
- 为 `Pager`、`PostModel`、`PageModel`、`SayModel`、`RecentlyModel`、`CommentModel` 等追加 `created`/`modified`/`currentPage`/`allowComment`/`blurHash`/`pageMeta`/`count`/`source`/`mode` 等旧字段别名

### 明确的调用点修复
- `apps/web/src/app/[locale]/og/route.tsx`：v6 `note.getNoteByNid` 直接返回 `NoteModel`（不再包 `.data`），已去掉 `.data`
- `apps/web/src/app/[locale]/posts/loader.tsx`：`Pager.currentPage` → `page`
- `apps/web/src/app/[locale]/notes/page.tsx`：`note.proxy.latest.get()` 返回值不再套 `.data`

## 未做
- 全量 `tsc --noEmit` 通过：v2→v6 是跨大版本，仍有部分字段重命名（`created`/`modified`、`currentPage`）与响应包装差异需按需在具体组件中处理。已通过运行时兼容层覆盖绝大多数路径，其余按需补齐。
- 未连接远程仓库：本地已初始化 git 并提交，如需推送到 GitHub，请提供远程仓库地址并执行 `git remote add origin <url> && git push -u origin main`。

## 本地仓库位置
`G:\Shiroini\shiro_work`
