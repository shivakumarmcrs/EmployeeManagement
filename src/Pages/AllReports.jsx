import React, { useState } from 'react';
import { 
  FaDownload, 
  FaFileExcel, 
  FaFilePdf, 
  FaUsers, 
  FaBuilding, 
  FaCalendarCheck,
  FaMoneyBillWave,
  FaDatabase,
  FaChartBar 
} from 'react-icons/fa';
import api from '../service/api';

export default function AllReports() {
  const [loading, setLoading] = useState({
    employeePdf: false,
    employeeExcel: false,
    departmentPdf: false,
    departmentExcel: false,
    attendancePdf: false,
    attendanceExcel: false,
    salaryPdf: false,
    salaryExcel: false
  });

  // Generic download function
  const handleDownload = async (endpoint, filename, type) => {
    const loadingKey = `${type}${endpoint.includes('pdf') ? 'Pdf' : 'Excel'}`;
    
    try {
      setLoading(prev => ({ ...prev, [loadingKey]: true }));
      
      const response = await api.get(endpoint, {
        responseType: 'blob'
      });
      
      // Determine content type
      const contentType = response.headers['content-type'];
      let fileExtension = 'pdf';
      
      if (contentType.includes('spreadsheet') || contentType.includes('excel')) {
        fileExtension = contentType.includes('spreadsheetml') ? 'xlsx' : 'xls';
      }
      
      const blob = new Blob([response.data], { type: contentType });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${filename}.${fileExtension}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      alert(`${filename} downloaded successfully!`);
    } catch (error) {
      console.error(`Error downloading ${filename}:`, error);
      alert(`Failed to download ${filename}: ${error.message}`);
    } finally {
      setLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  // Report cards data
  const reportTypes = [
    {
      id: 'employee',
      title: 'Employee Reports',
      description: 'Download complete employee data',
      icon: FaUsers,
      endpoints: [
        {
          type: 'pdf',
          name: 'Employee Report (PDF)',
          endpoint: 'report/employee/pdf',
          filename: 'Employee_Report',
          color: 'red',
          loadingKey: 'employeePdf'
        },
        {
          type: 'excel',
          name: 'Employee Report (Excel)',
          endpoint: 'report/employee/excel',
          filename: 'Employee_Report',
          color: 'green',
          loadingKey: 'employeeExcel'
        }
      ]
    },
    {
      id: 'department',
      title: 'Department Reports',
      description: 'Download department-wise employee data',
      icon: FaBuilding,
      endpoints: [
        {
          type: 'pdf',
          name: 'Department Report (PDF)',
          endpoint: 'report/department/pdf',
          filename: 'Department_Report',
          color: 'blue',
          loadingKey: 'departmentPdf'
        },
        {
          type: 'excel',
          name: 'Department Report (Excel)',
          endpoint: 'report/department/excel',
          filename: 'Department_Report',
          color: 'teal',
          loadingKey: 'departmentExcel'
        }
      ]
    },
    {
      id: 'attendance',
      title: 'Attendance Reports',
      description: 'Download employee attendance records',
      icon: FaCalendarCheck,
      endpoints: [
        {
          type: 'pdf',
          name: 'Attendance Report (PDF)',
          endpoint: 'report/attendance/pdf',
          filename: 'Attendance_Report',
          color: 'purple',
          loadingKey: 'attendancePdf'
        },
        {
          type: 'excel',
          name: 'Attendance Report (Excel)',
          endpoint: 'report/attendance/excel',
          filename: 'Attendance_Report',
          color: 'indigo',
          loadingKey: 'attendanceExcel'
        }
      ]
    },
    {
      id: 'salary',
      title: 'Salary Reports',
      description: 'Download employee salary details',
      icon: FaMoneyBillWave,
      endpoints: [
        {
          type: 'pdf',
          name: 'Salary Report (PDF)',
          endpoint: 'report/salary/pdf',
          filename: 'Salary_Report',
          color: 'orange',
          loadingKey: 'salaryPdf'
        },
        {
          type: 'excel',
          name: 'Salary Report (Excel)',
          endpoint: 'report/salary/excel',
          filename: 'Salary_Report',
          color: 'amber',
          loadingKey: 'salaryExcel'
        }
      ]
    }
  ];

  // Check if any loading is in progress
  const isLoading = Object.values(loading).some(value => value === true);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Downloading report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FaChartBar className="text-blue-600 text-2xl" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports Dashboard</h1>
            <p className="text-gray-600 mt-1">Download comprehensive reports for all system data</p>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Employee Reports</p>
              <p className="text-2xl font-bold mt-2">2 Formats</p>
            </div>
            <FaUsers className="text-2xl opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Department Reports</p>
              <p className="text-2xl font-bold mt-2">2 Formats</p>
            </div>
            <FaBuilding className="text-2xl opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Attendance Reports</p>
              <p className="text-2xl font-bold mt-2">2 Formats</p>
            </div>
            <FaCalendarCheck className="text-2xl opacity-80" />
          </div>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Salary Reports</p>
              <p className="text-2xl font-bold mt-2">2 Formats</p>
            </div>
            <FaMoneyBillWave className="text-2xl opacity-80" />
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {reportTypes.map((reportType) => (
          <div key={reportType.id} className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
            {/* Report Type Header */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <reportType.icon className="text-gray-700 text-xl" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">{reportType.title}</h2>
                  <p className="text-gray-600 text-sm">{reportType.description}</p>
                </div>
              </div>
            </div>
            
            {/* Download Buttons */}
            <div className="p-6">
              <div className="space-y-4">
                {reportType.endpoints.map((endpoint) => {
                  const colorClasses = {
                    red: 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100',
                    green: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100',
                    blue: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
                    teal: 'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100',
                    purple: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100',
                    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100',
                    orange: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100',
                    amber: 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                  };

                  const iconColorClasses = {
                    red: 'text-red-600',
                    green: 'text-green-600',
                    blue: 'text-blue-600',
                    teal: 'text-teal-600',
                    purple: 'text-purple-600',
                    indigo: 'text-indigo-600',
                    orange: 'text-orange-600',
                    amber: 'text-amber-600'
                  };

                  return (
                    <button
                      key={`${reportType.id}-${endpoint.type}`}
                      onClick={() => handleDownload(endpoint.endpoint, endpoint.filename, reportType.id)}
                      disabled={loading[endpoint.loadingKey]}
                      className={`w-full flex items-center justify-between px-4 py-3 border rounded-lg transition duration-200 ${colorClasses[endpoint.color]} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <div className="flex items-center gap-3">
                        {endpoint.type === 'pdf' ? (
                          <FaFilePdf className={`text-xl ${iconColorClasses[endpoint.color]}`} />
                        ) : (
                          <FaFileExcel className={`text-xl ${iconColorClasses[endpoint.color]}`} />
                        )}
                        <div className="text-left">
                          <p className="font-medium">{endpoint.name}</p>
                          <p className="text-xs opacity-75">
                            {endpoint.type === 'pdf' ? 'Portable Document Format' : 'Microsoft Excel Format'}
                          </p>
                        </div>
                      </div>
                      <FaDownload className="opacity-70" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Download All Section */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-lg shadow-lg p-6 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white bg-opacity-20 rounded-lg">
              <FaDatabase className="text-2xl" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Download All Reports</h2>
              <p className="text-gray-300">Get complete system data in one click</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                // Download all PDF reports
                reportTypes.forEach(reportType => {
                  const pdfEndpoint = reportType.endpoints.find(e => e.type === 'pdf');
                  if (pdfEndpoint) {
                    handleDownload(pdfEndpoint.endpoint, pdfEndpoint.filename, reportType.id);
                  }
                });
              }}
              className="flex items-center gap-2 bg-white text-gray-900 hover:bg-gray-100 px-4 py-2.5 rounded-lg transition duration-200 font-medium"
            >
              <FaFilePdf />
              Download All PDFs
            </button>
            <button
              onClick={() => {
                // Download all Excel reports
                reportTypes.forEach(reportType => {
                  const excelEndpoint = reportType.endpoints.find(e => e.type === 'excel');
                  if (excelEndpoint) {
                    handleDownload(excelEndpoint.endpoint, excelEndpoint.filename, reportType.id);
                  }
                });
              }}
              className="flex items-center gap-2 bg-white text-gray-900 hover:bg-gray-100 px-4 py-2.5 rounded-lg transition duration-200 font-medium"
            >
              <FaFileExcel />
              Download All Excels
            </button>
          </div>
        </div>
      </div>

         
    </div>
  );
}