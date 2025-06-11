// createImage 接口返回的数据结构
export interface CreateImageResult {
  bigImage: string // base64 编码的大图片
  code: string // 验证码
  smallImage: string // base64 编码的小图片（拼图块）
  yHeight: number // 小图片的垂直位置
}
