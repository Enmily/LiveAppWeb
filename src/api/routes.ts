import { http } from '@/utils/http'

type Result = {
  success: boolean
  data: Array<any>
}

export const getAsyncRoutes = () =>
  http.request<Result>('get', '/get-async-routes')
