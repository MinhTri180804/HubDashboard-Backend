import mongoose from 'mongoose';

const subTodoSchema = mongoose.Schema(
  {
    todoId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Todo',
    },
    name: {
      type: String,
      required: true,
    },
    isDone: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true
  }
);

// Configure toJSON and toObject
subTodoSchema.set('toJSON', { 
  virtuals: true,
  getters: true,
  transform: (doc, ret) => {
    // Convert Date objects to timestamps
    const dateFields = ['createdAt', 'updatedAt'];
    dateFields.forEach(field => {
      if (ret[field]) {
        ret[field] = new Date(ret[field]).getTime();
      }
    });
    return ret;
  }
});

subTodoSchema.set('toObject', { 
  virtuals: true,
  getters: true,
  transform: (doc, ret) => {
    // Convert Date objects to timestamps
    const dateFields = ['createdAt', 'updatedAt'];
    dateFields.forEach(field => {
      if (ret[field]) {
        ret[field] = new Date(ret[field]).getTime();
      }
    });
    return ret;
  }
});

const SubTodo = mongoose.model('SubTodo', subTodoSchema);

export default SubTodo;
