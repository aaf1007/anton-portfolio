import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./Layout";
import ExperiencePage from "./pages/ExperiencePage";
import HomePage from "./pages/HomePage";
import ProjectsPage from "./pages/ProjectsPage";
import ResumePage from "./pages/ResumePage";

const GuestbookPage = lazy(() => import("./pages/GuestbookPage"));
const PhotosPage = lazy(() => import("./pages/PhotosPage"));
const RecruitersPage = lazy(() => import("./pages/RecruitersPage"));
const BSCodePage = lazy(() => import("./pages/projects/BSCodePage"));
const CareerConnectPage = lazy(() => import("./pages/projects/CareerConnectPage"));
const MyProfessorPage = lazy(() => import("./pages/projects/MyProfessorPage"));
const TumorClassifierPage = lazy(() => import("./pages/projects/TumorClassifierPage"));
const VerifAIPage = lazy(() => import("./pages/projects/VerifAIPage"));

function ScrollToTop() {
  const { pathname, hash, search } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, search]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <p role="status" className="loading-page">
            Loading page…
          </p>
        }
      >
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="guestbook" element={<GuestbookPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/verifai" element={<VerifAIPage />} />
            <Route path="projects/bscode" element={<BSCodePage />} />
            <Route path="projects/careerconnect" element={<CareerConnectPage />} />
            <Route path="projects/myprofessor" element={<MyProfessorPage />} />
            <Route path="projects/tumor-classifier" element={<TumorClassifierPage />} />
            <Route path="experience" element={<ExperiencePage />} />
            <Route path="life" element={<PhotosPage />} />
            <Route path="recruiters" element={<RecruitersPage />} />
            <Route path="recruiter" element={<Navigate to="/recruiters" replace />} />
            <Route path="resume" element={<ResumePage />} />
            <Route path="upload" element={<Navigate to="/life?manage" replace />} />
            {/* old addresses */}
            <Route path="profile" element={<Navigate to="/experience" replace />} />
            <Route path="about" element={<Navigate to="/" replace />} />
            <Route path="contact" element={<Navigate to="/" replace />} />
            <Route path="quests" element={<Navigate to="/life" replace />} />
            <Route path="photos" element={<Navigate to="/life" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
