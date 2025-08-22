import State from '../models/stateModel.js';
import Todo from '../models/todoModel.js';

// Get all states
const getStates = async (req, res) => {
  try {
    const states = await State.find().sort('order');
    res.json(states);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new state
const createState = async (req, res) => {
  const { name, order, isDefault = false } = req.body;

  try {
    const state = new State({
      name,
      order: order || 0,
      isDefault,
    });

    const newState = await state.save();
    res.status(201).json(newState);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a state
const updateState = async (req, res) => {
  const { id } = req.params;
  const { name, order } = req.body;

  try {
    const updatedState = await State.findByIdAndUpdate(
      id,
      {
        name,
        order,
        updatedAt: Date.now(),
      },
      { new: true }
    );

    if (!updatedState) {
      return res.status(404).json({ message: 'State not found' });
    }

    res.json(updatedState);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a state
const deleteState = async (req, res) => {
  const { id } = req.params;

  try {
    const state = await State.findById(id);
    if (!state) {
      return res.status(404).json({ message: 'State not found' });
    }

    // Check if this is the last state
    const stateCount = await State.countDocuments();
    if (stateCount === 1) {
      return res.status(400).json({ message: 'Cannot delete the last state' });
    }

    // First, delete all todos associated with this state
    await Todo.deleteMany({ state: id });

    // Then delete the state
    await State.findByIdAndDelete(id);
    res.json({ message: 'State removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { getStates, createState, updateState, deleteState };
