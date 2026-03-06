import { useRef } from "react";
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

// ── Main Component ─────────────────────────────────────────────────────────────
export default function HierarchySetup() {
	const {
		createNode,
		editNode,
		hierarchy: rawHierarchy,
		removeNode,
		setHierarchy,
		createHierarchy,
	} = useHierarchy();

	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];
	const buttonRefs = useRef([]);
	const MAX_LEVELS = 4;
	const width = useBreakpoint();
	const activeCount = hierarchy.length;
	const canAddMore = activeCount < MAX_LEVELS;
	const { theme } = useTheme();
	const navigate = useNavigate();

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
		const updatedInputs = [...hierarchy];
		updatedInputs.splice(index + 1, 0, newRow);
		setHierarchy(updatedInputs);
	};

	const toPascalCase = (text) => text.replace(/[^a-zA-Z0-9 ]/g, "");

	const handleTextChange = (value, index) => {
		const updatedInputs = [...hierarchy];
		updatedInputs[index].value = toPascalCase(value);
		setHierarchy(updatedInputs);
	};

	const removeLevel = (id) => {
		setHierarchy((prev) => {
			const index = prev.findIndex((item) => item.id === id);
			if (index === -1) return prev;
			return prev.slice(0, index);
		});
	};

	const atMax = hierarchy.length >= MAX_LEVELS;

	// Compute last row's paddingLeft so the Add button aligns with it
	const lastIndex = hierarchy.length - 1;
	const rowHeight = getRowHeight(width);
	const lastPaddingLeft = getPaddingLeft(lastIndex, rowHeight, width);

	return (
		<div
			className="flex w-full h-full overflow-hidden"
			style={{ background: theme.colors.background }}
		>
			<div className="flex-1 flex flex-col h-full overflow-hidden min-h-0">
				<main className="flex-1  overflow-hidden md:p-2 min-h-0">
					{/* Page header */}
					<ScreenHeader
						title={"Hierarchy Setup"}
						subtitle={
							"Organize your home by creating spaces like Apartment, Floor, Home or Room. You can add between 1 and 4 hierarchy and change them anytime."
						}
						children={
							<div className="hidden lg:flex h-full items-center gap-3">
								<TransparentButton
									onClick={addLevel}
									disabled={atMax}
									Icon={() => <CirclePlusIcon size={22} color={theme.colors.primary} />}
									title={"Add Hierarchy"}
								/>
								<Button
									text="Save Changes"
									onClick={() => {
										createHierarchy(hierarchy, () => {
											alert("Hierarchy created successfully!");
											navigate(ROUTE_PATHS.MANAGE_HIERARCHY);
										});
									}}
								/>
							</div>
						}
					/>

					{/* Hierarchy tree */}
					<div className="w-full overflow-hidden">
						<div className="flex mt-10 flex-col mx-auto md:w-[75%] lg:w-[68%] p-2">
							<AnimatePresence>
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
										>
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

							{/* Mobile Add button — aligned to last card's paddingLeft */}
							{canAddMore && (
								<div className="flex md:hidden mt-1">
									<motion.div
										animate={{ width: lastPaddingLeft }}
										transition={{ type: "spring", stiffness: 500, damping: 35 }}
										style={{ flexShrink: 0, overflow: "hidden" }}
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
									<InfoIcon color={theme.colors.textSecondary} /> You've reached the maximum of 4
									hierarchy.
								</div>
							)}
						</div>
					</div>
				</main>

				{/* Mobile bottom bar */}
				<div className="lg:hidden fixed bottom-0 left-0 w-full p-4 flex flex-col gap-3">
					<button
						className="px-5 py-3 rounded-[36px] text-sm font-semibold text-white transition-opacity"
						style={{ background: "#c9a84c" }}
					>
						Create Hierarchy
					</button>
				</div>
			</div>
		</div>
	);
}
