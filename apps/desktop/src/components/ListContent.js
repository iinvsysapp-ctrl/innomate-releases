import React, { useEffect, useRef, useState } from "react";
import styles from "../styles/ListContent.module.css";
import { IoSearch } from "react-icons/io5/index.js";
import toast from "react-hot-toast";
import { GrAdd } from "react-icons/gr/index.js";
import { MdDelete } from "react-icons/md/index.js";
import cancel from "../assets/svg/cancel.svg";
import edit from "../assets/svg/editIconDark.svg";

const ListContent = ({
	data,
	isAddField,
	isEdit,
	isDelete,
	multiselect,
	setSelectedDevices,
}) => {
	const [selectedId, setSelectedId] = useState(multiselect ? [] : "");
	const [addInput, setAddinput] = useState("");
	const [editInput, setEditinput] = useState("");
	const columnRefs = useRef([]);

	useEffect(() => {
		console.log("multiselecteeeeeeeeeeee", selectedId);
		setSelectedDevices([...selectedId]);
	}, [selectedId]);
	return (
		<div key={0} className={styles.fieldColumn}>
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
					value={data.search}
					onChange={async (e) => {
						// if (data.value.length === 0) {
						// 	toast.dismiss();
						// 	return toast.error("No data available to search!");
						// }
						// const updatedFieldLevels = [...data];
						// updatedFieldLevels[i].search = e.target.value;
						// updatedFieldLevels[i].loading = true;
						// // setFieldLevels(updatedFieldLevels);
						// const idToUse = data?.selectedId || data?.value?.[0]?._id;
						// console.log("Using id:", idToUse);
						// if (!idToUse) {
						// 	console.error("No id available to search!");
						// 	return;
						// }
						// await fetchSearchResults(e.target.value, i, idToUse);
					}}
					onClick={() => {
						// console.log("data.value[0]._id", data?.value[0]?._id, i);
						// handleItemSelect(i, data?.value[0]?._id);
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
				ref={(el) => (columnRefs.current[0] = el)}
				className={styles.scrollableList}
			>
				{(data.value || []).length > 0 ? (
					data.value.map((data) =>
						data ? (
							<React.Fragment key={data._id}>
								{isEdit && data.isEdit === true && data.selected?._id === data._id ? (
									<div className={styles.editInputGroup}>
										<input
											type="text"
											value={editInput}
											onChange={(e) => {
												setEditinput(e.target.value);
											}}
											onBlur={() => {
												// setFieldLevels((prev) => {
												// 	const updated = [...prev];
												// 	updated[i].isEdit = false;
												// 	return updated;
												// });
											}}
											onKeyDown={(e) => {
												if (e.key === "Enter") {
													// modifyField(data.selected?._id, e.target.value, i);
												}
											}}
											style={{
												width: "80%",
												height: "100%",
												background: "rgba(0, 0, 0, 0.35)",
												border: "2px solid rgba(152, 152, 152, 0.3)",
												color: "white",
												borderRadius: "5px",
												outline: "none",
											}}
											autoFocus
										/>{" "}
										<div className={styles.editGroup} style={{ justifyContent: "center" }}>
											<img
												src={cancel}
												style={{ color: "rgba(0, 0, 0, 0.35)", margin: "0px" }}
												height={13}
												onClick={() => {
													// setFieldLevels((prev) => {
													// 	const updated = [...prev];
													// 	updated[i].isEdit = true;
													// 	return updated;
													// });
													setEditinput(data.value);
												}}
											/>
										</div>
									</div>
								) : (
									<div
										className={styles.fieldItem}
										onClick={() => {
											// setCurrentStep(i);
											if (multiselect) {
												if (selectedId.includes(data._id)) {
													setSelectedId((prev) => prev.filter((id) => id !== data._id)); // Remove the id
												} else {
													setSelectedId((prev) => [...prev, data._id]); // Add the id
												}
											} else {
												setSelectedId(data._id);
											}

											// handleItemClick(data._id, i);
										}}
										style={{
											backgroundColor: multiselect
												? selectedId.includes(data._id)
													? "rgba(255, 255, 255, 0.1)" // Highlight the selected item if multiselect is enabled
													: "transparent" // Otherwise, make the background transparent
												: data.selected?._id === data._id
												? "rgba(255, 255, 255, 0.1)" // For non-multiselect, highlight if the item is selected
												: "transparent", // Otherwise, make it transparent
										}}
									>
										{data.value}
										{data.selected?._id === data._id ||
											(selectedId.includes(data._id) && isDelete && (
												<div className={styles.editGroup}>
													<img
														src={edit}
														style={{ color: "rgba(0, 0, 0, 0.35)", margin: "0px" }}
														height={13}
														onClick={() => {
															// setFieldLevels((prev) => {
															// 	const updated = [...prev];
															// 	updated[i].isEdit = true;
															// 	return updated;
															// });
															setEditinput(data.value);
														}}
													/>
													<MdDelete
														color="rgba(0, 0, 0, 0.35)"
														onClick={async () => {
															// const specific_field_data = await getSpecificFieldData(
															// 	"67f8e25b1ed9744e447d9f31",
															// 	data.selected?._id
															// );
															// console.log("specific dataaaaaaaaa", specific_field_data);
															// const parentId = specific_field_data?.data?.parentId;
															// console.log("parentId dataaaaaaaaa", parentId);
															// deleteField(data.selected?._id, i, parentId);
														}}
													/>
												</div>
											))}
									</div>
								)}
							</React.Fragment>
						) : null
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
						<p>No data found</p>
					</div>
				)}

				{data.loading && (
					<div className={styles.loaderClass}>
						<span className="loader_screen"></span>
					</div>
				)}
			</div>
			{isAddField ? (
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
						value={data.isAdd === true ? addInput : ""}
						onChange={async (e) => {
							data.isAdd && setAddinput(e.target.value);
						}}
						onClick={() => {
							// setFieldLevels((prev) => {
							// 	const updated = [...prev];
							// 	updated[i].isAdd = true;
							// 	return updated;
							// });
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
						style={{
							width: "15%",
							height: "80%",
							backgroundColor: "rgba(7, 67, 230, 1)",
							borderRadius: "5px",
							display: "flex",
							justifyContent: "center",
							alignItems: "center",
						}}
					>
						<GrAdd
							cursor={"pointer"}
							onClick={() => {
								// AddField(addInput, selectedId, i);
								// setFieldLevels((prev) => {
								// 	const updated = [...prev];
								// 	updated[i].isAdd = false;
								// 	return updated;
								// });
							}}
						/>
					</div>
				</div>
			) : null}
		</div>
	);
};

export default ListContent;
