import React from "react";
import {  useLocation } from "react-router-dom";
import PrizesPage from "./PrizesPage";
import PointsPage from "./PointsPage";

export default function RewardsAndPointsPage() {
  const location = useLocation();
  
  return (
    <div style={{ padding: "20px" }}>
      {location.pathname.endsWith('/points') && <PointsPage />}
      {location.pathname.endsWith('/prizes') && <PrizesPage />}

    </div>
  );
}