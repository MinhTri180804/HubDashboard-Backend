import express from 'express';
import {
  getStates,
  createState,
  updateState,
  deleteState,
} from '../controllers/stateController.js';

const router = express.Router();

router.route('/').get(getStates).post(createState);

router.route('/:id').put(updateState).delete(deleteState);

export default router;
