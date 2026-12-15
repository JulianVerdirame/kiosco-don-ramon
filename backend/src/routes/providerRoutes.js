
const express = require('express');
const router = express.Router();
const providerController = require('../controllers/providerController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/', authenticateToken, requireAdmin, providerController.getProviders);
router.get('/:id', authenticateToken, requireAdmin, providerController.getProviderById);
router.post('/', authenticateToken, requireAdmin, providerController.createProvider);
router.put('/:id', authenticateToken, requireAdmin, providerController.updateProvider);
router.delete('/:id', authenticateToken, requireAdmin, providerController.deleteProvider);

module.exports = router;
