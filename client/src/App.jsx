import { useCallback, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Assistant from "./components/assistant/Assistant";
import DemoModal from "./components/demo/DemoModal";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
import About from "./components/sections/About";
import Features from "./components/sections/Features";
import Hero from "./components/sections/Hero";
import HowItWorks from "./components/sections/HowItWorks";
import Intro from "./components/sections/Intro";
import Travellers from "./components/sections/Travellers";
import FAQ from "./components/sections/FAQ";
import Testimonials from "./components/sections/Testimonials";
// ... other imports already present

import WhyDineMate from "./components/sections/WhyDineMate";
import SplashScreen from "./components/ui/SplashScreen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DemoProvider, useDemo } from "./context/DemoContext";
import { ProfilesProvider } from "./context/ProfilesContext";
import { useScrollAnimations } from "./hooks/useScrollAnimations";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import UserProfilePage from "./pages/UserProfilePage";
// import { ProfilesSection } from "./components/sections/ProfilesSection";

/** The existing single-page landing */
function LandingPage({ splashDone }) {
  const { open } = useDemo();
  const { isAuthenticated } = useAuth();
  useScrollAnimations(splashDone);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Intro />
        <WhyDineMate />
        <Features />
        <HowItWorks />
        <Travellers />
        <About />
         <FAQ />
         <Testimonials />
        {/* Only show the profiles CRUD section to logged-in users */}
        {/* {isAuthenticated && <ProfilesSection />} */}
      </main>
      <Footer />
      <Assistant />
      {open && <DemoModal />}
    </>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [revealStarted, setRevealStarted] = useState(false);

  const handleRevealStart = useCallback(() => setRevealStarted(true), []);
  const handleSplashComplete = useCallback(() => {
    setRevealStarted(true);
    setShowSplash(false);
  }, []);

  return (
    <AuthProvider>
      <ProfilesProvider>
        <DemoProvider>
          {showSplash && (
            <SplashScreen onRevealStart={handleRevealStart} onComplete={handleSplashComplete} />
          )}
          <div id="page-content" className={revealStarted ? undefined : "opacity-0"}>
            <Routes>
              <Route path="/" element={<LandingPage splashDone={revealStarted} />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/profile" element={<UserProfilePage />} />
            </Routes>
          </div>
        </DemoProvider>
      </ProfilesProvider>
    </AuthProvider>
  );
}
