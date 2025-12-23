<script setup lang="ts" generic="TParams = any, TData = any">
import { type CSSProperties, computed, ref, toRaw, useSlots } from 'vue'
import { type UseTableOptions, useTable } from '@/hooks/useTable'
import type { CellStyle } from 'element-plus'
import type { FieldValues } from 'plus-pro-components'
import { t } from '@/plugins/i18n'

// Dialog 相关属性类型定义
type DialogProps = {
  /** `Dialog` 的显示与隐藏 */
  visible?: boolean
  /** `Dialog` 的标题 */
  title?: string
  /** `Dialog` 的宽度，默认 `75vw` */
  width?: string | number
  /** 是否为全屏 `Dialog`（会一直处于全屏状态，除非弹框关闭），默认 `false`，`fullscreen` 和 `fullscreenIcon` 都传时只有 `fullscreen` 会生效 */
  fullscreen?: boolean
  /** 是否显示全屏操作图标，默认 `false`，`fullscreen` 和 `fullscreenIcon` 都传时只有 `fullscreen` 会生效 */
  fullscreenIcon?: boolean
  /** `Dialog CSS` 中的 `margin-top` 值，默认 `5vh` */
  top?: string
  /** 是否需要遮罩层，默认 `true` */
  modal?: boolean
  /** `Dialog` 自身是否插入至 `body` 元素上。嵌套的 `Dialog` 必须指定该属性并赋值为 `true`，默认 `false` */
  appendToBody?: boolean
  /** 是否在 `Dialog` 出现时将 `body` 滚动锁定，默认 `true` */
  lockScroll?: boolean
  /** `Dialog` 的自定义类名 */
  class?: string
  /** `Dialog` 的自定义样式 */
  style?: CSSProperties
  /** `Dialog` 打开的延时时间，单位毫秒，默认 `0` */
  openDelay?: number
  /** `Dialog` 关闭的延时时间，单位毫秒，默认 `0` */
  closeDelay?: number
  /** 是否可以通过点击 `modal` 关闭 `Dialog`，默认 `false` */
  closeOnClickModal?: boolean
  /** 是否可以通过按下 `ESC` 关闭 `Dialog`，默认 `true` */
  closeOnPressEscape?: boolean
  /** 是否显示关闭按钮，默认 `true` */
  showClose?: boolean
  /** 关闭前的回调，会暂停 `Dialog` 的关闭. 回调函数内执行 `done` 参数方法的时候才是真正关闭对话框的时候 */
  beforeClose?: (done: (cancel?: boolean) => void) => void
  /** 为 `Dialog` 启用可拖拽功能，默认 `false` */
  draggable?: boolean
  /** 是否让 `Dialog` 的 `header` 和 `footer` 部分居中排列，默认 `false` */
  center?: boolean
  /** 是否水平垂直对齐对话框，默认 `false` */
  alignCenter?: boolean
  /** 当关闭 `Dialog` 时，销毁其中的元素，默认 `false` */
  destroyOnClose?: boolean
}

// 组件 Props 接口
interface Props extends DialogProps, UseTableOptions<TParams, TData> {
  /** 搜索表单配置 */
  searchColumns: SearchColumns
  /** 表格列配置 */
  tableColumns: TableColumnList
  /** 表格头部样式 */
  headerCellStyle?: CellStyle<TData>
  /** 是否显示搜索区域，默认 true */
  showSearch?: boolean
  /** 是否显示表格工具栏，默认 true */
  showTableBar?: boolean
  /** 是否显示底部按钮，默认 true */
  showFooter?: boolean
  /** 确认按钮文本，默认 '确定' */
  confirmText?: string
  /** 取消按钮文本，默认 '关闭' */
  cancelText?: string
  /** 表格最小高度，默认 '50vh' */
  tableMinHeight?: string
  /** 表格最大高度，默认 '60vh' */
  tableMaxHeight?: string
  /** 表格是否支持多选，默认 false */
  multiSelectable?: boolean
  /** 表格行唯一标识字段，默认 'idNum' */
  rowKey?: string
  /** 是否高亮当前行，默认 true */
  highlightCurrentRow?: boolean
  /** 是否显示表格边框，默认 true */
  border?: boolean
  /** 表格对齐方式，默认 'center' */
  alignWhole?: 'left' | 'center' | 'right'
  /** 搜索表单显示字段数量，默认 5 */
  searchShowNumber?: number
  /** 搜索表单标签宽度，默认 '100' */
  searchLabelWidth?: string
  /** 搜索表单标签位置，默认 'right' */
  searchLabelPosition?: 'left' | 'right' | 'top'
}

defineOptions({
  name: 'ListModal'
})

// 双向绑定的显示状态
const visible = defineModel<boolean>({
  required: false,
  default: false
})

const props = withDefaults(defineProps<Props>(), {
  width: '75vw',
  top: '5vh',
  closeOnClickModal: false,
  showClose: true,
  showSearch: true,
  showTableBar: true,
  showFooter: true,
  confirmText: t('buttons.confirm'),
  cancelText: t('buttons.cancel'),
  tableMinHeight: '50vh',
  tableMaxHeight: '60vh',
  multiSelectable: false,
  rowKey: 'idNum',
  highlightCurrentRow: true,
  border: true,
  alignWhole: 'center',
  searchShowNumber: 5,
  searchLabelWidth: '100',
  searchLabelPosition: 'right'
})

// 事件定义
const emits = defineEmits<{
  /** 取消事件 */
  cancel: []
  /** 确认事件，返回选中的行数据 */
  confirm: [row: TData | TData[]]
  /** Dialog 打开事件 */
  open: []
  /** Dialog 关闭事件 */
  close: []
  /** Dialog 打开动画结束事件 */
  opened: []
  /** Dialog 关闭动画结束事件 */
  closed: []
}>()

const tableRef = ref(null)

// 获取插槽
const slots = useSlots()

// 解构 props，分离 Dialog 属性和 Table 属性
const {
  searchParams,
  searchColumns,
  tableColumns,
  fetchApi,
  transformParams,
  loadingConfig: outerLoadingConfig,
  paginationConfig,
  // Dialog 属性
  title,
  width,
  fullscreen,
  top,
  modal,
  appendToBody,
  lockScroll,
  class: dialogClass,
  style: dialogStyle,
  openDelay,
  closeDelay,
  closeOnClickModal,
  closeOnPressEscape,
  showClose,
  beforeClose,
  draggable,
  center,
  alignCenter,
  destroyOnClose,
  // 其他配置
  headerCellStyle: propsHeaderCellStyle,
  showSearch,
  showTableBar,
  showFooter,
  confirmText,
  cancelText,
  tableMinHeight,
  tableMaxHeight,
  rowKey,
  highlightCurrentRow,
  border,
  alignWhole,
  searchShowNumber,
  searchLabelWidth,
  searchLabelPosition
} = props

// 创建新的搜索参数引用，避免直接修改 props
const newSearchParams = ref(searchParams)

// 维护一个初始的搜索参数，用于重置
const defaultSearchParams = structuredClone(toRaw(newSearchParams.value))

// 当前选中行
const currentRow = ref<TData>()

/** 选中行数据 */
const selectedRows = ref<TData[]>([])

const disabledConfirm = computed(() => {
  if (props.multiSelectable) {
    return !selectedRows.value.length
  }
  return !currentRow.value
})

// 使用 useTable Hook
const {
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle: computedHeaderCellStyle,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<TParams, TData>({
  searchParams: newSearchParams,
  loadingConfig: outerLoadingConfig,
  paginationConfig,
  headerCellStyle: propsHeaderCellStyle,
  fetchApi,
  transformParams
})

// 插槽过滤的 computed 属性
/**
 * 过滤出 PlusSearch 的动态插槽
 */
const plusSearchDynamicSlots = computed(() =>
  Object.keys(slots).filter(
    name =>
      name.startsWith('plus-field-') ||
      name.startsWith('plus-label-') ||
      name.startsWith('plus-extra-')
  )
)

/**
 * 过滤出 PureTable 的插槽（排除 PureTableBar 专用插槽）
 */
const pureTableSlots = computed(() => {
  const excludedSlots = ['tableBarTitle', 'tableBarButtons']

  return Object.keys(slots).filter(name => !excludedSlots.includes(name))
})

/**
 * 过滤出所有可用插槽（用于不显示工具栏时的 PureTable）
 */
const allAvailableSlots = computed(() => Object.keys(slots))

/**
 * 过滤出 el-dialog 的插槽（排除已被其他组件使用的插槽）
 */
const dialogSlots = computed(() => {
  const excludedSlots = [
    'default',
    'tableBarTitle',
    'tableBarButtons',
    'searchFooter',
    'searchTooltipIcon'
  ]

  return Object.keys(slots).filter(name => {
    // 排除基础排除列表
    if (excludedSlots.includes(name)) {
      return false
    }

    // 排除 PlusSearch 动态插槽
    if (
      name.startsWith('plus-field-') ||
      name.startsWith('plus-label-') ||
      name.startsWith('plus-extra-')
    ) {
      return false
    }

    return true
  })
})

/**
 * 检查插槽名是否为 PlusSearch 动态插槽
 */
const isPlusSearchDynamicSlot = (name: string) =>
  name.startsWith('plus-field-') ||
  name.startsWith('plus-label-') ||
  name.startsWith('plus-extra-')

/**
 * 检查插槽名是否为 PureTable 可用插槽
 */
const isPureTableSlot = (name: string) =>
  !['tableBarTitle', 'tableBarButtons'].includes(name)

/**
 * 设置当前选中行
 */
const setCurrent = (row?: TData) => {
  const tableInstance = tableRef.value

  if (tableInstance?.getTableRef) {
    tableInstance.getTableRef().setCurrentRow(row)
  }
}

/**
 * 清空选中行
 */
const clearSelection = () => {
  const tableInstance = tableRef.value

  if (tableInstance?.getTableRef) {
    tableInstance.getTableRef().clearSelection()
  }
}

/**
 * 打开模态框
 */
const open = () => {
  visible.value = true
  emits('open')
}

/**
 * 关闭模态框
 */
const close = () => {
  // 重置搜索参数，避免状态缓存
  newSearchParams.value = structuredClone(defaultSearchParams)
  if (props.multiSelectable) {
    selectedRows.value = []
    clearSelection()
  }
  currentRow.value = undefined
  setCurrent()
  fetchData() // 重置表格数据
  visible.value = false
  emits('close')
}

/**
 * 重置搜索参数与表格数据
 */
const onReset = () => {
  fetchData()
}

/**
 * 刷新表格数据
 */
const onRefresh = () => {
  fetchData()
}

/**
 * 表格当前行变化处理
 */
const onCurrentChange = (row: TData) => {
  if (props.multiSelectable) {
    return
  }
  currentRow.value = row
}

/**
 * 表格多选行变化处理
 */
const onSelectionChange = (val: TData[]) => {
  console.log('onSelectionChange', val)
  selectedRows.value = val
}

/**
 * 取消按钮点击处理
 */
const onCancel = () => {
  emits('cancel')
  close()
}

/**
 * 确认按钮点击处理
 */
const onConfirm = () => {
  if (!props.multiSelectable && currentRow.value) {
    emits('confirm', currentRow.value)
    close()
  }

  if (props.multiSelectable && selectedRows.value.length) {
    emits('confirm', selectedRows.value as TData[])
    close()
  }
}

/**
 * Dialog 打开动画结束
 */
const onOpened = () => {
  emits('opened')
}

/**
 * Dialog 关闭动画结束
 */
const onClosed = () => {
  close()
  emits('closed')
}

// 暴露方法给父组件
defineExpose({
  open,
  close,
  onRefresh,
  setCurrent,
  clearSelection,
  fetchData
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :fullscreen="fullscreen"
    :top="top"
    :modal="modal"
    :append-to-body="appendToBody"
    :lock-scroll="lockScroll"
    :class="dialogClass"
    :style="dialogStyle"
    :open-delay="openDelay"
    :close-delay="closeDelay"
    :close-on-click-modal="closeOnClickModal"
    :close-on-press-escape="closeOnPressEscape"
    :show-close="showClose"
    :before-close="beforeClose"
    :draggable="draggable"
    :center="center"
    :align-center="alignCenter"
    :destroy-on-close="destroyOnClose"
    @opened="onOpened"
    @closed="onClosed"
  >
    <!-- 搜索区域 -->
    <el-card v-if="showSearch">
      <PlusSearch
        v-model="newSearchParams as FieldValues"
        :columns="searchColumns"
        :show-number="searchShowNumber"
        :label-width="searchLabelWidth"
        :label-position="searchLabelPosition"
        :default-values="defaultSearchParams as FieldValues"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      >
        <!-- 透传 PlusSearch 的 footer 插槽 -->
        <template
          v-if="slots.searchFooter"
          #footer="slotData"
        >
          <slot
            name="searchFooter"
            v-bind="slotData"
          />
        </template>

        <!-- 透传 PlusSearch 的 tooltip-icon 插槽 -->
        <template
          v-if="slots.searchTooltipIcon"
          #tooltip-icon="slotData"
        >
          <slot
            name="searchTooltipIcon"
            v-bind="slotData"
          />
        </template>

        <!-- 透传 PlusSearch 的动态插槽 -->
        <template
          v-for="name in plusSearchDynamicSlots"
          :key="name"
          #[name]="slotData"
        >
          <slot
            :name="name"
            v-bind="slotData"
          />
        </template>
      </PlusSearch>
    </el-card>

    <!-- 表格区域 -->
    <el-card :class="{ 'mt-2': showSearch }">
      <PureTableBar
        v-if="showTableBar"
        :title="title"
        :columns="tableColumns"
        @refresh="onRefresh"
      >
        <!-- 透传 PureTableBar 的 title 插槽 -->
        <template
          v-if="slots.tableBarTitle"
          #title
        >
          <slot name="tableBarTitle" />
        </template>

        <!-- 透传 PureTableBar 的 buttons 插槽 -->
        <template
          v-if="slots.tableBarButtons"
          #buttons
        >
          <slot name="tableBarButtons" />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            :min-height="tableMinHeight"
            :max-height="tableMaxHeight"
            :align-whole="alignWhole"
            :row-key="rowKey"
            :highlight-current-row="highlightCurrentRow"
            :border="border"
            :header-cell-style="computedHeaderCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @selection-change="onSelectionChange"
            @current-change="onCurrentChange"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <!-- 透传 PureTable 插槽，排除 PureTableBar 专用插槽 -->
            <template
              v-for="name in pureTableSlots"
              :key="name"
              #[name]="slotData"
            >
              <slot
                :name="name"
                v-bind="slotData"
              />
            </template>
          </PureTable>
        </template>
      </PureTableBar>

      <!-- 不显示工具栏时直接显示表格 -->
      <PureTable
        v-else
        ref="tableRef"
        :min-height="tableMinHeight"
        :max-height="tableMaxHeight"
        :align-whole="alignWhole"
        :row-key="rowKey"
        :highlight-current-row="highlightCurrentRow"
        :border="border"
        :header-cell-style="computedHeaderCellStyle"
        :data="tableData"
        :columns="tableColumns"
        :pagination="pagination"
        :loading="loading"
        :loading-config="loadingConfig"
        @selection-change="onSelectionChange"
        @current-change="onCurrentChange"
        @page-current-change="onPageCurrentChange"
        @page-size-change="onPageSizeChange"
      >
        <!-- 透传所有插槽 -->
        <template
          v-for="name in allAvailableSlots"
          :key="name"
          #[name]="slotData"
        >
          <slot
            :name="name"
            v-bind="slotData"
          />
        </template>
      </PureTable>

      <div class="text-sm text-red-500 text-center">
        {{ $t('tips.listModalTips') }}
      </div>
    </el-card>

    <!-- 底部按钮 -->
    <template
      v-if="showFooter"
      #footer
    >
      <div class="text-right">
        <el-button
          type="info"
          @click="onCancel"
        >
          {{ cancelText }}
        </el-button>

        <el-button
          type="primary"
          :disabled="disabledConfirm"
          @click="onConfirm"
        >
          {{ confirmText }}
        </el-button>
      </div>
    </template>

    <!-- 透传 el-dialog 插槽 -->
    <template
      v-for="name in dialogSlots"
      :key="name"
      #[name]="slotData"
    >
      <slot
        :name="name"
        v-bind="slotData"
      />
    </template>
  </el-dialog>
</template>
