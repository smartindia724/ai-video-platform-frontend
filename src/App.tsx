import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import VideoGenerator from './components/VideoGenerator';
import Footer from './components/Footer';
import GenericPage from './components/GenericPage';

// New Pages
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import Pricing from './pages/Pricing';
import RefundPolicy from './pages/RefundPolicy';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-[#0A0A0A] text-white font-sans overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="min-h-full flex flex-col">
              <div className="flex-1 p-6">
                <div className="max-w-6xl mx-auto h-full">
                  <Routes>
                    <Route path="/" element={<VideoGenerator />} />
                    <Route path="/ai-video" element={<VideoGenerator initialTab="video" />} />
                    <Route path="/ai-image" element={<VideoGenerator initialTab="image" />} />
                    
                    {/* Legal & Company Pages */}
                    <Route path="/about-us" element={<AboutUs />} />
                    <Route path="/contact-us" element={<ContactUs />} />
                    <Route path="/pricing" element={<Pricing />} />
                    <Route path="/refund-policy" element={<RefundPolicy />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/terms" element={<TermsAndConditions />} />

                    {/* Catch-all route for all other pages */}
                    <Route path="*" element={<GenericPage />} />
                  </Routes>
                </div>
              </div>
              <Footer />
            </div>
          </main>
        </div>
      </div>
    </Router>
  );
}

// Old Code (commented out): -------------------------------------------

// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import Sidebar from './components/Sidebar';
// import Header from './components/Header';
// import VideoGenerator from './components/VideoGenerator';
// import Footer from './components/Footer';
// import GenericPage from './components/GenericPage';

// // New Pages
// import AboutUs from './pages/AboutUs';
// import ContactUs from './pages/ContactUs';
// import Pricing from './pages/Pricing';
// import RefundPolicy from './pages/RefundPolicy';
// import PrivacyPolicy from './pages/PrivacyPolicy';
// import TermsAndConditions from './pages/TermsAndConditions';

// export default function App() {
//   return (
//     <Router>
//       <div className="flex h-screen bg-[#0A0A0A] text-white font-sans overflow-hidden">
//         <Sidebar />
//         <div className="flex-1 flex flex-col h-full overflow-hidden">
//           <Header />
//           <main className="flex-1 overflow-y-auto custom-scrollbar">
//             <div className="min-h-full flex flex-col">
//               <div className="flex-1 p-6">
//                 <div className="max-w-6xl mx-auto h-full">
//                   <Routes>
//                     <Route path="/" element={<VideoGenerator />} />
//                     <Route path="/ai-video" element={<VideoGenerator />} />
                    
//                     {/* Legal & Company Pages */}
//                     <Route path="/about-us" element={<AboutUs />} />
//                     <Route path="/contact-us" element={<ContactUs />} />
//                     <Route path="/pricing" element={<Pricing />} />
//                     <Route path="/refund-policy" element={<RefundPolicy />} />
//                     <Route path="/privacy-policy" element={<PrivacyPolicy />} />
//                     <Route path="/terms" element={<TermsAndConditions />} />

//                     {/* Catch-all route for all other pages */}
//                     <Route path="*" element={<GenericPage />} />
//                   </Routes>
//                 </div>
//               </div>
//               <Footer />
//             </div>
//           </main>
//         </div>
//       </div>
//     </Router>
//   );
// }

// Old Code (commented out): -------------------------------------------
