import React from "react";
import "../styles/ONOFFLoader.css";

function ONOFFLoader(props) {
 return (
  <React.Fragment>
   {props.loadingOnOff && (
    <>
     <div
      className="spinner-border"
      role="status"
      style={{
       position: "absolute",
       //    top: "25%",
       //    left: "35%",
       //    transform: "translate(-50%, -50%)",
       color: "white",
      }}
     ></div>
    </>
   )}
  </React.Fragment>
 );
}

export default ONOFFLoader;
