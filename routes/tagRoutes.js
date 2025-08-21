import express from 'express';
import {
  createTag,
  getTags,
  updateTag,
  deleteTag,
} from '../controllers/tagController.js';

const router = express.Router();

router.route('/').post(createTag).get(getTags);
router.route('/:id').put(updateTag).delete(deleteTag);

export default router;
