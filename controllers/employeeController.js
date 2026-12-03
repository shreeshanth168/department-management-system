const Employee = require("../models/Employee");
const Department = require("../models/Department");

// POST /api/employees
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, phone, position, salary, department } = req.body;

    if (!name || !email || !position || !department) {
      return res
        .status(400)
        .json({ message: "Name, email, position and department are required" });
    }

    const departmentExists = await Department.findById(department);
    if (!departmentExists) {
      return res.status(404).json({ message: "Department not found" });
    }

    const emailExists = await Employee.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: "Employee email already exists" });
    }

    const employee = await Employee.create({
      name,
      email,
      phone,
      position,
      salary,
      department,
    });
    res.status(201).json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/employees  (optional filter: /api/employees?department=ID)
exports.getEmployees = async (req, res) => {
  try {
    const filter = {};
    if (req.query.department) {
      filter.department = req.query.department;
    }

    const employees = await Employee.find(filter).populate("department", "name");
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/employees/:id
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate(
      "department",
      "name description"
    );
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const { department } = req.body;

    if (department) {
      const departmentExists = await Department.findById(department);
      if (!departmentExists) {
        return res.status(404).json({ message: "Department not found" });
      }

      // if this employee is head of their old department and is being moved, remove them as head
      await Department.updateOne(
        { head: req.params.id, _id: { $ne: department } },
        { head: null }
      );
    }

    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("department", "name");

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/employees/:id
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // if this employee was a department head, clear that field
    await Department.updateOne({ head: employee._id }, { head: null });

    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};