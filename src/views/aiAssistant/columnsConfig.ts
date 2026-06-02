import { ElImage, ElTag } from 'element-plus'
import {
  type AssistantRecord,
  LANGUAGE_OPTIONS,
  STATUS_OPTIONS
} from './types'
import { h } from 'vue'
import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('aiAssistant.search.keyword'),
    prop: 'keyword',
    fieldProps: {
      placeholder: t('aiAssistant.search.keywordPlaceholder')
    }
  },
  {
    label: t('aiAssistant.search.status'),
    prop: 'status',
    valueType: 'select',
    options: STATUS_OPTIONS
  },
  {
    label: t('aiAssistant.search.language'),
    prop: 'language',
    valueType: 'select',
    options: LANGUAGE_OPTIONS
  },
  {
    label: t('aiAssistant.search.gameId'),
    prop: 'gameId',
    valueType: 'input',
    fieldProps: {
      placeholder: t('aiAssistant.search.gameIdPlaceholder')
    }
  }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('aiAssistant.table.code'),
    prop: 'code',
    width: 140,
    fixed: 'left'
  },
  {
    label: t('aiAssistant.table.name'),
    prop: 'name',
    minWidth: 120
  },
  {
    label: t('aiAssistant.table.avatar'),
    prop: 'avatarUrl',
    width: 90,
    cellRenderer: data => {
      const row = data.row as AssistantRecord
      if (!row?.avatarUrl) {
        return '-'
      }
      return h(
        'div',
        { style: { display: 'flex', justifyContent: 'center' } },
        h(ElImage, {
          src: row.avatarUrl,
          style: { width: '48px', height: '48px', borderRadius: '6px' },
          previewSrcList: [row.avatarUrl],
          previewTeleported: true,
          fit: 'cover'
        })
      )
    }
  },
  {
    label: t('aiAssistant.table.styleTags'),
    prop: 'styleTags',
    minWidth: 160,
    cellRenderer: data => {
      const row = data.row as AssistantRecord
      const tags = row?.styleTags ?? []
      if (tags.length === 0) {
        return '-'
      }
      return h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: '4px' } },
        tags.map(tag =>
          h(ElTag, { key: tag, type: 'info', size: 'small' }, () => tag)
        )
      )
    }
  },
  {
    label: t('aiAssistant.table.region'),
    prop: 'region',
    width: 90
  },
  {
    label: t('aiAssistant.table.language'),
    prop: 'language',
    width: 110
  },
  {
    label: t('aiAssistant.table.supportGameIds'),
    prop: 'supportGameIds',
    width: 140,
    formatter: (row: AssistantRecord) =>
      (row?.supportGameIds ?? []).join(',') || '-'
  },
  {
    label: t('aiAssistant.table.status'),
    prop: 'status',
    width: 90,
    cellRenderer: data => {
      const row = data.row as AssistantRecord
      return h(
        ElTag,
        { type: row.status === 1 ? 'success' : 'danger' },
        () => (row.status === 1 ? t('status.enabled') : t('status.disabled'))
      )
    }
  },
  {
    label: t('aiAssistant.table.isDefault'),
    prop: 'isDefault',
    width: 80,
    cellRenderer: data => {
      const row = data.row as AssistantRecord
      return row.isDefault
        ? h(ElTag, { type: 'warning' }, () => t('aiAssistant.defaultBadge'))
        : '-'
    }
  },
  {
    label: t('aiAssistant.table.sortOrder'),
    prop: 'sortOrder',
    width: 80
  },
  {
    label: t('aiAssistant.table.updateTime'),
    prop: 'updateTime',
    width: 170
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    width: 280,
    fixed: 'right'
  }
]
