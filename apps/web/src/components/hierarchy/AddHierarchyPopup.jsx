import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TransparentButton from "../../utils/TransparentButton";
import Button from "../../utils/Button";
import { useTheme } from "@innomate/theme";
import { HIERARCHY_NAME_MAX_LENGTH, elementProps } from "@packages/shared";
import CancelIcon from "@packages/shared/src/commonAssets/icons/CancelIcon";
import { FONT } from "../../config/fontConfig";

const AddHierarchyPopup = ({ onClose, onAdd, LevelName = "Apartment" }) => {
	//console.error("LevelName", LevelName);
	const [name, setName] = useState("");
	const { theme } = useTheme();

	const initials = name
		.trim()
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0].toUpperCase())
		.join("");

	const handleAdd = () => {
		if (name.trim()) {
			onAdd?.({ name: name.trim(), label: initials || name.trim().slice(0, 2).toUpperCase() });
		}
	};

	return (
		// ── Full-screen fixed overlay ──
		<div
			className="fixed inset-0 z-50 flex items-center justify-center"
			style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(4px)" }}
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose?.();
			}}
		>
			{/* Modal card */}
			<motion.div
				initial={{ opacity: 0, scale: 0.95, y: 10 }}
				animate={{ opacity: 1, scale: 1, y: 0 }}
				exit={{ opacity: 0, scale: 0.95, y: 10 }}
				transition={{ duration: 0.22, ease: "easeOut" }}
				className="rounded-[56px] overflow-hidden"
				style={{
					background: theme.colors.card1,
					width: 460,
					maxWidth: "calc(100vw - 32px)",
					boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
				}}
			>
				{/* Header */}
				<div className="pt-7 pb-5">
					<div className="flex items-start justify-between px-10">
						<div>
							<p
								className="font-semibold tracking-widest mb-1"
								style={{
									color: theme.colors.primaryBrand,
									fontSize: FONT.SECONDARY,
									letterSpacing: "0.12em",
								}}
							>
								NEW
							</p>
							<h2
								className="font-bold mb-1"
								style={{
									letterSpacing: "-0.02em",
									color: theme.colors.text,
									fontSize: FONT.SUBTITLE,
								}}
							>
								Add {LevelName}
							</h2>
							<p style={{ color: theme.colors.textSecondary, fontSize: FONT.BASE }}>
								Create a new {LevelName.toLowerCase()} in the hierarchy
							</p>
						</div>
						{/* Close button */}
						<button
							onClick={onClose}
							className="mt-1 flex items-center justify-center rounded-full transition-colors cursor-pointer"
							style={{ width: 28, height: 28, color: theme.colors.textSecondary }}
						>
							<CancelIcon color={theme.colors.textSecondary} />
						</button>
					</div>

					{/* Divider */}
					<div className="mt-5 h-px px-10" style={{ background: theme.colors.divider1 }} />
				</div>

				{/* Body */}
				<div className="pb-2 px-10">
					{/* Label */}
					<label
						className="block font-semibold mb-2"
						style={{ color: theme.colors.textSecondary, fontSize: FONT.BASE }}
					>
						{LevelName} Name
					</label>

					{/* Input */}
					<input
						type="text"
						value={name}
						onChange={(e) => setName(e.target.value)}
						onKeyDown={(e) => e.key === "Enter" && handleAdd()}
						placeholder="e.g. Penthouse A"
						autoFocus
						maxLength={HIERARCHY_NAME_MAX_LENGTH}
						className="w-full rounded-[20px] px-4 py-3 outline-none transition-all"
						style={{
							background: theme.colors.card2,
							border: "1.5px solid transparent",
							color: theme.colors.text,
							caretColor: theme.colors.text,
							fontSize: FONT.BASE,
						}}
						onFocus={(e) => (e.target.style.border = `1.5px solid ${theme.colors.primaryBrand}`)}
						onBlur={(e) => (e.target.style.border = "1.5px solid transparent")}
					/>

					{/* Preview pill */}
					<AnimatePresence>
						{name.trim() && (
							<motion.div
								initial={{ opacity: 0, y: -6, height: 0 }}
								animate={{ opacity: 1, y: 0, height: "auto" }}
								exit={{ opacity: 0, y: -4, height: 0 }}
								transition={{ duration: 0.2 }}
								className="overflow-hidden"
							>
								<div
									className="flex items-center gap-3 mt-3 px-4 py-3 rounded-[36px]"
									style={{ background: "#faf7f2" }}
								>
									{/* Avatar */}
									<div
										className="flex items-center justify-center rounded-full shrink-0"
										style={{
											width: 38,
											height: 38,
											background: theme.colors.primaryBrand,
										}}
									>
										<span
											className="text-white font-bold"
											style={{ letterSpacing: "0.02em", fontSize: FONT.BASE }}
										>
											{initials || "?"}
										</span>
									</div>
									{/* Name + type */}
									<div>
										<p
											className="font-semibold"
											style={{ color: theme.colors.primaryBrand, fontSize: FONT.BASE }}
										>
											{name.trim()}
										</p>
										<p style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}>
											{LevelName}
										</p>
									</div>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>

				{/* Footer */}
				<div className="flex gap-3 px-10 py-7">
					<div className="flex-1">
						<TransparentButton
							title="Cancel"
							onClick={onClose}
							className="w-full"
							color={theme.colors.textSecondary}
						/>
					</div>

					<div className="flex-1">
						<Button title="Add" onClick={handleAdd} className="w-full" />
					</div>
				</div>
			</motion.div>
		</div>
	);
};

export default AddHierarchyPopup;
