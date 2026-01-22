// import React, { useState } from "react";
// import { Drawer_Wrapper_Icon } from "./Icon_svg_wrapper.js";

const Drawer_Wrapper_Icon = () => {
  return (
    <>
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="56" height="56" rx="28" fill="rgba(0, 110, 196, 1)" />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M24.2929 21.2929C24.6834 20.9024 25.3166 20.9024 25.7071 21.2929L31.7071 27.2929C32.0976 27.6834 32.0976 28.3166 31.7071 28.7071L25.7071 34.7071C25.3166 35.0976 24.6834 35.0976 24.2929 34.7071C23.9024 34.3166 23.9024 33.6834 24.2929 33.2929L29.5858 28L24.2929 22.7071C23.9024 22.3166 23.9024 21.6834 24.2929 21.2929Z"
          fill="#ffff"
        />
      </svg>
    </>
  );
};

const Drawer_wrapper = ({ isOpen, setIsOpen, clearTimeoutFunc, Loader }) => {
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
    if (clearTimeoutFunc) {
      clearTimeoutFunc();
    }
    Loader && Loader();
  };

  const overlayStyles = {
    position: "fixed",
    top: "50%",
    right: "41%",
    display: isOpen ? "block" : "none",
    transition: "opacity 1s ease",
    cursor: "pointer",
  };

  const sidebarStyles = {
    position: "fixed",
    top: 0,
    right: isOpen ? 0 : "-700px",
    width: "600px",
    height: "100%",
    backgroundColor: "#F2F7FC",
    color: "transparent",
    transition: "right 1s ease",
    borderRadius: "10px",
  };
  return (
    <div>
      <div style={overlayStyles} onClick={toggleSidebar}>
        {/* <Drawer_Wrapper_Icon /> */}
      </div>
      <div style={sidebarStyles}>
        <div
          style={{
            position: "absolute",
            alignItems: "center",
            justifyContent: "center",
            right: "105%",
            top: "50%",
            cursor: "pointer",
          }}
          onClick={toggleSidebar}
        >
          <Drawer_Wrapper_Icon />
        </div>
      </div>
    </div>
  );
};

export default Drawer_wrapper;
