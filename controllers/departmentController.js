const Department = require("../models/Department");
const Employee = require("../models/Employee");

// POST /api/departments
exports.createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Department name is required" });
    }

    const exists = await Department.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: "Department already exists" });
    }

    const department = await Department.create({ name, description });
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/departments
exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().populate("head", "name email position");
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/departments/:id  (also shows the employees in it)
exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id).populate(
      "head",
      "name email position"
    );
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }

    const employees = await Employee.find({ department: department._id });
    res.json({ department, employees });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/departments/:id
exports.updateDepartment = async (req, res) => {
  try {
    const { name, description, head } = req.body;

    if (head) {
      const employee = await Employee.findById(head);
      if (!employee) {
        return res.status(404).json({ message: "Head employee not found" });
      }
      if (employee.department.toString() !== req.params.id) {
        return res
          .status(400)
          .json({ message: "Head must be an employee of this department" });
      }
    }

    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { name, description, head },
      { new: true, runValidators: true }
    ).populate("head", "name email position");

    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/departments/:id
exports.deleteDepartment = async (req, res) => {
  try {
    const employeeCount = await Employee.countDocuments({
      department: req.params.id,
    });
    if (employeeCount > 0) {
      return res.status(400).json({
        message: "Cannot delete a department that still has employees",
      });
    }

    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.json({ message: "Department deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};