import { Router } from 'express'
import {
    deleteCustomer,
    getCustomerById,
    getCustomers,
    updateCustomer,
} from '../controllers/customers'
import auth from '../middlewares/auth'
import {
    validateCustomerUpdateBody,
    validateCustomersQuery,
    validateObjIdParam,
} from '../middlewares/validations'
// Все маршруты /customers — только для админа
const customerRouter = Router()

customerRouter.get('/', auth, validateCustomersQuery, getCustomers)
customerRouter.get('/:id', auth, validateObjIdParam, getCustomerById)
customerRouter.patch(
    '/:id',
    auth,
    validateObjIdParam,
    validateCustomerUpdateBody,
    updateCustomer
)
customerRouter.delete('/:id', auth, validateObjIdParam, deleteCustomer)

export default customerRouter
