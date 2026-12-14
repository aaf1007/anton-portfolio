import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import GuestbookPage from "./pages/GuestbookPage";
import LogPage from "./pages/LogPage";
import NowPage from "./pages/NowPage";
import Layout from "./Layout";
import ExperiencePage from "./pages/ExperiencePage";
import HomePage from "./pages/HomePage";
import PhotosPage from "./pages/PhotosPage";
import ProjectsPage from "./pages/ProjectsPage";
import RecruitersPage from "./pages/RecruitersPage";
import ResumePage from "./pages/ResumePage";
import BSCodePage from "./pages/projects/BSCodePage";
import CareerConnectPage from "./pages/projects/CareerConnectPage";
import MyProfessorPage from "./pages/projects/MyProfessorPage";
import TumorClassifierPage from "./pages/projects/TumorClassifierPage";
import VerifAIPage from "./pages/projects/VerifAIPage";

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
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="now" element={<NowPage />} />
          <Route path="log/:slug?" element={<LogPage />} />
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
          {/* old addresses */}
          <Route path="profile" element={<Navigate to="/experience" replace />} />
          <Route path="about" element={<Navigate to="/" replace />} />
          <Route path="contact" element={<Navigate to="/" replace />} />
          <Route path="quests" element={<Navigate to="/life" replace />} />
          <Route path="photos" element={<Navigate to="/life" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
