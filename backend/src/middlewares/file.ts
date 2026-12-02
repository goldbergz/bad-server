import { Request, Express } from 'express'
import multer, { FileFilterCallback } from 'multer'
import { mkdirSync } from 'fs'
import { extname, join } from 'path'
import uniqueSlug from 'unique-slug'
import { UPLOAD_MAX_FILE_SIZE } from '../config'

const EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp'])

type DestinationCallback = (error: Error | null, destination: string) => void
type FileNameCallback = (error: Error | null, filename: string) => void

const storage = multer.diskStorage({
    destination: (
        _req: Request,
        _file: Express.Multer.File,
        cb: DestinationCallback
    ) => {
        const destinationPath = join(
            __dirname,
            process.env.UPLOAD_PATH_TEMP
                ? `../public/${process.env.UPLOAD_PATH_TEMP}`
                : '../public'
        )

        mkdirSync(destinationPath, { recursive: true })

        cb(null, destinationPath)
    },

    filename: (
        _req: Request,
        file: Express.Multer.File,
        cb: FileNameCallback
    ) => {
        // оригинальному имени не доверяем
        const extension = extname(file.originalname).toLowerCase()
        if (!EXTENSIONS.has(extension)) {
            return cb(new Error('Недопустимое расширение файла'), '')
        }
        cb(null, `${uniqueSlug()}${extension}`)
    },
})

const types = [
    'image/png',
    'image/jpg',
    'image/jpeg',
    'image/gif',
    'image/webp',
]

const fileFilter = (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    if (!types.includes(file.mimetype)) {
        return cb(null, false)
    }

    return cb(null, true)
}

export default multer({
    storage,
    fileFilter,
    limits: {
        fileSize: UPLOAD_MAX_FILE_SIZE,
        files: 1,
        fields: 10,
        fieldNameSize: 100,
        fieldSize: 1024 * 64,
    },
})
