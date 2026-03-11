import { useEffect, useRef } from "react";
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

	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];

	const buttonRefs = useRef([]);

	const MAX_LEVELS = 4;
	const width = useBreakpoint();
	const { theme } = useTheme();

	const navigate = useNavigate();

	const activeCount = hierarchy.length;
	const canAddMore = activeCount < MAX_LEVELS;
	const atMax = hierarchy.length >= MAX_LEVELS;

	useEffect(() => {
		getHierarchyLevels();
	}, []);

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
				<main className="flex-1 overflow-hidden md:p-2 min-h-0">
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
										title="Save Changes"
										onClick={() => {
											createHierarchy(hierarchy, () => {
												alert("Hierarchy created successfully!");
												navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
											});
										}}
									/>
								</div>
							</div>
						}
					/>

					<div className="w-full overflow-hidden">
						<div className="flex mt-10 flex-col mx-auto md:w-[75%] lg:w-[68%] p-2">
							<AnimatePresence mode="popLayout" initial={false}>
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
								<div className="flex md:hidden mt-1">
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
						</div>
					</div>
				</main>
			</div>
		</div>
	);
}
