import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';
import { useAuth } from './context/AuthContext';

// Auth & Dashboard
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

// Students
const StudentList = lazy(() => import('./pages/students/StudentList'));
const StudentForm = lazy(() => import('./pages/students/StudentForm'));
const StudentView = lazy(() => import('./pages/students/StudentView'));

// Teachers
const TeacherList = lazy(() => import('./pages/teachers/TeacherList'));
const TeacherForm = lazy(() => import('./pages/teachers/TeacherForm'));
const TeacherView = lazy(() => import('./pages/teachers/TeacherView'));

// Classes & Sections
const ClassList = lazy(() => import('./pages/classes/ClassList'));
const ClassForm = lazy(() => import('./pages/classes/ClassForm'));
const SectionManage = lazy(() => import('./pages/classes/SectionManage'));

// Attendance
const AttendanceIndex = lazy(() => import('./pages/attendance/AttendanceIndex'));
const TakeAttendance = lazy(() => import('./pages/attendance/TakeAttendance'));
const AttendanceReport = lazy(() => import('./pages/attendance/AttendanceReport'));

// Examinations
const ExamList = lazy(() => import('./pages/examination/ExamList'));
const ExamForm = lazy(() => import('./pages/examination/ExamForm'));
const ExamResults = lazy(() => import('./pages/examination/ExamResults'));
const AddResults = lazy(() => import('./pages/examination/AddResults'));
const ViewResults = lazy(() => import('./pages/examination/ViewResults'));

// Fees
const FeeList = lazy(() => import('./pages/fees/FeeList'));
const FeeForm = lazy(() => import('./pages/fees/FeeForm'));
const FeePayment = lazy(() => import('./pages/fees/FeePayment'));
const FeeReceipt = lazy(() => import('./pages/fees/FeeReceipt'));
const FeeTypes = lazy(() => import('./pages/fees/FeeTypes'));

// Parents
const ParentList = lazy(() => import('./pages/parents/ParentList'));
const ParentForm = lazy(() => import('./pages/parents/ParentForm'));
const ParentView = lazy(() => import('./pages/parents/ParentView'));
const ParentPortal = lazy(() => import('./pages/parents/ParentPortal'));

// Timetable
const TimetableIndex = lazy(() => import('./pages/timetable/TimetableIndex'));
const TimetableForm = lazy(() => import('./pages/timetable/TimetableForm'));
const TimetableView = lazy(() => import('./pages/timetable/TimetableView'));

// Reports
const ReportsIndex = lazy(() => import('./pages/reports/ReportsIndex'));
const StudentReport = lazy(() => import('./pages/reports/StudentReport'));
const AttendanceReportPage = lazy(() => import('./pages/reports/AttendanceReportPage'));
const ExamReport = lazy(() => import('./pages/reports/ExamReport'));
const FeeReport = lazy(() => import('./pages/reports/FeeReport'));
const AdvancedReport = lazy(() => import('./pages/reports/AdvancedReport'));

// Student ID Card & Enterprise Admin
const StudentIdCard = lazy(() => import('./pages/students/StudentIdCard'));
const BackupRestore = lazy(() => import('./pages/admin/BackupRestore'));
const AuditLogs = lazy(() => import('./pages/admin/AuditLogs'));
const SchoolSettings = lazy(() => import('./pages/admin/SchoolSettings'));
const AcademicYears = lazy(() => import('./pages/admin/AcademicYears'));
const Permissions = lazy(() => import('./pages/admin/Permissions'));
const Notifications = lazy(() => import('./pages/admin/Notifications'));
const DatabaseMigrations = lazy(() => import('./pages/admin/DatabaseMigrations'));

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <LoadingSpinner fullPage />;
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Suspense fallback={<LoadingSpinner fullPage />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard & App Routes wrapped in Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Students */}
          <Route path="students" element={<StudentList />} />
          <Route path="students/add" element={<StudentForm />} />
          <Route path="students/edit/:id" element={<StudentForm />} />
          <Route path="students/view/:id" element={<StudentView />} />

          {/* Teachers */}
          <Route path="teachers" element={<TeacherList />} />
          <Route path="teachers/add" element={<TeacherForm />} />
          <Route path="teachers/edit/:id" element={<TeacherForm />} />
          <Route path="teachers/view/:id" element={<TeacherView />} />

          {/* Classes */}
          <Route path="classes" element={<ClassList />} />
          <Route path="classes/add" element={<ClassForm />} />
          <Route path="classes/edit/:id" element={<ClassForm />} />
          <Route path="classes/:id/sections" element={<SectionManage />} />

          {/* Attendance */}
          <Route path="attendance" element={<AttendanceIndex />} />
          <Route path="attendance/take" element={<TakeAttendance />} />
          <Route path="attendance/report" element={<AttendanceReport />} />

          {/* Examinations */}
          <Route path="examinations" element={<ExamList />} />
          <Route path="examinations/add" element={<ExamForm />} />
          <Route path="examinations/edit/:id" element={<ExamForm />} />
          <Route path="examinations/:id/results" element={<ExamResults />} />
          <Route path="examinations/:id/results/add" element={<AddResults />} />
          <Route path="examinations/:id/results/:studentId" element={<ViewResults />} />

          {/* Fees */}
          <Route path="fees" element={<FeeList />} />
          <Route path="fees/add" element={<FeeForm />} />
          <Route path="fees/:id/pay" element={<FeePayment />} />
          <Route path="fees/:id/receipt" element={<FeeReceipt />} />
          <Route path="fees/types" element={<FeeTypes />} />

          {/* Parents */}
          <Route path="parents" element={<ParentList />} />
          <Route path="parents/add" element={<ParentForm />} />
          <Route path="parents/edit/:id" element={<ParentForm />} />
          <Route path="parents/view/:id" element={<ParentView />} />
          <Route path="parents/portal" element={<ParentPortal />} />

          {/* Timetable */}
          <Route path="timetable" element={<TimetableIndex />} />
          <Route path="timetable/add" element={<TimetableForm />} />
          <Route path="timetable/edit/:id" element={<TimetableForm />} />
          <Route path="timetable/view" element={<TimetableView />} />

          {/* Reports */}
          <Route path="reports" element={<ReportsIndex />} />
          <Route path="reports/students" element={<StudentReport />} />
          <Route path="reports/attendance" element={<AttendanceReportPage />} />
          <Route path="reports/examination" element={<ExamReport />} />
          <Route path="reports/fees" element={<FeeReport />} />
          <Route path="reports/advanced" element={<AdvancedReport />} />

          {/* Student ID Card & Enterprise Admin */}
          <Route path="students/id-card" element={<StudentIdCard />} />
          <Route path="students/id-card/:id" element={<StudentIdCard />} />
          <Route path="backup" element={<BackupRestore />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="settings" element={<SchoolSettings />} />
          <Route path="academic-years" element={<AcademicYears />} />
          <Route path="permissions" element={<Permissions />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="migrations" element={<DatabaseMigrations />} />

          {/* 404 Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
