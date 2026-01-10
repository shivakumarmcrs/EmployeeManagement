import api from "../service/api"
import { useEffect, useState } from "react"
import { 
  FaPlus, FaTimes, FaSave, FaUserPlus, FaEdit, FaTrash, FaEye, 
  FaCheckSquare, FaSquare, FaTrashAlt 
} from "react-icons/fa"

export default function EmployeeList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [selectedEmployees, setSelectedEmployees] = useState([]); // For bulk selection
  const [newEmployee, setNewEmployee] = useState({
    fullName: "",
    email: "",
    department: "",
    designation: "",
    salary: 0,
    dateOfJoining: new Date().toISOString().split('T')[0],
    isActive: true
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('Employee');
      setData(res.data);
      setSelectedEmployees([]); // Clear selections when data refreshes
      setLoading(false);
    } catch (error) {
      alert("Error fetching employees: " + error.message);
      setLoading(false);
    }
  };

  // Calculate stats
  const totalEmployees = data.length;
  const activeEmployees = data.filter(emp => emp.isActive).length;
  const totalDepartments = [...new Set(data.map(emp => emp.department))].length;
  const averageSalary = data.length > 0 
    ? (data.reduce((acc, emp) => acc + (emp.salary || 0), 0) / data.length).toFixed(2)
    : '0.00';

  // Bulk selection handlers
  const handleSelectAll = () => {
    if (selectedEmployees.length === data.length) {
      // If all are selected, deselect all
      setSelectedEmployees([]);
    } else {
      // Select all
      setSelectedEmployees(data.map(emp => emp.id || emp.employeeId));
    }
  };

  const handleSelectEmployee = (employeeId) => {
    setSelectedEmployees(prev => {
      if (prev.includes(employeeId)) {
        return prev.filter(id => id !== employeeId);
      } else {
        return [...prev, employeeId];
      }
    });
  };

  const handleBulkDelete = () => {
    if (selectedEmployees.length === 0) {
      alert("Please select at least one employee to delete.");
      return;
    }
    setShowBulkDeleteModal(true);
  };

  const handleBulkDeleteConfirm = async () => {
    try {
      setBulkDeleting(true);
      
      // Delete each selected employee
      for (const employeeId of selectedEmployees) {
        await api.delete(`Employee/${employeeId}`);
      }
      
      // Refresh the employee list
      await fetchData();
      
      // Close modal
      setShowBulkDeleteModal(false);
      
      alert(`Successfully deleted ${selectedEmployees.length} employee(s)!`);
    } catch (error) {
      console.error("Bulk delete error:", error);
      alert("Error deleting employees: " + error.message);
    } finally {
      setBulkDeleting(false);
    }
  };

  // Handle modal open for Add
  const handleAddEmployee = () => {
    setNewEmployee({
      fullName: "",
      email: "",
      department: "",
      designation: "",
      salary: 0,
      dateOfJoining: new Date().toISOString().split('T')[0],
      isActive: true
    });
    setFormErrors({});
    setModalMode('add');
    setShowModal(true);
  };

  // Handle Edit button click
  const handleEditClick = (employee) => {
    setSelectedEmployee(employee);
    setNewEmployee({
      fullName: employee.fullName || "",
      email: employee.email || "",
      department: employee.department || "",
      designation: employee.designation || "",
      salary: employee.salary || 0,
      dateOfJoining: employee.dateOfJoining 
        ? new Date(employee.dateOfJoining).toISOString().split('T')[0] 
        : new Date().toISOString().split('T')[0],
      isActive: employee.isActive || true
    });
    setFormErrors({});
    setModalMode('edit');
    setShowModal(true);
  };

  // Handle View button click
  const handleViewClick = (employee) => {
    setSelectedEmployee(employee);
    setShowViewModal(true);
  };

  // Handle Delete button click
  const handleDeleteClick = (employee) => {
    setEmployeeToDelete(employee);
    setShowDeleteModal(true);
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewEmployee(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              type === 'number' ? parseFloat(value) || 0 : value
    }));
    
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Form validation
  const validateForm = () => {
    const errors = {};
    
    if (!newEmployee.fullName.trim()) {
      errors.fullName = "Full name is required";
    }
    
    if (!newEmployee.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(newEmployee.email)) {
      errors.email = "Email is invalid";
    }
    
    if (!newEmployee.department.trim()) {
      errors.department = "Department is required";
    }
    
    if (!newEmployee.designation.trim()) {
      errors.designation = "Designation is required";
    }
    
    if (newEmployee.salary <= 0) {
      errors.salary = "Salary must be greater than 0";
    }
    
    if (!newEmployee.dateOfJoining) {
      errors.dateOfJoining = "Date of joining is required";
    }
    
    return errors;
  };

  // Handle form submit for Add/Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Create employee data
      const employeeData = {
        fullName: newEmployee.fullName,
        email: newEmployee.email,
        department: newEmployee.department,
        designation: newEmployee.designation,
        salary: parseFloat(newEmployee.salary),
        dateOfJoining: new Date(newEmployee.dateOfJoining).toISOString(),
        isActive: newEmployee.isActive
      };
      
      if (modalMode === 'add') {
        // Add new employee
        const response = await api.post('Employee', employeeData);
      } else if (modalMode === 'edit' && selectedEmployee) {
        // Update existing employee
        const employeeId = selectedEmployee.id || selectedEmployee.employeeId;
        const empid = { employeeId: employeeId };
        const response = await api.put(`Employee`, { ...employeeData, ...empid });
      }
      
      // Refresh the employee list
      await fetchData();
      
      // Close modal and reset form
      setShowModal(false);
      setNewEmployee({
        fullName: "",
        email: "",
        department: "",
        designation: "",
        salary: 0,
        dateOfJoining: new Date().toISOString().split('T')[0],
        isActive: true
      });
      
      alert(`Employee ${modalMode === 'add' ? 'added' : 'updated'} successfully!`);
    } catch (error) {
      console.error("Error details:", error);
      
      let errorMessage = `Error ${modalMode === 'add' ? 'adding' : 'updating'} employee`;
      
      if (error.response) {
        if (error.response.status === 500) {
          errorMessage = "Server error. Please check the console for details.";
        } else if (error.response.data) {
          errorMessage = `Error ${error.response.status}: ${JSON.stringify(error.response.data)}`;
        } else {
          errorMessage = `Error ${error.response.status}: ${error.response.statusText}`;
        }
      } else if (error.request) {
        errorMessage = "No response from server. Check your network connection.";
      } else {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete confirmation
  const handleDeleteConfirm = async () => {
    if (!employeeToDelete) return;
    
    try {
      setDeleting(true);
      const employeeId = employeeToDelete.id || employeeToDelete.employeeId;
      
      // Delete employee
      await api.delete(`Employee/${employeeId}`);
      
      // Refresh the employee list
      await fetchData();
      
      // Close delete modal
      setShowDeleteModal(false);
      setEmployeeToDelete(null);
      
      alert("Employee deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert("Error deleting employee: " + error.message);
    } finally {
      setDeleting(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div>
      {/* Header with Add Button */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employee Management Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your organization's employees efficiently</p>
        </div>
        <div className="flex gap-3">
          {selectedEmployees.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg transition duration-200 shadow-md hover:shadow-lg"
            >
              <FaTrashAlt />
              Delete Selected ({selectedEmployees.length})
            </button>
          )}
          <button
            onClick={handleAddEmployee}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition duration-200 shadow-md hover:shadow-lg"
          >
            <FaUserPlus />
            Add New Employee
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Employees</h3>
          <p className="text-3xl font-bold text-gray-900">{totalEmployees}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Active Employees</h3>
          <p className="text-3xl font-bold text-gray-900">{activeEmployees}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Departments</h3>
          <p className="text-3xl font-bold text-gray-900">{totalDepartments}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Average Salary</h3>
          <p className="text-3xl font-bold text-gray-900">{averageSalary}</p>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedEmployees.length > 0 && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-blue-700 font-medium">
              {selectedEmployees.length} employee(s) selected
            </span>
          </div>
          <button
            onClick={() => setSelectedEmployees([])}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Clear Selection
          </button>
        </div>
      )}

      {/* Employee Table Section */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Employee List</h2>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={data.length > 0 && selectedEmployees.length === data.length}
                onChange={handleSelectAll}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-600">Select All</span>
            </label>
          </div>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-500 mb-4">No employees found</p>
            <button
              onClick={handleAddEmployee}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              <FaUserPlus />
              Add Your First Employee
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Select
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Designation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salary</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((employee) => {
                  const employeeId = employee.id || employee.employeeId;
                  const isSelected = selectedEmployees.includes(employeeId);
                  
                  return (
                    <tr 
                      key={employeeId} 
                      className={`hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectEmployee(employeeId)}
                          className="rounded border-gray-300"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          {employeeId}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{employee.fullName}</div>
                          <div className="text-sm text-gray-500">{employee.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {employee.department}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{employee.designation}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${employee.salary?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          employee.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {employee.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleViewClick(employee)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => handleEditClick(employee)}
                            className="text-green-600 hover:text-green-900"
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(employee)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
          <span className="text-sm text-gray-600">
            Showing {data.length} employee(s)
          </span>
          {selectedEmployees.length > 0 && (
            <span className="text-sm text-blue-600 font-medium">
              {selectedEmployees.length} selected
            </span>
          )}
        </div>
      </div>

      {/* Add/Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  {modalMode === 'add' ? <FaUserPlus className="text-blue-600" /> : <FaEdit className="text-green-600" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {modalMode === 'add' ? 'Add New Employee' : 'Edit Employee'}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {modalMode === 'add' ? 'Fill in the employee details below' : `Editing: ${selectedEmployee?.fullName}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition duration-200"
              >
                <FaTimes className="text-gray-500" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={newEmployee.fullName}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.fullName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="John Doe"
                  />
                  {formErrors.fullName && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.fullName}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={newEmployee.email}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="john.doe@company.com"
                  />
                  {formErrors.email && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                  )}
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department *
                  </label>
                  <select
                    name="department"
                    value={newEmployee.department}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.department ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select Department</option>
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="Operations">Operations</option>
                  </select>
                  {formErrors.department && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.department}</p>
                  )}
                </div>

                {/* Designation */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Designation *
                  </label>
                  <input
                    type="text"
                    name="designation"
                    value={newEmployee.designation}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.designation ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Software Engineer"
                  />
                  {formErrors.designation && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.designation}</p>
                  )}
                </div>

                {/* Salary */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Salary *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <input
                      type="number"
                      name="salary"
                      value={newEmployee.salary}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      className={`w-full pl-8 pr-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.salary ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="50000"
                    />
                  </div>
                  {formErrors.salary && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.salary}</p>
                  )}
                </div>

                {/* Date of Joining */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Joining *
                  </label>
                  <input
                    type="date"
                    name="dateOfJoining"
                    value={newEmployee.dateOfJoining}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.dateOfJoining ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.dateOfJoining && (
                    <p className="text-red-500 text-sm mt-1">{formErrors.dateOfJoining}</p>
                  )}
                </div>

                {/* Active Status */}
                <div className="md:col-span-2 flex items-center mt-4">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    checked={newEmployee.isActive}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                    Active Employee
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 pt-6 mt-6 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50"
                >
                  <FaSave />
                  {submitting ? (modalMode === 'add' ? 'Adding...' : 'Updating...') : (modalMode === 'add' ? 'Add Employee' : 'Update Employee')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && employeeToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FaTrash className="text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Delete Employee</h2>
              </div>
              
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete <span className="font-semibold">{employeeToDelete.fullName}</span>? This action cannot be undone.
              </p>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-700">
                  <strong>Warning:</strong> This will permanently remove the employee record.
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setEmployeeToDelete(null);
                  }}
                  className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 disabled:opacity-50"
                >
                  <FaTrash />
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FaTrashAlt className="text-red-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Delete Selected Employees</h2>
              </div>
              
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete <span className="font-semibold">{selectedEmployees.length} selected employee(s)</span>? This action cannot be undone.
              </p>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-700">
                  <strong>Warning:</strong> This will permanently remove {selectedEmployees.length} employee record(s).
                </p>
                <p className="text-sm text-red-700 mt-2">
                  Selected employees: {selectedEmployees.length}
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowBulkDeleteModal(false)}
                  className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
                  disabled={bulkDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDeleteConfirm}
                  disabled={bulkDeleting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 disabled:opacity-50"
                >
                  <FaTrashAlt />
                  {bulkDeleting ? 'Deleting...' : `Delete ${selectedEmployees.length} Employee(s)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Employee Details Modal */}
      {showViewModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FaEye className="text-blue-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Employee Details</h2>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition duration-200"
                >
                  <FaTimes className="text-gray-500" />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Personal Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Personal Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Full Name</p>
                      <p className="font-medium">{selectedEmployee.fullName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium">{selectedEmployee.email}</p>
                    </div>
                  </div>
                </div>
                
                {/* Job Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Job Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Department</p>
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {selectedEmployee.department}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Designation</p>
                      <p className="font-medium">{selectedEmployee.designation}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Salary</p>
                      <p className="font-medium">${selectedEmployee.salary?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Date of Joining</p>
                      <p className="font-medium">{formatDate(selectedEmployee.dateOfJoining)}</p>
                    </div>
                  </div>
                </div>
                
                {/* Status */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Status</h3>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
                      selectedEmployee.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedEmployee.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <p className="text-sm text-gray-600">
                      {selectedEmployee.isActive 
                        ? 'Employee is currently active' 
                        : 'Employee is currently inactive'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-6 mt-6 border-t">
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition duration-200"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    handleEditClick(selectedEmployee);
                  }}
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  <FaEdit />
                  Edit Employee
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}