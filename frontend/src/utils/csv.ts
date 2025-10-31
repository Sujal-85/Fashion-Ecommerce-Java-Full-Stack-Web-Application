import Papa from 'papaparse'

export type CsvRow = Record<string, any>

export async function fetchAndParseCsv(url: string): Promise<CsvRow[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.status}`)
  const text = await res.text()
  const parsed = Papa.parse<CsvRow>(text, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
  })
  if (parsed.errors && parsed.errors.length) {
    console.warn('CSV parse errors:', parsed.errors)
  }
  return parsed.data
}


