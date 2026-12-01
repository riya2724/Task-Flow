const express = require('express');
const router = express.Router();
const {
  getTasks, createTask, getTask, updateTask,
  deleteTask, toggleComplete, reorderTasks, getStats,
} = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');

// All task routes require authentication
router.use(protect);

router.get('/stats',       getStats);
router.put('/reorder',     reorderTasks);
router.get('/',            getTasks);
router.post('/',           createTask);
router.get('/:id',         getTask);
router.put('/:id',         updateTask);
router.delete('/:id',      deleteTask);
router.patch('/:id/toggle', toggleComplete);

module.exports = router;
