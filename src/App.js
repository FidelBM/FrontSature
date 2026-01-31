import { BrowserRouter, Routes, Route } from "react-router-dom";
import CatalogPage from "./pages/CatalogPage";
import SatelliteDetail from "./pages/SatelliteDetail";
import "./styles/satellite.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/satellite/:id" element={<SatelliteDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
