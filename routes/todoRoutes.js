import express from 'express';
import {
  createTodo,
  getTodos,
  getTodosByStateId,
  updateTodo,
  deleteTodo,
  reorderTodos,
  updateTodoStatus,
} from '../controllers/todoController.js';

const router = express.Router();

router.route('/').post(createTodo).get(getTodos);
router.route('/reorder').post(reorderTodos);
router.route('/state/:stateId').get(getTodosByStateId);
router.route('/:id').put(updateTodo).delete(deleteTodo);
router.route('/:id/status').put(updateTodoStatus);

export default router;
