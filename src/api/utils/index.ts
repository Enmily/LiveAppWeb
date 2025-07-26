/** 处理请求状态码为 200，但业务逻辑出错的情况 */
export const checkResponse = <T = unknown>(
  res: BaseResponse<T>
): Promise<BaseResponse<T>> => {
  if (res.message !== 'SUCCESS') {
    return Promise.reject(res)
  }
  return Promise.resolve(res)
}
