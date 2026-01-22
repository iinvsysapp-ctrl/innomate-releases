import React from "react";
import "../styles/LoaderComponent.css";

export default function LoaderComponent({ text = false }) {
 return (
  <div className="loader-container">
   <div style={{ display: "flex", flexDirection: "column" }}>
    <div className="spinner"></div>
    {text && (
     <div
      style={{
       color: "white",
       fontFamily: "SF Pro Regular",
       fontSize: "18px",
       fontWeight: "700",
      }}
     >
      Fetching ...
     </div>
    )}
   </div>
  </div>
 );
}
