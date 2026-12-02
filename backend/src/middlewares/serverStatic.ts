import { NextFunction, Request, Response } from 'express'
import fs from 'fs'
import path from 'path'

export default function serveStatic(baseDir: string) {
    const normalizedBaseDir = path.resolve(baseDir)
    return (req: Request, res: Response, next: NextFunction) => {
        // Нормализуем и защищаемся от path traversal: путь обязан
        // остаться внутри baseDir
        const filePath = path.resolve(normalizedBaseDir, `.${req.path}`)

        if (
            filePath !== normalizedBaseDir &&
            !filePath.startsWith(normalizedBaseDir + path.sep)
        ) {
            return next()
        }

        fs.access(filePath, fs.constants.F_OK, (err) => {
            if (err) {
                // Файл не существует, отдаем дальше мидлварам
                return next()
            }
            return res.sendFile(filePath, (sendErr) => {
                if (sendErr) {
                    next(sendErr)
                }
            })
        })
    }
}
