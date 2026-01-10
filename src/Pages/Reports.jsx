import React, { useState, useEffect } from 'react';
import { FaDownload, FaFilePdf, FaUser, FaIdCard } from 'react-icons/fa';
import api from '../service/api';
import PdfGenerator from '../components/PDFgenrator';
import AllReports from './AllReports';

export default function Reports() {
  const [employeeData, setEmployeeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.get('Employee');
      setEmployeeData(res.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('Failed to fetch employee data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = (employee) => {
    setSelectedEmployee(employee);
    setGeneratingPdf(true);
  };

  const handlePdfClose = () => {
    setSelectedEmployee(null);
    setGeneratingPdf(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading employee data...</p>
        </div>
      </div>
    );
  }

  return (

    <div className="p-6">

      <AllReports/>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Employee Reports</h1>
        <p className="text-gray-600 mt-2">Generate PDF reports for employees</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employeeData.map((employee) => (
          <div 
            key={employee.employeeId} 
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <FaUser className="text-blue-600 text-xl" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-800">
                  {employee.fullName}
                </h2>
                <div className="flex items-center gap-2 mt-1 text-gray-600">
                  <FaIdCard className="text-gray-400" />
                  <span className="text-sm">ID: {employee.employeeId}</span>
                </div>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${employee.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {employee.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Department:</span>
                <span className="text-sm font-medium">{employee.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Designation:</span>
                <span className="text-sm font-medium">{employee.designation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Salary:</span>
                <span className="text-sm font-medium">
                  ₹{employee.salary.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Join Date:</span>
                <span className="text-sm font-medium">
                  {new Date(employee.dateOfJoining).toLocaleDateString()}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleGenerateReport(employee)}
              disabled={generatingPdf}
              className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200 disabled:opacity-50"
            >
              <FaFilePdf />
              Generate Reports
            </button>
          </div>
        ))}
      </div>

      {generatingPdf && selectedEmployee && (
        <PdfGenerator
          employee={selectedEmployee}
          onClose={handlePdfClose}
        />
      )}
    </div>
  );
}