import { ErrorRequestHandler } from 'express'
import { MulterError } from 'multer'

const isDev = process.env.NODE_ENV !== 'production'

const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    // Ошибки загрузки файлов (превышен лимит и т.п.) — клиентские
    if (err instanceof MulterError) {
        const message =
            err.code === 'LIMIT_FILE_SIZE'
                ? 'Файл слишком большой'
                : 'Ошибка загрузки файла'
        res.status(400).send({ message })
        return next()
    }

    const statusCode = err.statusCode || 500
    const message =
        statusCode === 500 ? 'На сервере произошла ошибка' : err.message

    // полный стек только в dev, чтобы не раздувать логи под нагрузкой
    if (statusCode >= 500) {
        // eslint-disable-next-line no-console
        console.error(isDev ? err : `${err.name}: ${err.message}`)
    }

    res.status(statusCode).send({ message })

    next()
}

export default errorHandler
