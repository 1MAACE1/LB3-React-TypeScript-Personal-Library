import { createClient } from '@supabase/supabase-js'
import type { Request, Response, NextFunction } from 'express'
import { HttpError } from './summary.js'

const supabaseUrl = process.env.SUPABASE_URL
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !publishableKey) {
  throw new Error('Не настроены SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY')
}

const url: string = supabaseUrl
const key: string = publishableKey

const authClient = createClient(url, key, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
})

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const header = req.get('authorization')
  if (!header?.startsWith('Bearer ')) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
  }
  const token = header.slice('Bearer '.length).trim()
  if (!token) return next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))

  const { data, error } = await authClient.auth.getUser(token)
  if (error || !data.user) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна'))
  }

  res.locals.auth = { token, userId: data.user.id }
  next()
}

export function createUserClient(token: string) {
  return createClient(url, key, {
    accessToken: async () => token,
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })
}