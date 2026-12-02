import { NextFunction, Request, Response } from 'express'
import crypto from 'crypto'
import { CSRF_COOKIE_OPTIONS, CSRF_TOKEN_COOKIE, ORIGIN_ALLOW } from '../config'
import ForbiddenError from '../errors/forbidden-error'

// Выдача CSRF-токена в cookie (double-submit token).
// Вызывается в login/register/refresh.
export function issueCsrfToken(res: Response) {
    const token = crypto.randomBytes(32).toString('hex')
    res.cookie(CSRF_TOKEN_COOKIE, token, CSRF_COOKIE_OPTIONS)
    return token
}

const MUTATING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE']

// Проверка double-submit token: заголовок X-CSRF-Token должен совпадать с cookie csrfToken.
// login/register исключены (нет сессии), см. app.ts.
export function csrfProtection(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    if (!MUTATING_METHODS.includes(req.method)) {
        return next()
    }

    const cookieToken = req.cookies?.[CSRF_TOKEN_COOKIE]
    const headerToken = req.header('X-CSRF-Token')

    if (
        !cookieToken ||
        !headerToken ||
        cookieToken.length !== headerToken.length ||
        !crypto.timingSafeEqual(
            Buffer.from(String(cookieToken)),
            Buffer.from(String(headerToken))
        )
    ) {
        return next(new ForbiddenError('CSRF-токен не валиден'))
    }

    return next()
}

// Проверка Origin для cookie-эндпоинтов (refresh/logout),
// чтобы чужой сайт не мог инициировать запрос с cookie пользователя.
export function originCheck(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    const origin = req.header('Origin') || req.header('Referer')
    if (origin) {
        try {
            const allowed = new URL(ORIGIN_ALLOW)
            const requestOrigin = new URL(origin)
            if (
                requestOrigin.origin === allowed.origin ||
                requestOrigin.origin === `${req.protocol}://${req.get('host')}`
            ) {
                return next()
            }
            return next(new ForbiddenError('Недопустимый источник запроса'))
        } catch {
            return next(new ForbiddenError('Недопустимый источник запроса'))
        }
    }
    // Не браузерный клиент (curl и т.п.) — Origin нет, cookie все равно требуются
    return next()
}

export default csrfProtection
