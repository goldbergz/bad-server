import { Joi, celebrate } from 'celebrate'
import { Types } from 'mongoose'

// без вложенных квантификаторов (ReDoS), до 20 символов
export const phoneRegExp = /^\+?[\d\s\-()]{1,20}$/

export enum PaymentType {
    Card = 'card',
    Online = 'online',
}

const objectIdValidator = (value: string, helpers: Joi.CustomHelpers) => {
    if (Types.ObjectId.isValid(value)) {
        return value
    }
    return helpers.message({ custom: 'Невалидный id' })
}

// Базовая схема пагинации/сортировки для query-параметров
const paginationQuerySchema = Joi.object({
    page: Joi.number().integer().min(1).max(10000).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortField: Joi.string()
        .max(30)
        .pattern(/^[a-zA-Z]+$/)
        .default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
    search: Joi.string().allow('').max(100),
}).unknown(true)

// валидация id
export const validateOrderBody = celebrate({
    body: Joi.object().keys({
        items: Joi.array()
            .items(
                Joi.string().custom((value, helpers) => {
                    if (Types.ObjectId.isValid(value)) {
                        return value
                    }
                    return helpers.message({ custom: 'Невалидный id' })
                })
            )
            .messages({
                'array.empty': 'Не указаны товары',
            }),
        payment: Joi.string()
            .valid(...Object.values(PaymentType))
            .required()
            .messages({
                'string.valid':
                    'Указано не валидное значение для способа оплаты, возможные значения - "card", "online"',
                'string.empty': 'Не указан способ оплаты',
            }),
        email: Joi.string().email().required().messages({
            'string.empty': 'Не указан email',
        }),
        phone: Joi.string().required().pattern(phoneRegExp).messages({
            'string.empty': 'Не указан телефон',
            'string.pattern.base': 'Невалидный номер телефона',
        }),
        address: Joi.string().required().max(200).messages({
            'string.empty': 'Не указан адрес',
            'string.max': 'Максимальная длина поля "address" - 200',
        }),
        total: Joi.number().required().messages({
            'string.empty': 'Не указана сумма заказа',
        }),
        comment: Joi.string().optional().allow('').max(2000).messages({
            'string.max': 'Максимальная длина поля "comment" - 2000',
        }),
    }),
})

// Query-параметры GET /order/all и /order/all/me
export const validateOrdersQuery = celebrate({
    query: paginationQuerySchema.keys({
        status: Joi.string().valid(
            'new',
            'delivering',
            'completed',
            'cancelled'
        ),
        totalAmountFrom: Joi.number().min(0),
        totalAmountTo: Joi.number().min(0),
        orderDateFrom: Joi.date().iso(),
        orderDateTo: Joi.date().iso(),
    }),
})

// Body PATCH /order/:orderNumber
export const validateOrderUpdateBody = celebrate({
    body: Joi.object().keys({
        status: Joi.string()
            .valid('new', 'delivering', 'completed', 'cancelled')
            .required()
            .messages({
                'string.valid': 'Невалидный статус заказа',
                'string.empty': 'Не указан статус заказа',
            }),
    }),
})

export const validateOrderNumberParam = celebrate({
    params: Joi.object().keys({
        orderNumber: Joi.number().integer().min(1).required(),
    }),
})

export const validateObjIdParam = celebrate({
    params: Joi.object().keys({
        id: Joi.string().required().custom(objectIdValidator),
    }),
})

// валидация товара.
// name и link - обязательные поля, name - от 2 до 30 символов
const imageSchema = Joi.object().keys({
    // fileName приходит от сервера загрузки (/upload): /<path>/<slug>.<ext>
    fileName: Joi.string()
        .required()
        .pattern(/^\/[\w\-./]+\.[a-zA-Z]{3,5}$/)
        .max(200)
        .messages({
            'string.pattern.base': 'Невалидное имя файла',
        }),
    originalName: Joi.string().max(255).required(),
})

export const validateProductBody = celebrate({
    body: Joi.object().keys({
        title: Joi.string().required().min(2).max(30).messages({
            'string.min': 'Минимальная длина поля "name" - 2',
            'string.max': 'Максимальная длина поля "name" - 30',
            'string.empty': 'Поле "title" должно быть заполнено',
        }),
        image: imageSchema.required(),
        category: Joi.string().required().max(30).messages({
            'string.empty': 'Поле "category" должно быть заполнено',
            'string.max': 'Максимальная длина поля "category" - 30',
        }),
        description: Joi.string().required().max(3000).messages({
            'string.empty': 'Поле "description" должно быть заполнено',
            'string.max': 'Максимальная длина поля "description" - 3000',
        }),
        price: Joi.number().min(0).allow(null),
    }),
})

export const validateProductUpdateBody = celebrate({
    body: Joi.object().keys({
        title: Joi.string().min(2).max(30).messages({
            'string.min': 'Минимальная длина поля "name" - 2',
            'string.max': 'Максимальная длина поля "name" - 30',
        }),
        image: imageSchema,
        category: Joi.string().max(30),
        description: Joi.string().max(3000),
        price: Joi.number().min(0).allow(null),
    }),
})

// Query GET /product
export const validateProductsQuery = celebrate({
    query: Joi.object({
        page: Joi.number().integer().min(1).max(10000).default(1),
        limit: Joi.number().integer().min(1).max(100).default(5),
        search: Joi.string().allow('').max(100),
    }),
})

export const validateObjId = celebrate({
    params: Joi.object().keys({
        productId: Joi.string().required().custom(objectIdValidator),
    }),
})

export const validateUserBody = celebrate({
    body: Joi.object().keys({
        name: Joi.string().min(2).max(30).messages({
            'string.min': 'Минимальная длина поля "name" - 2',
            'string.max': 'Максимальная длина поля "name" - 30',
        }),
        password: Joi.string().min(6).max(128).required().messages({
            'string.empty': 'Поле "password" должно быть заполнено',
        }),
        email: Joi.string()
            .required()
            .email()
            .message('Поле "email" должно быть валидным email-адресом')
            .messages({
                'string.empty': 'Поле "email" должно быть заполнено',
            }),
    }),
})

// PATCH /auth/me — только явные разрешенные поля, без roles/tokens/password и т.п.
export const validateUserUpdateBody = celebrate({
    body: Joi.object()
        .keys({
            name: Joi.string().min(2).max(30).messages({
                'string.min': 'Минимальная длина поля "name" - 2',
                'string.max': 'Максимальная длина поля "name" - 30',
            }),
            email: Joi.string()
                .email()
                .message('Поле "email" должно быть валидным email-адресом'),
        })
        .min(1)
        .messages({
            'object.min': 'Нет полей для обновления',
        }),
})

// PATCH /customers/:id (admin) — только явные разрешенные поля
export const validateCustomerUpdateBody = celebrate({
    body: Joi.object()
        .keys({
            name: Joi.string().min(2).max(30),
            email: Joi.string().email(),
            phone: Joi.string().pattern(phoneRegExp).allow('').max(20),
        })
        .min(1)
        .messages({
            'object.min': 'Нет полей для обновления',
        }),
})

// Query GET /customers
export const validateCustomersQuery = celebrate({
    query: paginationQuerySchema.keys({
        registrationDateFrom: Joi.date().iso(),
        registrationDateTo: Joi.date().iso(),
        lastOrderDateFrom: Joi.date().iso(),
        lastOrderDateTo: Joi.date().iso(),
        totalAmountFrom: Joi.number().min(0),
        totalAmountTo: Joi.number().min(0),
        orderCountFrom: Joi.number().integer().min(0),
        orderCountTo: Joi.number().integer().min(0),
    }),
})

export const validateAuthentication = celebrate({
    body: Joi.object().keys({
        email: Joi.string()
            .required()
            .email()
            .message('Поле "email" должно быть валидным email-адресом')
            .messages({
                'string.required': 'Поле "email" должно быть заполнено',
            }),
        password: Joi.string().max(128).required().messages({
            'string.empty': 'Поле "password" должно быть заполнено',
        }),
    }),
})
