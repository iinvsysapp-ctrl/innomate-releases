import React from "react";
import LoginSvg from "../assets/svg/LoginSvg.svg";
import styles from "../styles/LoginScreen.module.css";

function LoginScreen() {
 return (
  <div className={styles.loginContainer} style={{ backgroundImage: `url(${LoginSvg})` }}>
   loginScreen
  </div>
 );
}

export default LoginScreen;
