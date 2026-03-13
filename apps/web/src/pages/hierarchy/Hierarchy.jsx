import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HierarchyInputRow from "../../components/hierarchy/HierarchyInputRow";
import TransparentButton from "../../utils/TransparentButton";
import useBreakpoint from "../../hooks/useBreakpoint";
import { getPaddingLeft, getRowHeight } from "../../utils/layoutUtils";
import { CirclePlusIcon, InfoIcon, useHierarchy } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import ScreenHeader from "../../components/common/ScreenHeader";
import Button from "../../utils/Button";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ConnectorSVG from "../../components/hierarchy/ConnectorSvgComponent";
import HierarchySkeletonRow from "../../components/skeleton/hierarchyModule/HierarchySkeletonRow";
import LinkButton from "../../utils/LinkButton";

/* Connector SVG */

/* Main Component */
export default function HierarchySetup() {
	const {
		hierarchy: rawHierarchy,
		setHierarchy,
		createHierarchy,
		getHierarchyLevels,
	} = useHierarchy();
	const userId = useSelector((state) => state.user_state.user_id);
	const buttonRefs = useRef([]);
	const savedHierarchyRef = useRef(null);

	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];

	const isModified = useMemo(() => {
		const saved = savedHierarchyRef.current;
		if (!saved) return false;
		if (hierarchy.length !== saved.length) return true;
		return hierarchy.some((item, idx) => item.value !== saved[idx]?.value);
	}, [hierarchy, rawHierarchy]);

	const MAX_LEVELS = 4;
	const width = useBreakpoint();
	const { theme } = useTheme();
	const [isLoading, setIsLoading] = useState(true);

	const navigate = useNavigate();

	const activeCount = hierarchy.length;
	const canAddMore = activeCount < MAX_LEVELS;
	const atMax = hierarchy.length >= MAX_LEVELS;

	useEffect(() => {
		getHierarchyLevels().then((result) => {
			savedHierarchyRef.current = result?.data?.map((item) => ({ ...item })) ?? [];
			setIsLoading(false);
		});
	}, []);
	useEffect(() => {
		if (savedHierarchyRef.current === null && rawHierarchy?.length > 0) {
			savedHierarchyRef.current = rawHierarchy.map((item) => ({ ...item }));
		}
	}, [rawHierarchy]);
	const addLevel = () => {
		if (hierarchy.length < MAX_LEVELS) {
			const newRow = {
				id: `${Date.now()}-${Math.random()}`,
				value: "",
			};
			setHierarchy([...hierarchy, newRow]);
		}
	};

	const handleAdd = (index) => {
		const isLast = index === hierarchy.length - 1;
		const isMaxReached = index + 1 >= MAX_LEVELS;

		if (isMaxReached || !isLast) return;

		const hasEmpty = hierarchy.slice(0, index + 1).some((item) => !item?.value.trim());
		if (hasEmpty) {
			buttonRefs.current[index]?.shake();
			return;
		}

		const newRow = { id: `${Date.now()}-${Math.random()}`, value: "" };
		const updated = [...hierarchy];
		updated.splice(index + 1, 0, newRow);
		setHierarchy(updated);
	};

	const toPascalCase = (text) => text.replace(/[^a-zA-Z0-9 ]/g, "");

	const handleTextChange = (value, index) => {
		const updated = [...hierarchy];
		updated[index].value = toPascalCase(value);
		setHierarchy(updated);
	};

	const removeLevel = (id) => {
		setHierarchy((prev) => {
			const index = prev.findIndex((item) => item.id === id);
			if (index === -1) return prev;
			return prev.slice(0, index);
		});
	};

	const lastIndex = hierarchy.length - 1;
	const rowHeight = getRowHeight(width);
	const lastPaddingLeft = getPaddingLeft(lastIndex, rowHeight, width);

	return (
		<div
			className="flex w-full h-full overflow-hidden"
			style={{ background: theme.colors.background }}
		>
			<div className="flex-1 flex flex-col h-full overflow-hidden min-h-0">
				<main className="flex-1 overflow-hidden md:p-2  min-h-0">
					<ScreenHeader
						title={"Hierarchy Setup"}
						subtitle={"Organize your home by creating spaces like Apartment, Floor, Home or Room."}
						children={
							<div className="hidden lg:flex h-full items-center gap-5">
								<div className="flex-1">
									<TransparentButton
										onClick={addLevel}
										disabled={atMax}
										Icon={() => <CirclePlusIcon size={22} color={theme.colors.primary} />}
										title={"Add Hierarchy"}
									/>
								</div>
								<div className="flex-1">
									<Button
										title={isModified ? "Save Changes" : "Continue"}
										disabled={false}
										onClick={() => {
											if (isModified) {
												createHierarchy(hierarchy, () => {
													alert("Hierarchy created successfully!");
													navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
												});
											} else {
												navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
											}
										}}
									/>
								</div>
							</div>
						}
					/>
					<div className="w-full overflow-hidden">
						<div className="flex mt-10 flex-col mx-auto md:w-[75%] lg:w-[68%] p-2">
							{isLoading ? (
								Array(MAX_LEVELS)
									.fill(0)
									.map((_, idx) => {
										const rowH = getRowHeight(width);
										const paddingLeft = getPaddingLeft(idx, rowH, width);

										return <HierarchySkeletonRow key={idx} paddingLeft={paddingLeft} theme={theme} />;
									})
							) : (
								<>
									<AnimatePresence mode="popLayout">
										{hierarchy.map((item, idx) => {
											const rowH = getRowHeight(width);
											const paddingLeft = getPaddingLeft(idx, rowH, width);

											return (
												<motion.div
													key={item.id}
													layout
													initial={{ opacity: 0, y: -20, scale: 0.95 }}
													animate={{ opacity: 1, y: 0, scale: 1 }}
													exit={{ opacity: 0, y: -20, scale: 0.95 }}
													transition={{ duration: 0.25 }}
													style={{ position: "relative", zIndex: 10 - idx }}
												>
													{idx > 0 && (
														<div style={{ position: "absolute", zIndex: 0, width: "100%" }}>
															<ConnectorSVG
																index={idx}
																paddingLeft={paddingLeft}
																rowHeight={rowH}
																theme={theme}
																width={width}
															/>
														</div>
													)}

													<HierarchyInputRow
														index={idx}
														item={item}
														originalValue={savedHierarchyRef.current?.[idx]?.value ?? ""}
														onRemove={removeLevel}
														onChangeText={handleTextChange}
														onAdd={handleAdd}
														paddingLeft={paddingLeft}
														rowHeight={rowH}
														autoFocus={idx === hierarchy.length - 1}
													/>
												</motion.div>
											);
										})}
									</AnimatePresence>

									{canAddMore && (
										<div className="flex lg:hidden mt-1">
											<motion.div
												animate={{ width: lastPaddingLeft }}
												transition={{ type: "spring", stiffness: 500, damping: 35 }}
												style={{ flexShrink: 0 }}
											/>
											<div className="flex-1">
												<TransparentButton
													ref={(el) => (buttonRefs.current[lastIndex] = el)}
													onClick={() => handleAdd(lastIndex)}
													Icon={() => <CirclePlusIcon size={22} color={theme.colors.primary} />}
													title={"Add Hierarchy"}
												/>
											</div>
										</div>
									)}

									{atMax && (
										<div
											className="flex items-center gap-2 text-sm mt-2 mx-auto"
											style={{ color: theme.colors.textSecondary }}
										>
											<InfoIcon color={theme.colors.textSecondary} />
											You've reached the maximum of 4 hierarchy.
										</div>
									)}
								</>
							)}
						</div>
					</div>
					<div className="lg:hidden fixed bottom-0 left-0 w-full flex flex-col gap-3 p-4 md:px-35">
						<Button
							title={isModified ? "Save Changes" : "Continue"}
							disabled={false}
							onClick={() => {
								if (isModified) {
									createHierarchy(hierarchy, () => {
										alert("Hierarchy created successfully!");
										navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
									});
								} else {
									navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
								}
							}}
						/>

						<div className="flex items-center justify-center">
							<LinkButton onClick={() => navigate(ROUTE_PATHS.HOME)}>Skip</LinkButton>
						</div>
					</div>

					<div className="hidden lg:flex fixed bottom-10 left-0 w-full items-center justify-center">
						<LinkButton onClick={() => navigate(ROUTE_PATHS.HOME)}>Skip setup for now</LinkButton>
					</div>
				</main>
			</div>
		</div>
	);
}
