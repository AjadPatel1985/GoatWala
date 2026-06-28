import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { MainLayout } from "./layouts/MainLayout";
import { AboutPage } from "./pages/About";
import { BlogDetailPage } from "./pages/BlogDetail";
import { BlogsPage } from "./pages/Blogs";
import { BreedDetailPage } from "./pages/BreedDetail";
import { BreedsPage } from "./pages/Breeds";
import { Contact } from "./pages/Contact";
import { GalleryPage } from "./pages/Gallery";
import { GoatListingsPage } from "./pages/GoatListings";
import { HomePage } from "./pages/Home";
import { NotFoundPage } from "./pages/NotFound";

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="goat-listings" element={<GoatListingsPage />} />
          <Route path="breeds" element={<BreedsPage />} />
          <Route path="breeds/:slug" element={<BreedDetailPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="about-us" element={<AboutPage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="blogs" element={<BlogsPage />} />
          <Route path="blogs/:slug" element={<BlogDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={2500} newestOnTop theme="colored" />
    </>
  );
}
