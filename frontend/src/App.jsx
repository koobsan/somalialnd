import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SiteProvider } from "./context/SiteContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import BooksPage from "./pages/BooksPage";
import BookDetailPage from "./pages/BookDetailPage";
import ExamsPage from "./pages/ExamsPage";
import ExamDetailPage from "./pages/ExamDetailPage";
import QuizPage from "./pages/QuizPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminLayout from "./pages/admin/AdminLayout";
import DashboardHome from "./pages/admin/DashboardHome";
import ManageBooks from "./pages/admin/ManageBooks";
import ManageExams from "./pages/admin/ManageExams";
import ManageQuizzes from "./pages/admin/ManageQuizzes";
import ManageTaxonomy from "./pages/admin/ManageTaxonomy";
import BrandingSettings from "./pages/admin/BrandingSettings";
import FooterManager from "./pages/admin/FooterManager";
import ContactMessages from "./pages/admin/ContactMessages";

function ProtectedAdmin({ children }) {
  const token = localStorage.getItem("somalilandexam_token");
  if (!token) return <Navigate to="/admin/login" replace />;
  return children;
}

function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/books" element={<PublicLayout><BooksPage /></PublicLayout>} />
          <Route path="/books/:id" element={<PublicLayout><BookDetailPage /></PublicLayout>} />
          <Route path="/exams" element={<PublicLayout><ExamsPage /></PublicLayout>} />
          <Route path="/exams/:id" element={<PublicLayout><ExamDetailPage /></PublicLayout>} />
          <Route path="/quiz" element={<PublicLayout><QuizPage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />

          {/* Admin Auth & Protected Dashboard */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdmin>
                <AdminLayout />
              </ProtectedAdmin>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="books" element={<ManageBooks />} />
            <Route path="exams" element={<ManageExams />} />
            <Route path="quizzes" element={<ManageQuizzes />} />
            <Route path="taxonomy" element={<ManageTaxonomy />} />
            <Route path="branding" element={<BrandingSettings />} />
            <Route path="footer" element={<FooterManager />} />
            <Route path="messages" element={<ContactMessages />} />
          </Route>

          {/* Friendly 404 */}
          <Route
            path="*"
            element={
              <PublicLayout>
                <div className="mx-auto max-w-xl px-4 py-24 text-center">
                  <h1 className="text-4xl font-extrabold text-navy-900">404</h1>
                  <p className="mt-2 text-slate-600">The page you are looking for was not found.</p>
                  <a href="/" className="mt-6 inline-block rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white">
                    Back to Home
                  </a>
                </div>
              </PublicLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}