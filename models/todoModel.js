import mongoose from 'mongoose';

const todoSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    deadline: {
      type: Date,
      get: (v) => v?.getTime(),
      set: (v) => (v ? new Date(v) : undefined),
    },
    state: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'State',
      required: true,
    },
    tagIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tag',
      },
    ],
    doneAt: {
      type: Date,
      get: (v) => v?.getTime(),
      set: (v) => (v ? new Date(v) : undefined),
    },
    inProgressAt: {
      type: Date,
      get: (v) => v?.getTime(),
      set: (v) => (v ? new Date(v) : undefined),
    },
    order: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Employee',
    },
  },
  {
    timestamps: true,
  }
);

// Add virtual for subTodos
todoSchema.virtual('subTodos', {
  ref: 'SubTodo', // The model to use
  localField: '_id', // Find subTodos where `localField`
  foreignField: 'todoId', // is equal to `foreignField`
  options: { sort: { order: 1 } }, // Sort subTodos by order
});

// Configure toJSON and toObject
todoSchema.set('toJSON', {
  virtuals: true,
  getters: true,
  transform: (doc, ret) => {
    // Convert Date objects to timestamps
    const dateFields = ['createdAt', 'updatedAt', 'deadline', 'doneAt'];
    dateFields.forEach((field) => {
      if (ret[field]) {
        ret[field] = new Date(ret[field]).getTime();
      }
    });
    return ret;
  },
});

todoSchema.set('toObject', {
  virtuals: true,
  getters: true,
  transform: (doc, ret) => {
    // Convert Date objects to timestamps
    const dateFields = ['createdAt', 'updatedAt', 'deadline', 'doneAt'];
    dateFields.forEach((field) => {
      if (ret[field]) {
        ret[field] = new Date(ret[field]).getTime();
      }
    });
    return ret;
  },
});

const Todo = mongoose.model('Todo', todoSchema);

export default Todo;
