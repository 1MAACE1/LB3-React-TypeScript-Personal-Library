import 'dotenv/config'
import type { SupabaseClient } from '@supabase/supabase-js'
import { requireUser, createUserClient } from './auth.js'
import { parseCreateBook, insertBook } from './books.js'
import express from 'express'
import cors from 'cors'
import { HttpError, parseSummaryBody } from './summary.js'
import { calculateBookSummary } from './summary.js'



const app = express()
const frontendOrigin = process.env.FRONTEND_ORIGIN
const rawPort = process.env.PORT ?? '3000'
const port = Number(rawPort)
if (!Number.isInteger(port) || port < 1) {
 throw new Error('PORT must be a positive integer')
}
const host = process.env.HOST ?? '0.0.0.0'
app.listen(port, host, () => {
 console.log(`API is listening on ${host}:${port}`)
})

app.use(cors({
  origin: frontendOrigin,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

type DateRange = { from: string; to: string; today: string }

function parseDateRange(query: Record<string, unknown>): DateRange {
  const from = typeof query.from === 'string' ? query.from : ''
  const to = typeof query.to === 'string' ? query.to : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'from и to должны быть в формате YYYY-MM-DD')
  }
  if (from > to) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'from не может быть больше to')
  }
  return { from, to, today: new Date().toISOString().slice(0, 10) }
}

async function loadAllBooksForSummary(supabase: SupabaseClient, range: DateRange) {
  const pageSize = 500
  const result: { status: 'in_progress' | 'done'; dueDate: string | null }[] = []

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('books')
      .select('status, due_date')
      .gte('due_date', range.from)
      .lte('due_date', range.to)
      .range(from, from + pageSize - 1)

    if (error) throw error
    result.push(
      ...(data as { status: 'in_progress' | 'done'; due_date: string }[]).map((r) => ({
        status: r.status,
        dueDate: r.due_date,
      })),
    )
    if (data.length < pageSize) return result
  }
}

app.get('/api/summary', requireUser, async (req, res, next) => {
  try {
    const range = parseDateRange(req.query as Record<string, unknown>)
    const { token } = res.locals.auth as { token: string; userId: string }
    const supabase = createUserClient(token)
    const items = await loadAllBooksForSummary(supabase, range)
    const data = calculateBookSummary(items, range.today)
    res.status(200).json({ data })
  } catch (error) {
    next(error)
  }
})

app.post('/api/books', requireUser, async (req, res, next) => {
  try {
    const input = parseCreateBook(req.body)
    const { token, userId } = res.locals.auth as { token: string; userId: string }
    const supabase = createUserClient(token)
    const row = await insertBook(supabase, userId, input)
    res.status(201).json({ data: row })
  } catch (error) {
    next(error)
  }
})
// 404 fallback
app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  })
})

// Общий обработчик ошибок
app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof HttpError) {
    return response.status(error.status).json({
      error: { code: error.code, message: error.message },
    })
  }
  // Ошибка парсинга JSON от express.json
  if (error instanceof SyntaxError) {
    return response.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Некорректный JSON' },
    })
  }
  console.error(error)
  return response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
  })
})

app.listen(port, () => console.log(`API: http://localhost:${port}`))