import type { TableCell } from './utils/tableCell'

/** 页面类型：1-模板配置(JSON) 2-富文本(HTML) 3-图片(JSON) */
export enum RulePageTypeEnum {
  /** 模板配置 */
  TEMPLATE_CONFIG = 1,
  /** 富文本 */
  RICH_TEXT = 2,
  /** 图片 */
  IMAGE = 3
}

/** 规则页状态：0-停用 1-启用 */
export enum RulePageStatusEnum {
  /** 停用 */
  DISABLED = 0,
  /** 启用 */
  ENABLED = 1
}

/** 是否当前生效：0-否 1-是 */
export enum IsUsedEnum {
  /** 否 */
  NO = 0,
  /** 是 */
  YES = 1
}

/** 是否发布：0-未发布(草稿) 1-已发布 */
export enum IsPublishedEnum {
  /** 草稿 */
  DRAFT = 0,
  /** 已发布 */
  PUBLISHED = 1
}

/** 规则页分页查询参数 */
export interface RulePageSearchParams {
  /** 按页面标识模糊匹配 */
  pageKey?: string
  /** 按页面名称模糊匹配 */
  pageName?: string
  /** 页面类型 */
  pageType?: RulePageTypeEnum
  /** 状态 */
  status?: RulePageStatusEnum
  /** 页码 */
  page?: number
  /** 每页大小 */
  pageSize?: number
}

/** 规则页记录 */
export interface RulePageRecord {
  /** 规则页主键 id */
  id: string
  /** 页面标识 */
  pageKey: string
  /** 页面名称 */
  pageName: string
  /** 页面类型：1-模板配置 2-富文本 */
  pageType: RulePageTypeEnum
  /** 状态：0-停用 1-启用 */
  status: RulePageStatusEnum
  /** 发布（最近一次应用）时间 */
  publishedAt?: string
  /** 乐观锁版本号，更新时需原样回传 */
  version: number
  /** 创建时间 */
  createdAt?: string
  /** 更新时间 */
  updatedAt?: string
  /** 各语言当前生效内容；仅详情接口返回 */
  usedContents?: RulePageContentRecord[]
}

/** 规则页内容（版本）记录 */
export interface RulePageContentRecord {
  /** 内容主键 id */
  id: string
  /** 所属规则页 id */
  pageId: string
  /** 语言（如 zh-CN / en） */
  lang: string
  /** 内容名称/版本标识 */
  contentName: string
  /** 内容正文：模板配置 JSON 字符串 或 富文本 HTML；版本树/列表接口不返回 */
  content?: string
  /** 上个版本 id */
  prevVersionId?: string
  /** 备注 */
  remark?: string
  /** 是否当前生效：0-否 1-是 */
  isUsed: IsUsedEnum
  /** 是否发布：0-未发布(草稿) 1-已发布 */
  isPublished: IsPublishedEnum
  /** 乐观锁版本号 */
  version: number
  /** 创建时间 */
  createdAt?: string
  /** 创建人 id */
  createdBy?: string
  /** 更新时间 */
  updatedAt?: string
}

/** 版本树节点：在版本记录基础上挂上子版本 */
export interface RulePageContentTreeNode extends RulePageContentRecord {
  /** 子版本（以本版本为源「保存为新版本」派生出的版本） */
  children: RulePageContentTreeNode[]
}

/** 某语言下的版本树 */
export interface RulePageVersionTree {
  /** 语言（如 zh-CN / en；空字符串表示未指定语言） */
  lang: string
  /** 该语言下的版本树（根节点数组，按创建先后升序） */
  tree: RulePageContentTreeNode[]
}

/** 样式对象（结构不限，前端下拉用 name 标识预设样式） */
export type RuleContentStyle = Record<string, unknown>

/** 段落类型：不填或 'text' 为文本，'table' 为表格 */
export type RuleContentParagraphType = 'text' | 'table'

/** 结构化内容-段落 */
export interface RuleContentParagraph {
  /** 段落类型：缺省视为文本（text），表格为 'table' */
  type?: RuleContentParagraphType
  /** 文本内容（文本类型必填，非空） */
  value?: string
  /** 表格数据（表格类型，二维数组，行 × 列；单元格可为纯文本或带样式的对象） */
  rows?: Array<Array<string | TableCell>>
  /** 样式对象 */
  style: RuleContentStyle
}

/** 结构化内容-节 */
export interface RuleContentSection {
  /** 节标题（选填） */
  title?: string
  /** 样式对象 */
  style: RuleContentStyle
  /** 段落列表 */
  paras: RuleContentParagraph[]
}

/** 结构化内容-章 */
export interface RuleContentChapter {
  /** 章标题（选填） */
  title?: string
  /** 样式对象 */
  style: RuleContentStyle
  /** 节列表 */
  sections: RuleContentSection[]
}

/** 规则页「图片」内容项 */
export interface RuleImageItem {
  /** 图片 URL */
  url: string
  /** 高宽比（height / width） */
  aspectRatio: number
}

/** 规则页「图片」内容（`page_type=3` 的 content 反序列化结构） */
export interface RuleImageContent {
  /** 内容标题（选填） */
  title?: string
  /** 图片列表，按展示顺序排列 */
  images: RuleImageItem[]
}

/** 结构化内容（模板配置 content 字段反序列化后的结构） */
export interface RuleStructuredContent {
  /** 内容标题（选填） */
  title?: string
  /** 根级样式对象 */
  style: RuleContentStyle
  /** 章列表 */
  chapters: RuleContentChapter[]
}

/** 创建规则页入参 */
export interface CreateRulePageParams {
  /** 页面标识 */
  pageKey: string
  /** 页面名称 */
  pageName?: string
  /** 页面类型 */
  pageType?: RulePageTypeEnum
  /** 初始内容语言 */
  lang?: string
  /** 初始版本名称 */
  contentName?: string
  /** 初始内容正文 */
  content?: string
}

/** 更新规则页入参 */
export interface UpdateRulePageParams {
  /** 乐观锁版本号（必填） */
  version: number
  /** 页面标识 */
  pageKey?: string
  /** 页面名称 */
  pageName?: string
  /** 页面类型 */
  pageType?: RulePageTypeEnum
  /** 状态 */
  status?: RulePageStatusEnum
}

/** 新增版本内容入参 */
export interface CreateRulePageContentParams {
  /** 语言 */
  lang?: string
  /** 版本名称 */
  contentName?: string
  /** 内容正文 */
  content?: string
  /** 备注 */
  remark?: string
}

/** 原地修改版本内容入参（仅草稿） */
export interface UpdateRulePageContentParams {
  /** 乐观锁版本号（必填） */
  version: number
  /** 版本名称 */
  contentName?: string
  /** 内容正文 */
  content?: string
  /** 备注 */
  remark?: string
}

/** 保存为新版本入参 */
export interface SaveRulePageContentParams {
  /** 版本名称 */
  contentName?: string
  /** 内容正文 */
  content?: string
  /** 备注 */
  remark?: string
}

/** 发布版本内容入参 */
export interface PublishRulePageContentParams {
  /** 发布后的版本名称；不传或空则服务端以当前时间（精确到秒）命名 */
  contentName?: string
}
