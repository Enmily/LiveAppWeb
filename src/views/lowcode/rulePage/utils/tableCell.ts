export type TableCellAlign = 'left' | 'center' | 'right'

export interface TableCell {
  value: string
  bold?: boolean
  align?: TableCellAlign
}

export type TableCellInput = string | TableCell
export type TableRow = TableCellInput[]
export type TableRows = TableRow[]

export const createTableCell = (value = ''): TableCell => ({ value })

export const normalizeTableCell = (raw: unknown): TableCell => {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>
    const value =
      obj.value === null || obj.value === undefined ? '' : String(obj.value)
    const align =
      obj.align === 'left' || obj.align === 'right' || obj.align === 'center'
        ? obj.align
        : 'center'

    return {
      value,
      ...(obj.bold ? { bold: true } : {}),
      ...(align !== 'center' ? { align } : {})
    }
  }

  return { value: raw === null || raw === undefined ? '' : String(raw) }
}

export const normalizeTableRows = (raw: unknown): TableCell[][] =>
  Array.isArray(raw)
    ? raw.map(row =>
        Array.isArray(row) ? row.map(cell => normalizeTableCell(cell)) : []
      )
    : []

export const serializeTableCell = (cell: TableCell): TableCellInput => {
  const align = cell.align ?? 'center'

  if (!cell.bold && align === 'center') {
    return cell.value
  }

  const result: TableCell = { value: cell.value }

  if (cell.bold) {
    result.bold = true
  }

  if (align !== 'center') {
    result.align = align
  }

  return result
}

export const serializeTableRows = (rows: TableCell[][]): TableCellInput[][] =>
  rows.map(row => row.map(serializeTableCell))

export const getTableCellAlign = (cell: TableCell): TableCellAlign =>
  cell.align ?? 'center'
