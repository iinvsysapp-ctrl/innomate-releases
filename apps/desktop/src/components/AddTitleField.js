import React, { useEffect, useState } from "react";
import styles from "../styles/AddTitleField.module.css";
import { Formik, Form, Field, FieldArray, ErrorMessage } from "formik";
import * as Yup from "yup";
import { MdCancel } from "react-icons/md/index.js";
import background from "../assets/svg/background.svg";
import popupBackground from "../assets/svg/popupBackground.svg";
import addIcon from "../assets/svg/addFieldIcon.svg";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { deleteApiCall, getApiCall, postApiCall } from "../auth/Api.js";

const AddTitleField = () => {
	const [initialValues, setInitialValues] = useState({ fields: [{ value: "" }] });
	const [isModify, setIsModify] = useState(false);
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);

	const { state } = useLocation();

	const screen = state?.screen;

	const user_id = useSelector((state) => state.user_state.user_id);

	console.log("user_id.........", user_id);

	const modifyTitle = async (value) => {
		return postApiCall(
			{
				updates: value,
			},
			"web/users/updateLocation",
		).then((response) => {
			console.log("modifyyyyyyyyy", response);
			if (response.statusCode === 200) {
				console.log("modified succesfully..........", response);
			}
		});
	};

	useEffect(() => {
		getApiCall({}, `/web/users/getTitle?userId=${user_id}&name=Title`).then((response) => {
			console.log("response..........title", response);

			if (response.body?.locations?.length > 0) {
				setIsModify(true);
			} else {
				setIsModify(false);
			}
			console.error("enterddddddddddddddddd", response.statusCode);
			if (response.statusCode === 200) {
				console.error("enterddddddddddddddddd");
				setInitialValues({ fields: response.body.locations });
			}
		});
	}, []);
	const AddTitle = async (values) => {
		return postApiCall(
			{
				userId: user_id,
				name: "Title",
				value: values, // Adjust to send an array of fields
			},
			"web/users/addLocation",
		).then((response) => {
			if (response.statusCode === 201) {
				console.log("added succesfully..........", response);
			}
		});
	};

	const deleteTitle = async (value) => {
		console.error("deletedFields", value);
		return deleteApiCall({ ids: value, isGroup: true }, "web/users/removeField").then(
			(response) => {
				console.log("modifyyyyyyyyy", response);
				if (response.statusCode === 200) {
					localStorage.setItem("BreadCrumbs", []);
					console.log("modified succesfully..........", response);
				}
			},
		);
	};

	const validationSchema = Yup.object({
		fields: Yup.array()
			.of(
				Yup.object().shape({
					value: Yup.string()
						.trim()
						.required("This field is required")
						.max(20, "Maximum 20 characters allowed"),
				}),
			)
			.min(1, "At least 1 field is required")
			.max(4, "Maximum of 4 fields allowed"),
	});

	const hasDuplicates = (arr) => {
		const seen = new Set();
		for (const item of arr) {
			if (seen.has(item.value.toLowerCase())) {
				return true;
			}
			seen.add(item.value.toLowerCase());
		}
		return false;
	};

	const onSubmit = (values) => {
		setLoading(true); // Show loader

		const fieldValues = values.fields;
		console.log("Submitted values:", fieldValues);

		if (hasDuplicates(fieldValues)) {
			toast.dismiss();
			toast.error("Duplicate values found in the fields!");
			setLoading(false);
			return;
		}

		const modifiedFields = [];
		const newFields = [];
		const deletedFields = [];

		initialValues.fields.forEach((initialField) => {
			const stillExists = values.fields.find((field) => field._id === initialField._id);
			if (initialField._id && !stillExists) {
				deletedFields.push({ _id: initialField._id });
			}
		});

		values.fields.forEach((field, index) => {
			if (field._id) {
				if (initialValues.fields[index] && field.value !== initialValues.fields[index]?.value) {
					modifiedFields.push({
						_id: field._id,
						value: field.value.trim(),
					});
				}
			} else {
				if (Array.isArray(field)) {
					field.forEach((data) => {
						if (data && typeof data.value === "string") {
							newFields.push(data.value.trim());
						}
					});
				} else if (field && typeof field.value === "string") {
					newFields.push(field.value.trim());
				}
			}
		});

		console.error("deletedFields", deletedFields);

		Promise.all([
			isModify && newFields.length > 0 ? AddTitle(newFields) : null,
			isModify && deletedFields.length > 0 ? deleteTitle(deletedFields) : null,
			isModify && modifiedFields.length > 0 ? modifyTitle(modifiedFields) : null,
			!isModify ? AddTitle(newFields) : null,
		])
			.then(() => {
				toast.success("Updated Field's Title Successfully!");
				setTimeout(() => {
					setLoading(false);
					if (screen === "addTitle") {
						navigate(-1);
					} else {
						navigate("/addData", {
							state: {
								screen: "addTitleData",
							},
						});
					}
				}, 1000);
			})
			.catch((err) => {
				console.error("Error updating fields:", err);
				toast.error("Failed to update fields.");
				setLoading(false); // Hide loader
			});
	};

	return (
		<div className={styles.full} style={{ backgroundImage: `url(${background})` }}>
			{loading && (
				<div className="loaderOverlay">
					<span className="Loader"></span>
				</div>
			)}
			<Formik
				enableReinitialize
				initialValues={initialValues}
				validationSchema={validationSchema}
				onSubmit={onSubmit}
			>
				{({ values }) => (
					<Form
						className={styles.fieldOuterCotainer}
						style={{ backgroundImage: `url(${popupBackground})`, position: "relative" }}
					>
						{screen !== "login" ? (
							<MdCancel
								size={25}
								style={{ position: "absolute", right: "2%", top: "3%", cursor: "pointer	" }}
								onClick={() => {
									navigate(-1);
								}}
							/>
						) : null}

						<div className={styles.header}>
							<p style={{ margin: "0px", marginRight: "10px" }}>ADD GROUPS</p>
						</div>
						<FieldArray name="fields">
							{({ push, remove }) => (
								<div className={styles.fieldOuterCont}>
									<div className={styles.fieldTextGroup}>
										{values.fields.map((data, index) => (
											<div
												key={data._id || index}
												className={styles.fieldWrapper}
												style={{ marginTop: "2%" }}
											>
												<div className={styles.fieldContainer} style={{ marginLeft: `${index * 23}%` }}>
													<div className={styles.fieldInputContainer}>
														<p style={{ width: "90%", margin: "0px" }}>Group {index + 1}</p>

														<Field
															name={`fields[${index}].value`} // This accesses the value key from each object
															type="text"
															placeholder={`Enter Field ${index + 1}`}
															className={styles.fieldInput}
														/>
														<ErrorMessage
															name={`fields[${index}].value`} // Handle error for the specific field
															component="div"
															className={styles.errorText}
														/>
													</div>

													{index !== values.fields?.length - 1 && (
														<div className={styles.connectorLine}></div>
													)}

													{index !== 0 && (
														<MdCancel
															title="Remove this field"
															onClick={() => remove(index)}
															className={styles.cancelIcon}
															size={20}
														/>
													)}

													{index === values.fields?.length - 1 && values.fields?.length < 4 && (
														<img
															src={addIcon}
															title="Add this field"
															alt="Add Icon"
															style={{ cursor: "pointer" }}
															onClick={() => push({ value: "" })} // Ensure new field is added with a 'value' key
														/>
													)}
												</div>
											</div>
										))}
									</div>
								</div>
							)}
						</FieldArray>
						{values.fields?.length > 0 && (
							<button
								type="submit"
								style={{
									backgroundColor: "rgba(7, 67, 230, 1)",
									width: "auto",
									height: "7%",
									border: "none",
									borderRadius: "5px",
									color: "white",
								}}
							>
								{isModify ? "Save Changes" : "Next"}
							</button>
						)}
					</Form>
				)}
			</Formik>
		</div>
	);
};

export default AddTitleField;
