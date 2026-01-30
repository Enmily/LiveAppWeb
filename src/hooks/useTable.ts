import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { type Ref, onMounted, ref } from 'vue'
import type { CellStyle } from 'element-plus'
import { filterEmptyParams } from '@kiti/utils'

type ListResponse<TData> =
  | Partial<BaseResponse<Partial<BaseListResult<TData>>>>
  | Partial<ApiBaseResponse<Partial<BaseListResponse<TData>>>>

// 类型适配器，用于适配不同的API响应格式
export type ApiFunction<TParams, TData> = (
  params: TParams
) => Promise<ListResponse<TData>>

// 非分页API函数类型
export type ApiNonPaginationFunction<TParams, TData> = (
  params: TParams
) => Promise<ApiBaseResponse<TData[]>>

export interface UseTableOptions<TParams = Record<string, any>, TData = any> {
  /**
   * 搜索参数
   */
  searchParams?: Ref<TParams>
  /**
   * 是否分页
   */
  isPagination?: boolean
  /**
   * 分页配置
   */
  paginationConfig?: Partial<PaginationProps>
  /**
   * loading配置
   */
  loadingConfig?: LoadingConfig
  /**
   * 表头样式
   */
  headerCellStyle?: CellStyle<any>
  /**
   * 是否立即获取表格数据，默认为true
   */
  immediate?: boolean
  /**
   * 过滤有效值，默认 [0]
   */
  filterValidValues?: any[]
  /**
   * 获取数据的API函数（分页模式）
   */
  fetchApi?: ApiFunction<TParams, TData>
  /**
   * 获取数据的API函数（非分页模式）
   */
  fetchNonPaginationApi?: ApiNonPaginationFunction<TParams, TData>
  /**
   * 搜索参数处理函数
   */
  transformParams?: (params: TParams, pagination?: PaginationProps) => TParams
  /**
   * 获取表格数据成功回调
   */
  onSuccess?: (data: TData[]) => void
  /**
   * 获取表格数据失败回调
   */
  onError?: (error: any) => void
}

export function useTable<TParams = any, TData = any>(
  options: UseTableOptions<TParams, TData>
) {
  const {
    fetchApi,
    fetchNonPaginationApi,
    isPagination = true,
    transformParams,
    searchParams = ref<TParams>(Object.create(null)),
    paginationConfig = {},
    immediate = true,
    filterValidValues = [0, false],
    loadingConfig: outerLoadingConfig = {},
    headerCellStyle: outerHeaderCellStyle = {},
    onSuccess,
    onError
  } = options

  // 验证API函数配置
  if (isPagination && !fetchApi) {
    throw new Error('分页模式下必须提供 fetchApi')
  }
  if (!isPagination && !fetchNonPaginationApi) {
    throw new Error('非分页模式下必须提供 fetchNonPaginationApi')
  }

  // 表格数据
  const tableData = ref<TData[]>([])

  const validValues = ref<any[]>(filterValidValues)

  // 分页配置
  const pagination = ref<PaginationProps>({
    currentPage: 1,
    pageSize: 10,
    pageSizes: [10, 20, 30, 50],
    total: 0,
    background: true,
    ...paginationConfig
  })

  // 加载状态
  const loading = ref(false)

  // loading 配置
  const loadingConfig = ref<LoadingConfig>({
    text: 'Loading...',
    background: 'rgba(240, 240, 240, 0.5)',
    ...outerLoadingConfig
  })

  // 表头样式
  const headerCellStyle = ref({
    background: 'var(--el-fill-color-light)',
    color: 'var(--el-text-color-primary)',
    ...outerHeaderCellStyle
  })

  /**
   * 获取数据
   */
  const fetchData = async () => {
    let params: TParams

    if (transformParams) {
      params = transformParams(
        searchParams.value,
        isPagination ? pagination.value : undefined
      )
    } else {
      if (isPagination) {
        params = {
          ...searchParams.value,
          pageNo: pagination.value.currentPage,
          pageSize: pagination.value.pageSize
        }
      } else {
        params = searchParams.value
      }
    }
    loading.value = true

    try {
      const filterParams = filterEmptyParams(params, validValues.value)

      if (isPagination) {
        // 分页模式
        const res = await fetchApi(filterParams as TParams)
        const responseData = res.result || (res as any).data

        tableData.value = responseData?.records || []
        pagination.value.total = responseData?.total || 0
        if (onSuccess) {
          onSuccess(responseData.records)
        }
      } else {
        // 非分页模式
        const res = await fetchNonPaginationApi(filterParams as TParams)
        const responseData = 'data' in res ? res.result || res.data : res.result

        tableData.value = responseData || []
        if (onSuccess) {
          onSuccess(responseData)
        }
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      tableData.value = []
      if (isPagination) {
        pagination.value.total = 0
      }
      if (onError) {
        onError(error)
      }
    } finally {
      loading.value = false
    }
  }

  /**
   * 页码变化处理
   */
  const onPageCurrentChange = (page: number) => {
    if (!isPagination) {
      return
    }
    pagination.value.currentPage = page
    fetchData()
  }

  /**
   * 页面展示条数变化处理
   */
  const onPageSizeChange = (size: number) => {
    if (!isPagination) {
      return
    }
    pagination.value.pageSize = size
    pagination.value.currentPage = 1 // 重置到第一页
    fetchData()
  }

  /**
   * 搜索处理（重置到第一页）
   */
  const onSearch = () => {
    if (isPagination) {
      pagination.value.currentPage = 1
    }
    fetchData()
  }

  /**
   * 刷新数据（保持当前页码）
   */
  const refreshKeepPage = async () => {
    await fetchData()
    if (!isPagination) {
      return
    }

    const total = pagination.value.total || 0
    const pageSize = pagination.value.pageSize || 10
    const maxPage = Math.max(1, Math.ceil(total / pageSize))

    if (pagination.value.currentPage > maxPage) {
      pagination.value.currentPage = maxPage
      await fetchData()
      return
    }

    if (pagination.value.currentPage > 1 && tableData.value.length === 0) {
      pagination.value.currentPage = Math.max(
        1,
        pagination.value.currentPage - 1
      )
      await fetchData()
    }
  }

  if (immediate) {
    onMounted(() => {
      fetchData()
    })
  }

  return {
    // 数据
    tableData,
    loading,
    loadingConfig,
    pagination,
    headerCellStyle,

    // 方法
    fetchData,
    refreshKeepPage,
    onPageCurrentChange,
    onPageSizeChange,
    onSearch
  }
}
