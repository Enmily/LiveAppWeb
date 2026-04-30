import { writeFileSync } from 'node:fs'
import XLSX from 'xlsx'

/**
 * 一次性运维脚本：解析 SVIP Items May.xlsx 的 May sheet，
 * 输出 src/views/userManage/svipPointMall/components/svipMallMayItems.json
 *
 * 识别口径：第 2 列「装扮 ID」是数字 且 第 8 列「价格」是数字。
 * 这条规则会自然过滤掉所有分组小标题、空行和列头。
 *
 * 运行：node scripts/extractSvipMallMayItems.mjs
 */

const SRC = 'src/views/userManage/svipPointMall/components/SVIP Items May.xlsx'
const DEST = 'src/views/userManage/svipPointMall/components/svipMallMayItems.json'

const wb = XLSX.readFile(SRC)
const rows = XLSX.utils.sheet_to_json(wb.Sheets.May, {
  header: 1,
  defval: null
})

const items = rows
  .filter(r => typeof r[1] === 'number' && typeof r[7] === 'number')
  .map(r => ({
    dressId: r[1],
    nameCn: r[2] ?? '',
    i18n: {
      en: r[3] ?? '',
      ar: r[4] ?? '',
      tr: r[5] ?? '',
      ru: r[6] ?? ''
    },
    price: r[7]
  }))

writeFileSync(DEST, JSON.stringify(items, null, 2) + '\n')
console.log(`Wrote ${items.length} items to ${DEST}`)
