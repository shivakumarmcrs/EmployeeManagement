import React, { useState, useEffect } from 'react';
import { FaCalendarCheck, FaUser, FaCalendarAlt, FaCheck, FaTimes, FaExclamationTriangle, FaSave } from 'react-icons/fa';
import  api from '../service/api';

export default function AttendancePage() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: '',
    attendanceDate: new Date().toISOString().split('T')[0],
    status: 'present', 
    
  });

  const statusOptions = [
    { value: 'present', label: 'Present', color: 'bg-green-100 text-green-800' },
    { value: 'absent', label: 'Absent', color: 'bg-red-100 text-red-800' },
    
  ];

  
  useEffect(() => {
    fetchEmployees();
    fetchAttendanceRecords(); 
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await api.get('Employee');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceRecords = async () => {
    try {
      
      setAttendanceList([]);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'employeeId') {
      
      const selectedEmployee = employees.find(emp => 
        (emp.id || emp.employeeId) == value
      );
      
      setFormData(prev => ({
        ...prev,
        [name]: value,
        employee: selectedEmployee || null
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
   
    if (!formData.employeeId) {
      alert('Please select an employee');
      return;
    }
    
    if (!formData.attendanceDate) {
      alert('Please select a date');
      return;
    }
    
    if (!formData.status) {
      alert('Please select attendance status');
      return;
    }

    try {
      setSubmitting(true);
      
      
      const attendanceData = {
        employeeId: parseInt(formData.employeeId),
        attendanceDate: new Date(formData.attendanceDate).toISOString(),
        status: formData.status,
      };
      
      console.log('Submitting attendance:', attendanceData);
      
      
      const response = await api.post('attendance', attendanceData);
      console.log('Attendance submitted:', response.data);
      
      
      setFormData({
        employeeId: '',
        attendanceDate: new Date().toISOString().split('T')[0],
        status: 'present',
       
      });
      
     
      fetchAttendanceRecords();
      
      alert('Attendance recorded successfully!');
    } catch (error) {
      console.error('Error submitting attendance:', error);
      alert(`Failed to record attendance: ${error.response?.data?.message || error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  
  const getStatusBadge = (status) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusOption?.color || 'bg-gray-100 text-gray-800'}`}>
        {statusOption?.label || status}
      </span>
    );
  };

  return (
    <div className="p-6">
     
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FaCalendarCheck className="text-blue-600 text-2xl" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
            <p className="text-gray-600 mt-2">Record and manage employee attendance</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
       
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <FaCalendarAlt className="text-blue-500" />
            Record Attendance
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
           
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <FaUser className="inline mr-2 text-gray-500" />
                Select Employee *
              </label>
              <select
                name="employeeId"
                value={formData.employeeId}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              >
                <option value="">Select an employee</option>
                {employees.map(employee => (
                  <option 
                    key={employee.id || employee.employeeId} 
                    value={employee.id || employee.employeeId}
                  >
                    {employee.fullName} - {employee.department} ({employee.designation})
                  </option>
                ))}
              </select>
              
             
              {formData.employee && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Selected:</span> {formData.employee.fullName}
                  </p>
                  <p className="text-xs text-blue-600">
                    {formData.employee.department} • {formData.employee.designation} • {formData.employee.email}
                  </p>
                </div>
              )}
            </div>

            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <FaCalendarAlt className="inline mr-2 text-gray-500" />
                Attendance Date *
              </label>
              <input
                type="date"
                name="attendanceDate"
                value={formData.attendanceDate}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500">
                Selected: {formatDate(formData.attendanceDate)}
              </p>
            </div>

            
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Attendance Status *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {statusOptions.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, status: option.value }))}
                    className={`p-3 border rounded-lg text-center transition duration-200 ${
                      formData.status === option.value
                        ? `border-blue-500 bg-blue-50 ${option.color}`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      {option.value === 'present' && <FaCheck className="text-green-500 mb-1" />}
                      {option.value === 'absent' && <FaTimes className="text-red-500 mb-1" />}
                      {option.value === 'late' && <FaExclamationTriangle className="text-yellow-500 mb-1" />}
                      <span className="text-sm font-medium">{option.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

           
            <button
              type="submit"
              disabled={submitting || loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition duration-200 disabled:opacity-50"
            >
              <FaSave />
              {submitting ? 'Recording Attendance...' : 'Record Attendance'}
            </button>
          </form>
        </div>

      
      </div>
    </div>
  );
}