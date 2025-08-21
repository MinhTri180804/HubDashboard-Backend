import SubTodo from '../models/subTodoModel.js';

const createSubTodo = async (req, res) => {
  const { todoId, name } = req.body;

  const subTodo = new SubTodo({
    todoId,
    name,
  });

  try {
    const createdSubTodo = await subTodo.save();
    res.status(201).json(createdSubTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateSubTodo = async (req, res) => {
  const { name, isDone } = req.body;

  try {
    const subTodo = await SubTodo.findById(req.params.id);

    if (subTodo) {
      subTodo.name = name || subTodo.name;
      subTodo.isDone = isDone === undefined ? subTodo.isDone : isDone;

      const updatedSubTodo = await subTodo.save();
      res.json(updatedSubTodo);
    } else {
      res.status(404).json({ message: 'SubTodo not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteSubTodo = async (req, res) => {
  try {
    const subTodo = await SubTodo.findById(req.params.id);

    if (subTodo) {
      await subTodo.deleteOne();
      res.json({ message: 'SubTodo removed' });
    } else {
      res.status(404).json({ message: 'SubTodo not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reorderSubTodos = async (req, res) => {
  try {
    const { subTodos } = req.body;

    await Promise.all(
      subTodos.map(({ id, order }) =>
        SubTodo.findByIdAndUpdate(id, { order }, { new: true })
      )
    );

    res.json({ message: 'SubTodos reordered successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const toggleSubTodoStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isDone } = req.body;

    if (typeof isDone !== 'boolean') {
      return res.status(400).json({ message: 'isDone must be a boolean value' });
    }

    const subTodo = await SubTodo.findByIdAndUpdate(
      id,
      { isDone },
      { new: true, runValidators: true }
    );

    if (!subTodo) {
      return res.status(404).json({ message: 'SubTodo not found' });
    }

    res.json(subTodo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export { 
  createSubTodo, 
  updateSubTodo, 
  deleteSubTodo, 
  reorderSubTodos, 
  toggleSubTodoStatus 
};
