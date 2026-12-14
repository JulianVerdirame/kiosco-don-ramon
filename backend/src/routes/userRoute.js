const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.post('/login', userController.login);
router.post('/register', authenticateToken, requireAdmin, userController.register);
router.get('/', authenticateToken, userController.getUsers);
router.get('/:id', authenticateToken, userController.getUserById);
router.patch('/:id', authenticateToken, userController.updateUser);
router.delete('/:id', authenticateToken, requireAdmin, userController.deleteUser);

module.exports = router;