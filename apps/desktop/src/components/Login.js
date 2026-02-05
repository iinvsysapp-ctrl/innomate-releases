import { useState } from "react";
import "../styles/Login.css";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { postApiCall } from "../auth/Api.js";
import { useDispatch } from "react-redux";
import { saveConsoles } from "../core/logManager.js";
import { INFO, LOGIN } from "../core/Constant.js";
import loginBg from "../assets/svg/loginBgSvg.svg";
import { setUserDetails } from "../helper/pojoFile/common_pojo.js";
import { setProfileInfo, setUserId } from "@packages/shared/src/redux/slice/user_slice.js";

function Login() {
	console.error("launcheddddddddddddddddddd");
	const dispatch = useDispatch();
	const [loading, setIsLoading] = useState(false);

	const initialValues = {
		userName: "",
		password: "",
	};

	const validationSchema = Yup.object({
		userName: Yup.string().required("Username is required"),
		password: Yup.string().required("Password is required"),
	});

	const onSubmit = async (values) => {
		saveConsoles(`${INFO} ${LOGIN} Login page onSubmit ${JSON.stringify(values)}`);
		let loginPayload = {
			username: values.userName,
			password: values.password,
		};

		setIsLoading(true);

		try {
			const response = await postApiCall(loginPayload, "web/users/login");
			console.log("response post api", response);

			if (response?.body?.status === "failed") {
				setIsLoading(false);
				toast.dismiss();
				return toast.error(response?.body?.message);
			}
			let userData = response?.body?.user;
			dispatch(setProfileInfo(userData));
			dispatch(setUserId(userData?._id));
			dispatch({
				type: "ALL_STATE_UPDATE",
				authToken: userData?.token,
				user_token: userData?._id,
				associativeDevice: [],
				userDetails: userData,
				loader: false,
			});

			localStorage.setItem("user_id", userData?._id);
			localStorage.setItem("userDetials", JSON.stringify(userData));
			localStorage.setItem("auth_token", userData?.token);

			toast.dismiss();
		} catch (error) {
			console.error("Network or API error:", error);
			setIsLoading(false);
			toast.dismiss();
			if (!navigator.onLine) {
				toast.error("No internet connection. Please check your connection.");
			} else {
				toast.error("Something went wrong while logging in.");
			}
		}
	};

	return (
		<>
			<div className="loginContainer" style={{ backgroundImage: `url(${loginBg})` }}>
				<div className="log-subContainer">
					<div className="titleContainer">
						<div className="gradientText">MULTI PRODUCT WEB APPLICATION</div>
					</div>
					<div className="formContainer">
						<div className="signInText">SIGN IN</div>

						<div className="form-body">
							<Formik
								initialValues={initialValues}
								validationSchema={validationSchema}
								onSubmit={onSubmit}
							>
								{(formik) => (
									<Form>
										<label htmlFor="userName" className="labelText">
											Username
										</label>
										<Field
											type="text"
											id="userName"
											name="userName"
											placeholder="Enter your username"
											className="log-input-field"
										/>
										<ErrorMessage name="userName" component="div" className="errorToast" />

										<label htmlFor="password" className="labelText">
											Password
										</label>
										<div>
											<Field
												type="text"
												id="password"
												name="password"
												placeholder="Enter your password"
												className="log-input-field"
											/>
											<ErrorMessage name="password" component="div" className="errorToast" />
										</div>

										<button className="log-buttonStyle" type="submit">
											{loading ? <span className="loader"></span> : "Submit"}
										</button>
									</Form>
								)}
							</Formik>
						</div>
					</div>
				</div>
			</div>

			{/* } */}
		</>
	);
}

export default Login;
