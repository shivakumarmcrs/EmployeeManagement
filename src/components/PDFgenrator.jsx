import { useEffect, useState } from "react";
import api from '../service/api';
import { 
  FaTimes, 
  FaDownload, 
  FaUser, 
  FaEnvelope, 
  FaBuilding, 
  FaBriefcase, 
  FaMoneyBill, 
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaChartBar,
  FaIdBadge,
  FaFileExcel,
  FaFilePdf
} from "react-icons/fa";

// Import jsPDF
import { jsPDF } from "jspdf";
// For Excel generation
import * as XLSX from 'xlsx';

export default function PdfGenerator({ employee, onClose }) {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pdfGenerated, setPdfGenerated] = useState(false);
  const [excelGenerated, setExcelGenerated] = useState(false);

  useEffect(() => {
    if (employee) {
      fetchAttendance();
    }
  }, [employee]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await api.get(`attendance/${employee.employeeId}`);
      setAttendance(res.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendanceStats = () => {
    if (!attendance.length) return { present: 0, absent: 0, total: 0, percentage: 0 };
    
    const present = attendance.filter(a => a.status.toLowerCase() === 'present').length;
    const absent = attendance.filter(a => a.status.toLowerCase() === 'absent').length;
    const total = attendance.length;
    const percentage = total > 0 ? (present / total) * 100 : 0;
    
    return { present, absent, total, percentage: percentage.toFixed(2) };
  };

  const generatePDF = async () => {
    if (!employee) return;

    try {
      // Dynamically import jspdf-autotable
      const autoTable = (await import('jspdf-autotable')).default;
      
      const doc = new jsPDF();
      const stats = calculateAttendanceStats();
      const currentDate = new Date().toLocaleDateString();

      // Title
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text("EMPLOYEE REPORT", 105, 20, { align: "center" });

      // Date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated on: ${currentDate}`, 105, 30, { align: "center" });

      // Separator line
      doc.setDrawColor(200, 200, 200);
      doc.line(20, 35, 190, 35);

      // Employee Information Section
      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text("Employee Information", 20, 45);

      // Employee Details Table using autoTable
      autoTable(doc, {
        startY: 50,
        head: [['Field', 'Value']],
        body: [
          ['Employee ID', employee.employeeId.toString()],
          ['Full Name', employee.fullName],
          ['Email', employee.email],
          ['Department', employee.department],
          ['Designation', employee.designation],
          ['Salary', `₹${employee.salary.toLocaleString()}`],
          ['Date of Joining', new Date(employee.dateOfJoining).toLocaleDateString()],
          ['Status', employee.isActive ? 'Active' : 'Inactive']
        ],
        theme: 'grid',
        headStyles: { fillColor: [66, 139, 202], textColor: [255, 255, 255] },
        styles: { fontSize: 10 },
        columnStyles: {
          0: { fontStyle: 'bold', fillColor: [240, 240, 240] },
          1: { fillColor: [255, 255, 255] }
        },
        margin: { left: 20, right: 20 }
      });

      const finalY = doc.lastAutoTable.finalY + 15;

      // Attendance Statistics
      doc.setFontSize(16);
      doc.text("Attendance Statistics", 20, finalY);

      autoTable(doc, {
        startY: finalY + 5,
        head: [['Statistic', 'Value']],
        body: [
          ['Total Days', stats.total.toString()],
          ['Present Days', stats.present.toString()],
          ['Absent Days', stats.absent.toString()],
          ['Attendance %', `${stats.percentage}%`]
        ],
        theme: 'grid',
        headStyles: { fillColor: [66, 139, 202], textColor: [255, 255, 255] },
        styles: { fontSize: 10 },
        columnStyles: {
          0: { fontStyle: 'bold', fillColor: [240, 240, 240] },
          1: { fillColor: [255, 255, 255] }
        },
        margin: { left: 20, right: 20 }
      });

      const attendanceY = doc.lastAutoTable.finalY + 15;

      // Attendance Details
      if (attendance.length > 0) {
        doc.setFontSize(16);
        doc.text("Attendance Details", 20, attendanceY);

        const attendanceTableData = attendance.map(item => [
          new Date(item.attendanceDate).toLocaleDateString(),
          item.status.charAt(0).toUpperCase() + item.status.slice(1),
          item.attendanceId.toString()
        ]);

        autoTable(doc, {
          startY: attendanceY + 5,
          head: [['Date', 'Status', 'Record ID']],
          body: attendanceTableData,
          theme: 'grid',
          headStyles: { fillColor: [66, 139, 202], textColor: [255, 255, 255] },
          styles: { fontSize: 9 },
          columnStyles: {
            0: { cellWidth: 50 },
            1: { 
              cellWidth: 30,
              halign: 'center',
              fillColor: (rowData) => {
                return rowData[1].toLowerCase() === 'present' ? [220, 255, 220] : [255, 220, 220];
              }
            },
            2: { cellWidth: 30, halign: 'center' }
          },
          margin: { left: 20, right: 20 }
        });
      }

      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `Page ${i} of ${pageCount}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: "center" }
        );
        doc.text(
          `Employee ID: ${employee.employeeId}`,
          20,
          doc.internal.pageSize.height - 10
        );
      }

      // Save the PDF
      doc.save(`Employee_Report_${employee.employeeId}_${employee.fullName.replace(/\s+/g, '_')}.pdf`);
      setPdfGenerated(true);
      setTimeout(() => setPdfGenerated(false), 3000);

    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback to simple PDF without autoTable
      generateSimplePDF();
    }
  };

  // Fallback PDF generation without autoTable
  const generateSimplePDF = () => {
    const doc = new jsPDF();
    const stats = calculateAttendanceStats();
    const currentDate = new Date().toLocaleDateString();
    
    let yPos = 20;

    // Title
    doc.setFontSize(20);
    doc.text("EMPLOYEE REPORT", 105, yPos, { align: "center" });
    yPos += 10;

    // Date
    doc.setFontSize(10);
    doc.text(`Generated on: ${currentDate}`, 105, yPos, { align: "center" });
    yPos += 15;

    // Employee Information
    doc.setFontSize(16);
    doc.text("Employee Information", 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    const employeeDetails = [
      `Employee ID: ${employee.employeeId}`,
      `Full Name: ${employee.fullName}`,
      `Email: ${employee.email}`,
      `Department: ${employee.department}`,
      `Designation: ${employee.designation}`,
      `Salary: ₹${employee.salary.toLocaleString()}`,
      `Join Date: ${new Date(employee.dateOfJoining).toLocaleDateString()}`,
      `Status: ${employee.isActive ? "Active" : "Inactive"}`
    ];

    employeeDetails.forEach((detail, index) => {
      doc.text(detail, 20, yPos + (index * 7));
    });

    yPos += employeeDetails.length * 7 + 15;

    // Attendance Statistics
    doc.setFontSize(16);
    doc.text("Attendance Statistics", 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.text(`Total Days: ${stats.total}`, 20, yPos);
    doc.text(`Present Days: ${stats.present}`, 20, yPos + 7);
    doc.text(`Absent Days: ${stats.absent}`, 20, yPos + 14);
    doc.text(`Attendance %: ${stats.percentage}%`, 20, yPos + 21);

    // Save PDF
    doc.save(`Employee_Report_Simple_${employee.employeeId}.pdf`);
    setPdfGenerated(true);
    setTimeout(() => setPdfGenerated(false), 3000);
  };

  const generateExcel = () => {
    if (!employee) return;

    const stats = calculateAttendanceStats();
    const currentDate = new Date().toLocaleDateString();
    
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Employee Details Sheet
    const employeeSheetData = [
      ["EMPLOYEE REPORT", "", "", ""],
      ["Generated on:", currentDate, "", ""],
      ["", "", "", ""],
      ["EMPLOYEE INFORMATION", "", "", ""],
      ["Field", "Value", "", ""],
      ["Employee ID", employee.employeeId, "", ""],
      ["Full Name", employee.fullName, "", ""],
      ["Email", employee.email, "", ""],
      ["Department", employee.department, "", ""],
      ["Designation", employee.designation, "", ""],
      ["Salary", `₹${employee.salary.toLocaleString()}`, "", ""],
      ["Date of Joining", new Date(employee.dateOfJoining).toLocaleDateString(), "", ""],
      ["Status", employee.isActive ? "Active" : "Inactive", "", ""],
      ["", "", "", ""],
      ["ATTENDANCE STATISTICS", "", "", ""],
      ["Statistic", "Value", "", ""],
      ["Total Days", stats.total, "", ""],
      ["Present Days", stats.present, "", ""],
      ["Absent Days", stats.absent, "", ""],
      ["Attendance %", `${stats.percentage}%`, "", ""]
    ];

    const employeeSheet = XLSX.utils.aoa_to_sheet(employeeSheetData);
    
    // Set column widths
    const employeeColWidths = [
      { wch: 20 }, // Column A width
      { wch: 30 }, // Column B width
      { wch: 10 }, // Column C width
      { wch: 10 }  // Column D width
    ];
    employeeSheet['!cols'] = employeeColWidths;

    // Add attendance details sheet if available
    if (attendance.length > 0) {
      const attendanceHeader = [["Date", "Status", "Record ID"]];
      const attendanceData = attendance.map(item => [
        new Date(item.attendanceDate).toLocaleDateString(),
        item.status.charAt(0).toUpperCase() + item.status.slice(1),
        item.attendanceId
      ]);
      
      const attendanceSheetData = [...attendanceHeader, ...attendanceData];
      const attendanceSheet = XLSX.utils.aoa_to_sheet(attendanceSheetData);
      
      const attendanceColWidths = [
        { wch: 15 }, // Date column
        { wch: 12 }, // Status column
        { wch: 15 }  // Record ID column
      ];
      attendanceSheet['!cols'] = attendanceColWidths;
      
      // Add sheets to workbook
      XLSX.utils.book_append_sheet(workbook, employeeSheet, "Employee Details");
      XLSX.utils.book_append_sheet(workbook, attendanceSheet, "Attendance Records");
    } else {
      XLSX.utils.book_append_sheet(workbook, employeeSheet, "Employee Report");
    }

    // Generate and download Excel file
    XLSX.writeFile(workbook, `Employee_Report_${employee.employeeId}_${employee.fullName.replace(/\s+/g, '_')}.xlsx`);
    setExcelGenerated(true);
    setTimeout(() => setExcelGenerated(false), 3000);
  };

  const handleDownloadPDF = () => {
    generatePDF();
  };

  const handleDownloadExcel = () => {
    generateExcel();
  };

  const stats = calculateAttendanceStats();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FaChartBar className="text-2xl" />
              <div>
                <h2 className="text-xl font-bold">Generate Employee Report</h2>
                <p className="text-blue-100">Report for {employee.fullName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition-colors"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading attendance data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Employee Info */}
              <div className="mb-8 p-4 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <FaUser className="text-blue-600" />
                  Employee Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <InfoRow icon={FaIdBadge} label="Employee ID" value={employee.employeeId} />
                    <InfoRow icon={FaUser} label="Full Name" value={employee.fullName} />
                    <InfoRow icon={FaEnvelope} label="Email" value={employee.email} />
                    <InfoRow icon={FaBuilding} label="Department" value={employee.department} />
                  </div>
                  <div className="space-y-2">
                    <InfoRow icon={FaBriefcase} label="Designation" value={employee.designation} />
                    <InfoRow icon={FaMoneyBill} label="Salary" value={`₹${employee.salary.toLocaleString()}`} />
                    <InfoRow icon={FaCalendarAlt} label="Join Date" value={new Date(employee.dateOfJoining).toLocaleDateString()} />
                    <InfoRow 
                      icon={employee.isActive ? FaCheckCircle : FaTimesCircle} 
                      label="Status" 
                      value={employee.isActive ? "Active" : "Inactive"} 
                      className={employee.isActive ? "text-green-600" : "text-red-600"}
                    />
                  </div>
                </div>
              </div>

              {/* Attendance Stats */}
              <div className="mb-8 p-4 bg-green-50 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <FaChartBar className="text-green-600" />
                  Attendance Statistics
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard label="Total Days" value={stats.total} color="blue" />
                  <StatCard label="Present Days" value={stats.present} color="green" />
                  <StatCard label="Absent Days" value={stats.absent} color="red" />
                  <StatCard label="Attendance %" value={`${stats.percentage}%`} color="purple" />
                </div>
              </div>

              {/* Attendance Details */}
              {attendance.length > 0 ? (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Attendance Details ({attendance.length} records)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Record ID
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {attendance.map((record) => (
                          <tr key={record.attendanceId} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(record.attendanceDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${record.status.toLowerCase() === 'present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {record.attendanceId}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No attendance records found for this employee.
                </div>
              )}

              {/* Success Messages */}
              {pdfGenerated && (
                <div className="mb-4 p-4 bg-green-100 border border-green-200 rounded-lg">
                  <p className="text-green-700 font-medium flex items-center gap-2">
                    <FaCheckCircle />
                    PDF generated successfully! Check your downloads folder.
                  </p>
                </div>
              )}

              {excelGenerated && (
                <div className="mb-4 p-4 bg-green-100 border border-green-200 rounded-lg">
                  <p className="text-green-700 font-medium flex items-center gap-2">
                    <FaCheckCircle />
                    Excel report generated successfully! Check your downloads folder.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-gray-50 px-6 py-4 border-t">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition duration-200 w-full sm:w-auto"
            >
              Cancel
            </button>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={handleDownloadExcel}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition duration-200 disabled:opacity-50 w-full sm:w-auto"
              >
                <FaFileExcel />
                Download Excel
              </button>
              
              <button
                onClick={handleDownloadPDF}
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200 disabled:opacity-50 w-full sm:w-auto"
              >
                <FaFilePdf />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function InfoRow({ icon: Icon, label, value, className = "" }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-gray-600">
        <Icon className="text-gray-400" />
        <span>{label}:</span>
      </div>
      <span className={`font-medium ${className}`}>{value}</span>
    </div>
  );
}

function StatCard({ label, value, color = "blue" }) {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    purple: "bg-purple-100 text-purple-800"
  };

  return (
    <div className="text-center p-4 rounded-lg">
      <div className={`text-2xl font-bold mb-1 ${colorClasses[color]}`}>
        {value}
      </div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}