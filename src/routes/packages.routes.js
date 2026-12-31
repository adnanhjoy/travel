const express = require('express');
const { createPackages, getAllPackages, getSinglePackage, updatePackage, deletePackage } = require('../controllers/packages.controller');
const authGuard = require('../middleware/auth');
const router = express.Router();

router.post('/', authGuard(['admin']), createPackages);
router.get('/', getAllPackages);
router.get('/:id', getSinglePackage);
router.put('/:id', authGuard(['admin']), updatePackage);
router.delete('/:id', authGuard(['admin']), deletePackage)

module.exports = router;
