const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getAllUsers, getUserById, createUser, updateUser,
  deleteUser, getManagers, changePassword,
} = require('../controllers/user.controller');

router.use(protect);
router.get('/', authorize('admin', 'manager'), getAllUsers);
router.get('/managers', authorize('admin'), getManagers);
router.post('/', authorize('admin', 'manager'), createUser);
router.put('/change-password', changePassword);
router.get('/:id', getUserById);
router.put('/:id', authorize('admin', 'manager'), updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
