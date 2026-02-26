import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FONT } from "../../config/fontConfig";
import HierarchyInputRow from "../../components/hierarchy/HierarchyInputRow";
import TransparentButton from "../../utils/TransparentButton";
import useBreakpoint from "../../hooks/useBreakpoint";
import { getPaddingLeft, getRowHeight } from "../../utils/layoutUtils";
import { InfoIcon } from "@packages/shared/common";

// ── Icons ──────────────────────────────────────────────────────────────────────
const GridIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		className="w-5 h-5"
	>
		<rect x="3" y="3" width="7" height="7" rx="1" />
		<rect x="14" y="3" width="7" height="7" rx="1" />
		<rect x="3" y="14" width="7" height="7" rx="1" />
		<rect x="14" y="14" width="7" height="7" rx="1" />
	</svg>
);
const PlusIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
		className="w-4 h-4"
	>
		<line x1="12" y1="5" x2="12" y2="19" />
		<line x1="5" y1="12" x2="19" y2="12" />
	</svg>
);
const ArrowLeftIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		className="w-5 h-5"
	>
		<line x1="19" y1="12" x2="5" y2="12" />
		<polyline points="12 19 5 12 12 5" />
	</svg>
);

// ── Main Component ─────────────────────────────────────────────────────────────
export default function HierarchySetup() {
	const [inputs, setInputs] = useState([{ id: Date.now().toString(), value: "" }]);
	const buttonRefs = useRef([]);
	const MAX_LEVELS = 4;
	const width = useBreakpoint();
	const activeCount = inputs.length;
	const canAddMore = activeCount < MAX_LEVELS;

	const addLevel = () => {
		if (inputs.length < MAX_LEVELS) {
			const newRow = {
				id: `${Date.now()}-${Math.random()}`,
				value: "",
			};
			setInputs([...inputs, newRow]);
		}
	};

	const handleAdd = (index) => {
		const isLast = index === inputs.length - 1;
		const isMaxReached = index + 1 >= MAX_LEVELS;

		if (isMaxReached || !isLast) return;

		const hasEmpty = inputs.slice(0, index + 1).some((item) => !item?.value.trim());
		if (hasEmpty) {
			buttonRefs.current[index]?.shake();
			return;
		}

		const newRow = { id: `${Date.now()}-${Math.random()}`, value: "" };
		const updatedInputs = [...inputs];
		updatedInputs.splice(index + 1, 0, newRow);
		setInputs(updatedInputs);
	};

	const toPascalCase = (text) => text.replace(/[^a-zA-Z0-9 ]/g, "");

	const handleTextChange = (value, index) => {
		const updatedInputs = [...inputs];
		updatedInputs[index].value = toPascalCase(value);
		setInputs(updatedInputs);
	};

	const removeLevel = (id) => {
		setInputs((prev) => {
			const index = prev.findIndex((item) => item.id === id);
			if (index === -1) return prev;
			return prev.slice(0, index);
		});
	};

	const atMax = inputs.length >= MAX_LEVELS;

	// Compute last row's paddingLeft so the Add button aligns with it
	const lastIndex = inputs.length - 1;
	const rowHeight = getRowHeight(width);
	const lastPaddingLeft = getPaddingLeft(lastIndex, rowHeight, width);

	return (
		<div className="flex w-full h-full overflow-hidden" style={{ background: "#f0ebe0" }}>
			<style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

			<div className="flex-1 flex flex-col h-full overflow-hidden min-h-0">
				<main className="flex-1  overflow-hidden md:p-2 min-h-0">
					{/* Page header */}

					<div className="flex items-center justify-between mb-8">
						{/* Arrow + Title */}
						<div className="flex items-start gap-4">
							{/* Back Arrow */}
							<button className="p-2 rounded-lg transition-colors " style={{ color: "#6b5e43" }}>
								<ArrowLeftIcon />
							</button>

							{/* Title & Description */}
							<div className="flex flex-col lg:flex-row lg:items-center lg:gap-4">
								<div className="flex flex-col">
									<h1
										className="text-2xl font-bold"
										style={{
											color: "#2a2318",
											fontFamily: "'Georgia', serif",
											fontSize: FONT.SCREENTITLE,
										}}
									>
										Hierarchy Setup
									</h1>
									<p className="mt-1 text-sm" style={{ color: "#9e8f6e", fontSize: FONT.BASE }}>
										Organize your home by creating spaces like Apartment, Floor, Home or Room.
										<br />
										You can add between 1 and 4 inputs and change them anytime.
									</p>
								</div>
							</div>
						</div>

						{/* Desktop Buttons */}
						<div className="hidden lg:flex items-center gap-3">
							<button
								onClick={addLevel}
								disabled={atMax}
								className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold transition-opacity"
								style={{
									border: "1.5px solid #c9a84c",
									color: "#c9a84c",
									background: "transparent",
									opacity: atMax ? 0.45 : 1,
									cursor: atMax ? "not-allowed" : "pointer",
								}}
							>
								<PlusIcon /> Add Hierarchy
							</button>
							<button
								className="px-5 py-2.5 rounded-2xl text-sm font-semibold text-white transition-opacity"
								style={{ background: "#c9a84c" }}
							>
								Save Changes
							</button>
						</div>
					</div>

					{/* Hierarchy tree */}
					<div className="w-full overflow-hidden">
						<div className="flex flex-col mx-auto md:w-[75%] lg:w-[68%] p-2">
							<AnimatePresence>
								{inputs.map((item, idx) => {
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
											/>
										</motion.div>
									);
								})}
							</AnimatePresence>

							{/* Mobile Add button — aligned to last card's paddingLeft */}
							{canAddMore && (
								<div className="flex md:hidden mt-1">
									{/* Animated spacer — springs to match last card's indent */}
									<motion.div
										animate={{ width: lastPaddingLeft }}
										transition={{ type: "spring", stiffness: 500, damping: 35 }}
										style={{ flexShrink: 0, overflow: "hidden" }}
									/>
									<div className="flex-1">
										<TransparentButton
											ref={(el) => (buttonRefs.current[lastIndex] = el)}
											onClick={() => handleAdd(lastIndex)}
											Icon={PlusIcon}
											title={"Add Hierarchy"}
										/>
									</div>
								</div>
							)}

							{/* Max notice */}
							{atMax && (
								<div
									className="flex items-center gap-2 text-sm mt-2 mx-auto"
									style={{ color: "#9e8f6e" }}
								>
									<InfoIcon /> You've reached the maximum of 4 inputs.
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
