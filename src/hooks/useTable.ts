import type { LoadingConfig, PaginationProps } from '@pureadmin/table'
import { type Ref, onMounted, ref } from 'vue'
import type { CellStyle } from 'element-plus'

// 类型适配器，用于适配不同的API响应格式
export type ApiFunction<TParams, TData> = (
  params: TParams
) => Promise<ApiBaseResponse<BaseListResponse<TData>>>

export interface UseTableOptions<TParams = Record<string, any>, TData = any> {
  /**
   * 搜索参数
   */
  searchParams?: Ref<TParams>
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
   * 获取数据的API函数
   */
  fetchApi: ApiFunction<TParams, TData>
  /**
   * 搜索参数处理函数
   */
  transformParams?: (params: TParams, pagination: PaginationProps) => TParams
  /**
   * 获取表格数据成功回调
   */
  onSuccess?: (data: TData[]) => void
  /**
   * 获取表格数据失败回调
   */
  onError?: (error: any) => void
}

export function useTable<TParams = Record<string, any>, TData = any>(
  options: UseTableOptions<TParams, TData>
) {
  const {
    fetchApi,
    transformParams,
    searchParams = ref<TParams>(Object.create(null)),
    paginationConfig = {},
    immediate = true,
    loadingConfig: outerLoadingConfig = {},
    headerCellStyle: outerHeaderCellStyle = {},
    onSuccess,
    onError
  } = options

  // 表格数据
  const tableData = ref<TData[]>([])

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
      params = transformParams(searchParams.value, pagination.value)
    } else {
      params = {
        ...searchParams.value,
        pageNo: pagination.value.currentPage,
        pageSize: pagination.value.pageSize
      }
    }
    loading.value = true

    try {
      const res = await fetchApi(params)
      const responseData = res.result || res.data

      tableData.value = responseData?.records || []
      pagination.value.total = responseData?.total || 0
      if (onSuccess) {
        onSuccess(responseData.records)
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      tableData.value = []
      pagination.value.total = 0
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
    pagination.value.currentPage = page
    fetchData()
  }

  /**
   * 页面展示条数变化处理
   */
  const onPageSizeChange = (size: number) => {
    pagination.value.pageSize = size
    pagination.value.currentPage = 1 // 重置到第一页
    fetchData()
  }

  /**
   * 搜索处理（重置到第一页）
   */
  const onSearch = () => {
    pagination.value.currentPage = 1
    fetchData()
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
    onPageCurrentChange,
    onPageSizeChange,
    onSearch
  }
}
