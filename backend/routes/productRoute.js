import express from 'express'
import { addProduct, deleteProduct, getAllProduct, updateProduct } from '../controllers/productContoller.js'
import { isAdmin, isAuthenticated } from '../middleware/isAuthenicated.js'
import { multipleUpload } from '../middleware/multer.js'

const router = express.Router()

router.post('/add', isAuthenticated, isAdmin, multipleUpload, addProduct)
router.get('/getAllproducts', getAllProduct)
router.delete('/delete/:productId', isAuthenticated, isAdmin, deleteProduct)
router.put('/update/:productId', isAuthenticated, isAdmin, multipleUpload, updateProduct)

export default router