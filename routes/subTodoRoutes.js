import express from 'express';
import {
  createSubTodo,
  updateSubTodo,
  deleteSubTodo,
  reorderSubTodos,
  toggleSubTodoStatus,
} from '../controllers/subTodoController.js';

const router = express.Router();

router.route('/').post(createSubTodo);
router.route('/reorder').post(reorderSubTodos);
router.route('/:id')
  .put(updateSubTodo)
  .delete(deleteSubTodo);

router.route('/:id/toggle-status').put(toggleSubTodoStatus);

export default router;
