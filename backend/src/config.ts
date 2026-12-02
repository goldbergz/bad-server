import { CookieOptions } from 'express'
import ms from 'ms'

export const { PORT = '3000' } = process.env
export const { DB_ADDRESS = 'mongodb://127.0.0.1:27017/weblarek' } = process.env
export const { JWT_SECRET = 'JWT_SECRET' } = process.env
export const { ORIGIN_ALLOW = 'http://localhost:5173' } = process.env

const cookieSecure = process.env.COOKIE_SECURE === 'true'
export const ACCESS_TOKEN = {
    secret: process.env.AUTH_ACCESS_TOKEN_SECRET || 'secret-dev',
    expiry: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m',
}
export const REFRESH_TOKEN = {
    secret: process.env.AUTH_REFRESH_TOKEN_SECRET || 'secret-dev',
    expiry: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
    cookie: {
        name: 'refreshToken',
        options: {
            httpOnly: true,
            sameSite: 'lax',
            secure: cookieSecure,
            maxAge: ms(process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d'),
            path: '/',
        } as CookieOptions,
    },
}

// Rate limits. При RATE_LIMITED=true используются RATE_LIMIT_POINTS
// за RATE_LIMIT_DURATION секунд (минимум 10, чтобы обычные сценарии не ломались)
const rateLimited = process.env.RATE_LIMITED === 'true'
const points = Math.max(Number(process.env.RATE_LIMIT_POINTS) || 3, 10)
const durationMs = (Number(process.env.RATE_LIMIT_DURATION) || 5) * 1000

export const RATE_LIMITS = {
    general: rateLimited
        ? { windowMs: durationMs, max: points }
        : {
              windowMs: ms('1m'),
              max: Math.max(Number(process.env.RATE_LIMIT_GENERAL) || 300, 10),
          },
    auth: {
        windowMs: ms('1m'),
        max: Math.max(Number(process.env.RATE_LIMIT_AUTH) || 20, 10),
    },
}

// TTL-кэш списка товаров (секунды)
export const PRODUCTS_CACHE_TTL_SEC = Math.max(
    Number(process.env.PRODUCTS_CACHE_TTL) || 60,
    1
)

// Максимальный размер загружаемого файла (байты)
export const UPLOAD_MAX_FILE_SIZE = Math.max(
    Number(process.env.UPLOAD_MAX_FILE_SIZE) || 2 * 1024 * 1024,
    1024
)

// CSRF: double-submit token
export const CSRF_TOKEN_COOKIE = '_csrf'
export const CSRF_COOKIE_OPTIONS: CookieOptions = {
    httpOnly: false, // должен читаться клиентом для заголовка X-CSRF-Token
    sameSite: 'lax',
    secure: cookieSecure,
    path: '/',
}
