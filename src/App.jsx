import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import DealerInvoice from './pages/DealerInvoice';
import DealerInvoiceRouter from './pages/DealerInvoiceRouter';
import { ToastContainer } from 'react-toastify';
import theme from './theme/theme';
import './styles/customToast.css';
import NonIndividualPersonalDetails from './pages/forms/NonIndividualPersonalDetails';
import AdminLayout from './components/AdminLayout';

const HomePage = lazy(() => import('./pages/HomePage'));
const MultiLoanFormPage = lazy(() => import('./pages/MultiLoanFormPage'));
const DocumentVerification = lazy(() => import('./pages/DocumentVerification'));
const SanctionLetter = lazy(() => import('./pages/SanctionLetter'));
const ThankYou = lazy(() => import('./pages/ThankYou'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const DetailsPage = lazy(() => import('./pages/admin/DetailsPage'));
const Module2 = lazy(() => import('./pages/admin/Module2'));
const Module3 = lazy(() => import('./pages/admin/Module3'));
const ChangePassword = lazy(() => import('./pages/admin/ChangePassword'));

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthPage = ['/login', '/admin/change-password'].includes(location.pathname);

  const AuthRoutes = () => (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin/change-password" element={<ChangePassword />} />
    </Routes>
  );

  const AdminRoutes = () => (
    <AdminLayout>
      <Routes>
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/details/:applicationId" element={<DetailsPage />} />
        <Route path="/admin/module2" element={<Module2 />} />
        <Route path="/admin/module3" element={<Module3 />} />
      </Routes>
    </AdminLayout>
  );

  const PublicRoutes = () => (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/apply/:loanType/:subtype/*" element={<MultiLoanFormPage />} />
        <Route path="/documentsVerification" element={<DocumentVerification />} />
        <Route path="/dealer-invoice" element={<DealerInvoiceRouter />} />
        <Route path="/apply/:loanType/:subtype/sanction" element={<SanctionLetter />} />
        <Route path="/thank-you" element={<ThankYou />} />
      </Routes>
      <Footer />
    </>
  );

  return (
    <div className="app-root">
      <StyledEngineProvider injectFirst>
        <ThemeProvider theme={theme}>
          <Suspense fallback={<div>Loading...</div>}>
            {isAuthPage ? <AuthRoutes /> : isAdminRoute ? <AdminRoutes /> : <PublicRoutes />}
          </Suspense>
          <ToastContainer
            position="bottom-right"
            autoClose={2000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            pauseOnHover
            draggable
            theme="colored"
          />
        </ThemeProvider>
      </StyledEngineProvider>
    </div>
  );
}
