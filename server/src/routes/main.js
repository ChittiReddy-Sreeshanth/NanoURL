require('dotenv').config()
const express = require('express')
const { urlPost, urlGet, tokenDelete, urlStats, urlDelete, verifyPassword } = require('../controllers/zkController')

const router = express.Router()

router.post('/url', urlPost)
router.post('/verify-password', verifyPassword)
router.get('/url/:identifier', urlGet)
router.delete('/url/:identifier', urlDelete)
router.get('/stats/:identifier', urlStats)
router.get('/del', tokenDelete)

module.exports = router