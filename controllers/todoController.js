import Todo from '../models/todoModel.js';
import State from '../models/stateModel.js';
import SubTodo from '../models/subTodoModel.js';

const createTodo = async (req, res) => {
  const {
    name,
    assignedTo,
    deadline,
    state,
    tagIds,
    createdBy,
    subTodos = [],
  } = req.body;

  const todo = new Todo({
    name,
    assignedTo,
    deadline,
    state,
    tagIds,
    createdBy,
  });

  try {
    const createdTodo = await todo.save();

    // Create subTodos if provided
    if (subTodos && subTodos.length > 0) {
      const subTodosToCreate = subTodos.map((subTodo) => ({
        ...subTodo,
        todoId: createdTodo._id,
      }));

      await SubTodo.insertMany(subTodosToCreate);
    }

    const populatedTodo = await Todo.findById(createdTodo._id)
      .populate('assignedTo', 'fullName avatar')
      .populate('createdBy', 'fullName avatar')
      .populate('tagIds')
      .populate('state')
      .populate({
        path: 'subTodos',
        options: { sort: { order: 1 } },
      });

    res.status(201).json(populatedTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getTodos = async (req, res) => {
  const { state, tag, assignee } = req.query;
  const filter = {};

  if (state) filter.state = state;
  if (tag) filter.tagIds = tag;
  if (assignee) filter.assignedTo = assignee;

  try {
    const todos = await Todo.find(filter)
      .populate('assignedTo', 'fullName avatar')
      .populate('createdBy', 'fullName avatar')
      .populate('tagIds')
      .populate('state')
      .populate({
        path: 'subTodos',
        options: { sort: { order: 1 } },
      });

    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTodo = async (req, res) => {
  const { name, assignedTo, deadline, state, tagIds } = req.body;

  try {
    const todo = await Todo.findById(req.params.id);

    if (todo) {
      todo.name = name || todo.name;
      todo.assignedTo = assignedTo || todo.assignedTo;
      todo.deadline = deadline || todo.deadline;
      todo.state = state || todo.state;
      todo.tagIds = tagIds || todo.tagIds;

      const updatedTodo = await todo.save();

      const populatedTodo = await Todo.findById(updatedTodo._id)
        .populate('assignedTo', 'fullName avatar')
        .populate('createdBy', 'fullName avatar')
        .populate('tagIds')
        .populate('state')
        .populate({
          path: 'subTodos',
          options: { sort: { order: 1 } },
        });

      res.json(populatedTodo);
    } else {
      res.status(404).json({ message: 'Todo not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (todo) {
      await todo.deleteOne();
      res.json({ message: 'Todo removed' });
    } else {
      res.status(404).json({ message: 'Todo not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reorderTodos = async (req, res) => {
  const { orderedIds } = req.body;
  try {
    const promises = orderedIds.map((id, index) =>
      Todo.findByIdAndUpdate(id, { order: index })
    );
    await Promise.all(promises);
    res.json({ message: 'Todos reordered successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateTodoStatus = async (req, res) => {
  const { state } = req.body;

  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    // Get the state document to check the state name
    const stateDoc = await State.findById(state);
    if (!stateDoc) {
      return res.status(404).json({ message: 'State not found' });
    }

    const oldStateId = todo.state;
    todo.state = state;

    // Update timestamps based on state changes
    if (stateDoc.name === 'completed' && !todo.doneAt) {
      todo.doneAt = new Date();
      // Clear inProgressAt when marked as completed
      todo.inProgressAt = undefined;
    } else if (stateDoc.name !== 'completed' && todo.doneAt) {
      todo.doneAt = undefined;
    }

    // Update inProgressAt when todo is marked as in-progress
    if (stateDoc.name === 'in progress' && !todo.inProgressAt) {
      todo.inProgressAt = new Date();
    } else if (stateDoc.name !== 'in progress' && todo.inProgressAt) {
      todo.inProgressAt = undefined;
    }

    const updatedTodo = await todo.save();

    const populatedTodo = await Todo.findById(updatedTodo._id)
      .populate('assignedTo', 'fullName avatar')
      .populate('createdBy', 'fullName avatar')
      .populate('tagIds')
      .populate('state')
      .populate({
        path: 'subTodos',
        options: { sort: { order: 1 } },
      });

    res.json(populatedTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getTodosByStateId = async (req, res) => {
  const { stateId } = req.params;

  try {
    const todos = await Todo.find({ state: stateId })
      .populate('assignedTo', 'fullName avatar')
      .populate('createdBy', 'fullName avatar')
      .populate('tagIds')
      .populate('state')
      .populate({
        path: 'subTodos',
        options: { sort: { order: 1 } },
      });

    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createTodo,
  getTodos,
  getTodosByStateId,
  updateTodo,
  deleteTodo,
  reorderTodos,
  updateTodoStatus,
};
