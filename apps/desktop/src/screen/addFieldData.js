import React, { useEffect, useRef, useState } from "react";
import background from "../assets/svg/background.svg";
import popupBackground from "../assets/svg/popupBackground.svg";
import styles from "../styles/AddFieldData.module.css";
import { IoSearch } from "react-icons/io5/index.js";
import { MdCancel, MdDelete } from "react-icons/md/index.js";
import edit from "../assets/svg/editIconDark.svg";
import cancel from "../assets/svg/cancel.svg";
import AddFieldHeirarchy from "../components/AddFieldHeirarchy.js";
import ProgressBar from "../components/ProgressBar.js";
import { GrAdd } from "react-icons/gr/index.js";
import toast from "react-hot-toast";
import ListHover from "../components/ListofDevice.js";
import { useLocation, useNavigate } from "react-router-dom";
import DeletePopup from "../components/DeletePopup.js";
import { deleteApiCall, getApiCall, postApiCall } from "../auth/Api.js";
import { useSelector } from "react-redux";

const AddFieldData = () => {
	const { state } = useLocation();
	const selectedDevice = state?.selectedDevice;

	console.log("selected device.......", state);

	const [title, setTitle] = useState([]);
	const [progress, setProgress] = useState([]);
	const [pathArray, setPathArray] = useState([]);
	const [editInput, setEditinput] = useState("");
	const [selectedId, setSelectedId] = useState("");
	const [currentStep, setCurrentStep] = useState(-1);
	const [showDeletePopup, setShowDeletePopup] = useState(false);
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);
	const [deleteFieldParams, setDeleteFieldParams] = useState(null);
	const [fieldLevels, setFieldLevels] = useState([
		{
			selected: null,
			value: [],
			loading: false,
			search: "",
			selectedId: "",
			isEdit: false,
			isAdd: false,
			addInput: "",
		},
	]);
	useEffect(() => {
		setPathArray(() => progress.map((item) => item?.value).filter(Boolean));
	}, [progress]);

	const user_id = useSelector((state) => state.user_state.user_id);

	const columnRefs = useRef([]);
	const [activeTitle, setActiveTitle] = useState({});

	const [deviceCounts, setDeviceCounts] = useState(null);

	const fetchDeviceCounts = async () => {
		console.log("selectedId", selectedId);
		try {
			const response = await getApiCall(
				{},
				`/web/devices/getFieldCount?locationId=${selectedId}&userId=${user_id}`,
			);

			console.log("Response listttttttt", response);

			if (response.statusCode === 200) {
				setDeviceCounts(response.body.totalCount);
			}
		} catch (err) {
			console.log("Error fetching device counts", err);
		}
	};

	const AddField = async (values, id, writeAtIndex) => {
		console.log("PROPSSSS", title, writeAtIndex, id);
		try {
			const parentId = id;
			return postApiCall(
				{
					userId: user_id,
					name: "list",
					value: [values],
					parentId,
					groupId: title[writeAtIndex]?._id,
				},
				"web/users/addLocation",
			).then((response) => {
				console.log("added succesfully..........", response);
				if (response.statusCode === 201) {
					const newItem = response.body.savedLocations[0];
					setFieldLevels((prev) => {
						const updated = [...prev];
						updated[writeAtIndex].value = [...updated[writeAtIndex].value, newItem];
						updated[writeAtIndex].loading = false;
						updated[writeAtIndex].addInput = "";
						return updated;
					});

					toast.success("Successfully added!");
				}
			});
		} catch (err) {
			console.error("Error fetching locations:", err);
		}
	};

	const LinkLocation = async (devices) => {
		console.log("serial numbers", devices, selectedId);
		try {
			const response = await postApiCall(
				{
					UID: user_id,
					serialNumbers: devices,
					location: selectedId,
					location_Path: pathArray,
				},
				"web/devices/locationDetails",
			);

			console.log("Locations updated successfully:", response);
			if (response.body.status === "success") {
				toast.success("Successfully linked location to the devices!");
			} else if (response.body.status === "partial_success") {
				console.log("Some devices were not updated!");
				toast.success("Some devices were not found and not updated.");
			}

			navigate(-1);
		} catch (err) {
			console.error("Error fetching locations:", err);
		}
	};

	const fetchLocations = async () => {
		try {
			setLoading(true);
			getApiCall({}, `/web/users/getTitle?userId=${user_id}&name=Title`).then((res) => {
				setTitle(res.body.locations);
				setProgress(res.body.locations);
				// setActiveTitle({ [res.body.locations[0].value]: true });

				setSelectedId(res.body.locations[0]._id);

				if (res.body.locations[0]?._id) {
					fetchFieldData(user_id, res.body.locations[0]._id);
				}
				setActiveTitle((prevActiveTitle) => {
					const newActiveTitle = { ...prevActiveTitle };
					const locations = res.body.locations;
					console.error("locations", locations, fieldLevels);
					fieldLevels.forEach((value, index) => {
						newActiveTitle[locations[index].value] = true;
					});

					return newActiveTitle;
				});
				setLoading(false);
			});
		} catch (err) {
			setLoading(false);
			toast.error("Error fetching locations!");
			console.log("Error fetching locations:", err);
		}
	};

	const fetchFieldData = async (userId, Id, index, page, fetchOnScroll) => {
		const writeAtIndex = index === undefined ? 0 : index + 1;

		console.log("Id...", Id);
		try {
			getApiCall(
				{},
				`/web/users/getFieldValue?userId=${userId}&Id=${Id}&page=${page}&limit=20`,
			).then((res) => {
				console.log("API response:", fetchOnScroll, res.body.firstLevel, fieldLevels);

				setFieldLevels((prev) => {
					const updated = [...prev];

					updated[writeAtIndex] = {
						...updated[writeAtIndex],
						value: fetchOnScroll
							? [...(updated[writeAtIndex]?.value || []), ...(res.body.firstLevel || [])]
							: res.body.firstLevel || [],
						page: res.body.page || 1,
						totalPages: res.body.totalPages || 1,
						loading: false,
					};

					// Remove the next index entirely if current response is empty
					if ((res.body.firstLevel || []).length === 0 && updated.length > writeAtIndex + 1) {
						updated.splice(writeAtIndex + 1); // Trims everything after current index
					}

					return [...updated];
				});
			});
		} catch (err) {
			console.log("Error fetching field data:", err);
		}
	};

	const modifyField = async (id, value, index) => {
		console.log("Modify data...........", id, value);
		let modifiedFields = [
			{
				_id: id,
				value: value,
			},
		];

		try {
			console.log("modifiedFields,,,", modifiedFields);

			const res = await postApiCall({ updates: modifiedFields }, "web/users/updateLocation");

			console.log("res modify", res);

			const parsedRes = typeof res === "string" ? JSON.parse(res) : res;

			if (parsedRes?.statusCode === 200) {
				const specific_field_data = await getSpecificFieldData(id);
				console.log("specific data", specific_field_data);

				const parentId = specific_field_data[0].parentId;
				toast.success("Modified Field successfully!");
				fetchFieldData(user_id, parentId, index - 1, 1);
			}
		} catch (err) {
			console.log("Error modifying locations:", err);
		}
	};

	const deleteField = (id, index, parentId) => {
		return new Promise(async (resolve, reject) => {
			setLoading(true);
			const deletedFields = [
				{
					_id: id,
					user_id: user_id,
				},
			];

			try {
				const res = await deleteApiCall({ ids: deletedFields }, "web/users/removeField");
				console.log("ressssssssss after delete", res);

				if (res.statusCode === 200) {
					localStorage.setItem("BreadCrumbs", []);
					toast.success("Deleted Field successfully!");
					setShowDeletePopup(false);

					await fetchFieldData(user_id, parentId, index - 1, 1);

					resolve(res);
				} else {
					toast.error("Failed to delete field!");
					reject(new Error("Failed to delete field"));
				}
			} catch (err) {
				console.log("Error deleting locations:", err);
				toast.error("Error deleting locations!");
				reject(err);
			} finally {
				setLoading(false);
			}
		});
	};

	const getSpecificFieldData = async (Id) => {
		try {
			const res = await getApiCall(
				{},
				`/web/users/getSpecificFieldData?userId=${user_id}&Id=${Id}`,
			);

			const parsedRes = typeof res === "string" ? JSON.parse(res) : res;
			console.log("resssssssss", parsedRes.body);

			const body =
				typeof parsedRes.body === "string" ? JSON.parse(parsedRes.body) : parsedRes.body;
			return body.data;
		} catch (err) {
			console.log("Error fetching field data:", err);
			return null;
		}
	};

	const screenTitle = () => {
		switch (state?.screen) {
			case "settings":
				return "GROUP SETTINGS";
			case "devicePage":
				return "LOCATION SETTINGS";
			default:
				return "ADD GROUP'S LIST";
		}
	};

	const handleItemClick = async (id, index) => {
		setActiveTitle((prevActiveTitle) => {
			const newActiveTitle = { ...prevActiveTitle };
			Object.keys(newActiveTitle).forEach((key) => {
				newActiveTitle[key] = false;
			});
			for (let i = 0; i <= index + 1 && i < title.length; i++) {
				newActiveTitle[title[i]?.value] = true;
			}

			return newActiveTitle;
		});

		console.log("Handle  clicked..........", index, fieldLevels[index].isEdit);

		if (fieldLevels[index].isEdit != true) {
			setFieldLevels((prev) => {
				const updated = [...prev];
				updated[index] = {
					...updated[index],
					selected: updated[index].value.find((item) => item._id === id),
				};
				const selectedProgress = updated.slice(0, index + 1).map((level) => level.selected);

				const totalLength = title.length;

				while (selectedProgress.length < totalLength) {
					selectedProgress.push({});
				}

				setProgress(selectedProgress);

				console.log("Updatedddddddddddddd", updated);
				if (index === totalLength - 1) {
					return updated;
				}
				return updated.slice(0, index + 1);
			});

			if (index !== title.length - 1) {
				await fetchFieldData(user_id, id, index);
			}
		}
	};

	const submit = () => {
		console.log("state.screen", state?.screen);
		if (state?.screen === "unlinked" || state?.screen === "devicePage") {
			let serial_no = state.selectedDevice.map((loc) => loc.serial_no);
			console.log("location.........", state.selectedDevice, serial_no);
			if (fieldLevels[0].selected != null) {
				LinkLocation(serial_no);
				navigate(-1);
			} else {
				return toast.error("Please select atleast one field!");
			}
		} else {
			navigate("/home?view=multi");
		}
	};

	useEffect(() => {
		fetchLocations();
	}, []);

	useEffect(() => {
		const cleanupFns = [];

		columnRefs.current.forEach((col, i) => {
			if (!col) {
				return;
			}

			let lastScrollTop = col.scrollTop;

			const onScroll = async () => {
				const { scrollTop, scrollHeight, clientHeight } = col;
				const scrollingDown = scrollTop > lastScrollTop;
				const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;
				lastScrollTop = scrollTop;

				if (scrollingDown && isAtBottom && fieldLevels[i]?.page < fieldLevels[i]?.totalPages) {
					if (fieldLevels[i]?.loading) {
						return;
					}

					setFieldLevels((prev) => {
						const updated = [...prev];
						updated[i] = {
							...updated[i],
							loading: true,
						};
						return updated;
					});

					const nextPage = fieldLevels[i]?.page + 1 || 1;

					try {
						const specific_field_data = await getSpecificFieldData(fieldLevels[i].value[0]._id);
						const parent_id = specific_field_data[0].parentId;

						setTimeout(async () => {
							await fetchFieldData(user_id, parent_id, i - 1, nextPage, true);
						}, 1000);
					} catch (error) {
						setFieldLevels((prev) => {
							const updated = [...prev];
							updated[i] = {
								...updated[i],
								loading: false,
							};
							return updated;
						});
					}
				}
			};

			col.addEventListener("scroll", onScroll);
			cleanupFns.push(() => col.removeEventListener("scroll", onScroll));
		});

		return () => {
			cleanupFns.forEach((fn) => fn());
		};
	}, [fieldLevels]);

	useEffect(() => {
		columnRefs.current[1]?.scrollIntoView({ behavior: "smooth" });
	}, []);
	const fetchSearchResults = async (query, levelIndex, id) => {
		try {
			const searchQuery = query.trim();
			let specific_field = await getSpecificFieldData(id);
			let parent_id = specific_field[0]?.parentId; // safer access

			if (!searchQuery) {
				console.log("Empty search, fetching all under parent:", parent_id);

				const response = await getApiCall(
					{},
					`/web/users/getFieldValue?userId=${user_id}&Id=${parent_id}&page=1&limit=20`,
				);

				const data = response.body;
				console.log("Fetched all data under parent:", data);

				setFieldLevels((prev) => {
					const updated = [...prev];
					updated[levelIndex].value = data.firstLevel;
					updated[levelIndex].loading = false;
					return updated;
				});
				return;
			}

			const response = await getApiCall(
				{},
				`/web/users/getSearchFieldData?userId=${user_id}&search=${searchQuery}&parentId=${parent_id}`,
			);

			const data = response.body;
			console.log("Searched data:", data);

			setFieldLevels((prev) => {
				const updated = [...prev];
				updated[levelIndex].prevValue = updated[levelIndex].value;
				updated[levelIndex].value = data.results;
				updated[levelIndex].loading = false;
				return updated;
			});
		} catch (error) {
			console.error("Error fetching search results:", error);
		}
	};

	const handleItemSelect = (levelIndex, selectedItem) => {
		const updatedFieldLevels = [...fieldLevels];
		updatedFieldLevels[levelIndex].selectedId = selectedItem;

		setFieldLevels(updatedFieldLevels);
	};
	return (
		<div className={styles.full} style={{ backgroundImage: `url(${background})` }}>
			{loading && (
				<div className="loaderOverlay">
					<span className="Loader"></span>
				</div>
			)}
			<div className={styles.outerCont} style={{ backgroundImage: `url(${popupBackground})` }}>
				<div className={styles.header}>
					<div className={styles.title}>
						<div className={styles.titleCont}>{screenTitle()}</div>
					</div>
					<div
						style={{
							width: "5%",
							position: "absolute",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							right: "1%",
						}}
					>
						<MdCancel
							size={25}
							style={{ cursor: "pointer" }}
							onClick={() => {
								navigate(-1);
							}}
						/>
					</div>
				</div>

				<div className={styles.tabAndListWrapper}>
					<AddFieldHeirarchy title={title} activeTitle={activeTitle} route={state?.screen || ""} />

					<div className={styles.listCont}>
						{fieldLevels.map((field, i) => {
							const filteredData = field?.value?.filter((data) =>
								data?.value?.toLowerCase().includes(field?.search?.toLowerCase()),
							);

							return (
								<div
									key={i}
									className={styles.fieldColumn}
									style={{ marginRight: i !== fieldLevels.length - 1 ? "20px" : "0px" }}
								>
									<div
										style={{
											position: "relative",
											width: "100%",
											height: "10%",
										}}
									>
										<span
											style={{
												position: "absolute",
												left: "10px",
												top: "50%",
												transform: "translateY(-50%)",
												pointerEvents: "none",
												color: "#888",
											}}
										>
											<IoSearch />
										</span>
										<input
											type="text"
											placeholder="Search"
											value={field.search}
											onChange={async (e) => {
												const updatedFieldLevels = [...fieldLevels];
												updatedFieldLevels[i].search = e.target.value;
												updatedFieldLevels[i].loading = true;
												setFieldLevels(updatedFieldLevels);

												const idToUse = field?.selectedId || field?.value?.[0]?._id;

												console.log("Using id:", idToUse);

												if (!idToUse) {
													console.error("No id available to search!");
													return;
												}

												await fetchSearchResults(e.target.value, i, idToUse);
											}}
											onClick={() => {
												console.log("field.value[0]._id", field?.value[0]?._id, i);
												handleItemSelect(i, field?.value[0]?._id);
											}}
											style={{
												color: "white",
												backgroundColor: "rgba(70, 64, 64, 0.12)",
												paddingLeft: "35px",
												width: "100%",
												height: "100%",
												border: "2px solid rgba(70, 64, 64, 0.12)",
												borderRadius: "5px",
												outline: "none",
											}}
										/>
									</div>
									<div
										style={{
											widows: "100%",
											height: "400px",
											overflowY: "auto",
										}}
										ref={(el) => (columnRefs.current[i] = el)}
										className={styles.scrollableList}
									>
										{((field.search ? filteredData : field.value) || []).length > 0 ? (
											(field.search ? filteredData : field.value).map((data) =>
												data ? (
													<React.Fragment key={data._id}>
														{field.isEdit === true && field.selected?._id === data._id ? (
															<div className={styles.editInputGroup}>
																<input
																	type="text"
																	value={editInput}
																	onChange={(e) => {
																		setEditinput(e.target.value);
																	}}
																	onBlur={() => {
																		setFieldLevels((prev) => {
																			const updated = [...prev];
																			updated[i].isEdit = false;
																			return updated;
																		});
																	}}
																	onKeyDown={(e) => {
																		if (e.key === "Enter") {
																			modifyField(field.selected?._id, e.target.value, i);
																			setFieldLevels((prev) => {
																				const updated = [...prev];
																				updated[i].isEdit = false;
																				return updated;
																			});
																		}
																	}}
																	style={{
																		width: "80%",
																		height: "100%",
																		background: "rgba(0, 0, 0, 0.35)",
																		border: "2px solid rgba(152, 152, 152, 0.3)",
																		color: "white",
																		borderRadius: "5px",
																		margin: "0px",
																		outline: "none",
																	}}
																	autoFocus
																/>
																<div className={styles.editGroup} style={{ justifyContent: "center" }}>
																	<img
																		src={cancel}
																		style={{ color: "rgba(0, 0, 0, 0.35)", margin: "0px" }}
																		height={13}
																		onClick={() => {
																			setFieldLevels((prev) => {
																				const updated = [...prev];
																				updated[i].isEdit = true;
																				return updated;
																			});

																			setEditinput(data.value);
																		}}
																	/>
																</div>
															</div>
														) : (
															<div
																className={styles.fieldItem}
																onClick={() => {
																	setCurrentStep(i);
																	console.error(
																		"data.idddddddddddd",
																		data._id,
																		data.value,
																		pathArray[i],
																		i,
																		pathArray.length - 1,
																	);
																	setSelectedId(data._id);
																	handleItemClick(data._id, i);
																	if (data.value === pathArray[i]) {
																		setPathArray((prev) => prev.slice(0, i + 1));
																	} else if (pathArray.length - 1 > i) {
																		setPathArray((prev) => {
																			const temp = prev.slice(0, i);
																			return [...temp, data.value];
																		});
																	} else if (i === pathArray.length - 1) {
																		setPathArray((prev) => {
																			const temp = prev.slice(0, i);
																			return [...temp, data.value];
																		});
																	} else {
																		setPathArray((prev) => [...prev, data.value]);
																	}
																}}
																style={{
																	backgroundColor:
																		field.selected?._id === data._id
																			? "rgba(255, 255, 255, 0.1)"
																			: "transparent", // Example color
																}}
															>
																{data.value}
																{field.selected?._id === data._id && state?.screen === "settings" && (
																	<div className={styles.editGroup}>
																		<img
																			src={edit}
																			height={13}
																			alt="Edit"
																			onClick={(e) => {
																				e.stopPropagation();
																				setFieldLevels((prev) => {
																					const updated = [...prev];
																					updated[i].isEdit = true;
																					return updated;
																				});

																				setEditinput(data.value);
																			}}
																		/>
																		<MdDelete
																			color="grey"
																			onClick={async (e) => {
																				e.stopPropagation();
																				const specific_field_data = await getSpecificFieldData(
																					field.selected?._id,
																				);
																				console.log("specific dataaaaaaaaa", specific_field_data);
																				const parentId = specific_field_data[0]?.parentId;
																				console.log("parentId dataaaaaaaaa", parentId);
																				fetchDeviceCounts();
																				setShowDeletePopup(true);
																				setDeleteFieldParams(
																					() => () => deleteField(field.selected?._id, i, parentId),
																				);
																			}}
																		/>
																	</div>
																)}
															</div>
														)}
													</React.Fragment>
												) : null,
											)
										) : (
											<div
												style={{
													height: "100%",
													width: "100%",
													display: "flex",
													justifyContent: "center",
													alignItems: "center",
												}}
											>
												{field.loading ? (
													<div className={styles.loaderClass}>
														<span className="loader_screen"></span>
													</div>
												) : (
													<p>No data found</p>
												)}
											</div>
										)}
									</div>
									<div
										style={{
											position: "relative",
											width: "100%",
											height: "13%",
											display: "flex",
											alignItems: "center",
											justifyContent: "space-around",
											flexDirection: "row",
										}}
									>
										<input
											type="text"
											placeholder="Add new entry"
											maxLength={15}
											value={field.isAdd ? field.addInput || "" : ""}
											onChange={async (e) => {
												field.isAdd &&
													setFieldLevels((prev) =>
														prev.map((field, index) =>
															index === i ? { ...field, addInput: e.target.value } : field,
														),
													);
											}}
											onClick={() => {
												setFieldLevels((prev) =>
													prev.map((field, index) => ({
														...field,
														isAdd: index === i,
														addInput: index === i ? field.addInput : "",
													})),
												);
											}}
											onKeyDown={(e) => {
												if (e.key === "Enter") {
													AddField(field.addInput, selectedId, i);
													setFieldLevels((prev) => {
														const updated = [...prev];
														updated[i].isAdd = false;
														return updated;
													});
												}
											}}
											style={{
												backgroundColor: "rgba(70, 64, 64, 0.12)",
												paddingLeft: "5%",
												width: "80%",
												height: "80%",
												border: "2px solid rgba(70, 64, 64, 0.12)",
												borderRadius: "5px",
												outline: "none",
												color: "white",
											}}
										/>
										<div
											className={styles.addButton}
											style={{
												width: "15%",
												height: "80%",
												backgroundColor: "rgba(7, 67, 230, 1)",
												borderRadius: "5px",
												display: "flex",
												justifyContent: "center",
												alignItems: "center",
												cursor: "pointer",
											}}
											onClick={() => {
												AddField(field.addInput, selectedId, i);
												setFieldLevels((prev) => {
													const updated = [...prev];
													updated[i].isAdd = false;
													return updated;
												});
											}}
										>
											<GrAdd cursor={"pointer"} />
										</div>
									</div>
								</div>
							);
						})}
					</div>
				</div>
				<div className={styles.bottombar}>
					<div className={styles.progressCont}>
						{state?.screen !== "addTitleData" && state?.screen !== "settings" ? (
							<>
								<p
									style={{
										margin: "0px",
										paddingLeft: "8%",
										fontSize: "14px",
										fontWeight: "700",
									}}
								>
									Selected Location
								</p>
								<ProgressBar steps={progress} currentStep={currentStep} />
							</>
						) : null}
					</div>

					<div className={styles.selectedDevice}>
						{selectedDevice?.length ? <ListHover items={selectedDevice} /> : null}
					</div>
					<div className={styles.button}>
						<button
							style={{
								width: "30%",
								height: "40%",
								border: "none",
								borderRadius: "5px",
								backgroundColor: "rgba(7, 67, 230, 1)",
								color: "white",
							}}
							onClick={() => {
								submit();
							}}
						>
							SAVE
						</button>
					</div>
				</div>
			</div>
			{showDeletePopup && (
				<DeletePopup
					deviceCount={deviceCounts}
					subField={fieldLevels[fieldLevels.length - 1].value.length}
					ondelete={deleteFieldParams}
					onclose={() => setShowDeletePopup(false)}
				/>
			)}
		</div>
	);
};

export default AddFieldData;
