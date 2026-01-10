import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import EmployeeList from './Pages/EmployelistPage'; 
import Dashboard from './components/Dashboard';
import Login from './Pages/LoginPage/Login';
import PrivateRouters from './service/PrivateRoutes';
import Reports from './Pages/Reports';
import AttendancePage from './Pages/Attendece';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Login />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={<PrivateRouters><AdminLayout /></PrivateRouters>}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="employees" element={<EmployeeList />} />
           <Route path="reports" element={<Reports />} />
       
         <Route path="attedence" element={<AttendancePage />} />
          {/*  <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} /> */}
        </Route>
        
        {/* Default Route */}
        {/* <Route path="/" element={<Navigate to="/admin/dashboard" replace />} /> */}
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;