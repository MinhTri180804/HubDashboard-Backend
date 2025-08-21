import Tag from '../models/tagModel.js';

// @desc    Create a new tag
// @route   POST /api/tags
// @access  Private
const createTag = async (req, res) => {
  const { name, color } = req.body;
  const tag = new Tag({
    name,
    color,
  });

  try {
    const createdTag = await tag.save();
    res.status(201).json(createdTag);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all tags
// @route   GET /api/tags
// @access  Private
const getTags = async (req, res) => {
  try {
    const tags = await Tag.find({});
    res.json(tags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a tag
// @route   PUT /api/tags/:id
// @access  Private
const updateTag = async (req, res) => {
  const { name, color } = req.body;

  try {
    const tag = await Tag.findById(req.params.id);

    if (tag) {
      // In a real app, you'd check if tag.createdBy.toString() === req.user._id.toString()
      tag.name = name || tag.name;
      tag.color = color || tag.color;

      const updatedTag = await tag.save();
      res.json(updatedTag);
    } else {
      res.status(404).json({ message: 'Tag not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a tag
// @route   DELETE /api/tags/:id
// @access  Private
const deleteTag = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);

    if (tag) {
      // In a real app, you'd check if tag.createdBy.toString() === req.user._id.toString()
      await tag.deleteOne();
      res.json({ message: 'Tag removed' });
    } else {
      res.status(404).json({ message: 'Tag not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { createTag, getTags, updateTag, deleteTag };
