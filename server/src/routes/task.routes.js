const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getAllTasks, getTaskById, createTask,
  updateTask, deleteTask, addComment, getTaskStats,
} = require('../controllers/task.controller');

router.use(protect);
router.get('/stats', getTaskStats);
router.get('/', getAllTasks);
router.post('/', authorize('admin', 'manager'), createTask);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.delete('/:id', authorize('admin', 'manager'), deleteTask);
router.post('/:id/comment', addComment);

module.exports = router;
