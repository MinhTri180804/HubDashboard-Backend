import Employee from '../models/employeeModel.js';

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Public
const createEmployee = async (req, res) => {
  const { fullName, avatar } = req.body;

  try {
    const employee = new Employee({
      fullName,
      avatar,
    });

    const createdEmployee = await employee.save();
    res.status(201).json(createdEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all employees
// @route   GET /api/employees
// @access  Public
const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({});
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an employee
// @route   PUT /api/employees/:id
// @access  Public
const updateEmployee = async (req, res) => {
  const { fullName, avatar } = req.body;

  try {
    const employee = await Employee.findById(req.params.id);

    if (employee) {
      employee.fullName = fullName || employee.fullName;
      employee.avatar = avatar || employee.avatar;

      const updatedEmployee = await employee.save();
      res.json(updatedEmployee);
    } else {
      res.status(404).json({ message: 'Employee not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an employee
// @route   DELETE /api/employees/:id
// @access  Public
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (employee) {
      await employee.deleteOne();
      res.json({ message: 'Employee removed' });
    } else {
      res.status(404).json({ message: 'Employee not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { createEmployee, getEmployees, updateEmployee, deleteEmployee };
