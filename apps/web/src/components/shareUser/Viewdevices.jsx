import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useTheme } from "@innomate/theme";
import SelectedDevicesPanel from "./SelectedDevicesPanel";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { elementProps } from "@packages/shared";

function Viewdevices({
	selectedDevices = [],
	selectedHierarchyCount = 0,
	onRemove = () => {},
	onResetSelection = () => {},
	users = "",
	onUsersChange = () => {},
	selectedRole = "2",
	onRoleChange = () => {},
	permissionOptions = [],
	onShare = () => {},
	onCancel = () => {},
	sharing = false,
	// QR-specific
	showQRCode = false,
	setShowQRCode = () => {},
	onGenerateQR = () => {},
}) {
	const { theme } = useTheme();
	const [isPanelOpen, setIsPanelOpen] = useState(false);
	const [showResetConfirm, setShowResetConfirm] = useState(false);

	const hierarchyCount = useMemo(() => {
		if (selectedHierarchyCount > 0) return selectedHierarchyCount;
		const uniqueHierarchy = new Set(
			selectedDevices
				.map((device) => device?.breadcrumb || device?.parent_id || "")
				.filter(Boolean),
		);
		return uniqueHierarchy.size;
	}, [selectedDevices, selectedHierarchyCount]);

	const selectionLabel = `${selectedDevices.length} Device${selectedDevices.length === 1 ? "" : "s"} Selected`;
	const hierarchyLabel = `Across ${hierarchyCount} Hierarch${hierarchyCount === 1 ? "y" : "ies"}`;

	if (selectedDevices.length === 0 && hierarchyCount === 0) return null;

	return (
		<>
			<div className=" ">
				<div
					style={{ borderRadius: theme.buttons?.borderRadius }}
					className="relative overflow-hidden"
				>
					<div className="w-full absolute inset-y-0 right-0 flex items-center justify-end pr-3 bg-rose-100/80">
						<button
							{...elementProps("Viewdevices_Button_Button")}
							type="button"
							onClick={() => {
								onResetSelection();
								setShowResetConfirm(false);
								setIsPanelOpen(false);
							}}
							className="text-rose-600 text-ri text-sm font-semibold px-3 py-1"
						>
							Remove
						</button>
					</div>

					<motion.div
						animate={{ x: showResetConfirm ? -80 : 0 }}
						transition={{ duration: 0.2, ease: "linear" }}
						style={{ backgroundColor: "#FCF4E4", borderRadius: theme.buttons?.borderRadius }}
						className="relative  px-4 py-2 flex items-center gap-3"
					>
						<div className="min-w-0 flex-1">
							<p className="text-[13px] font-semibold text-stone-700 truncate">{selectionLabel}</p>
							<p className="text-[11px] text-stone-500 truncate">{hierarchyLabel}</p>
						</div>
						<div
							style={{
								backgroundColor: theme?.colors?.primaryBrand || "#C9A35F",
								color: theme?.colors?.textButton || "#ffffff",
							}}
							className=" flex items-center gap-1 justify-center rounded-full px-3 py-1"
						>
							<button
								{...elementProps("Viewdevices_Button_Button")}
								type="button"
								onClick={() => {
									setShowResetConfirm(false);
									setIsPanelOpen(true);
								}}
								className=" text-xs font-semibold"
							>
								Next
							</button>
							{/* <div className="">
								<MdKeyboardDoubleArrowRight className="inline" />
							</div> */}
						</div>

						<button
							{...elementProps("Viewdevices_Button_Button")}
							type="button"
							onClick={() => {
								setShowResetConfirm((prev) => !prev);
							}}
							className="h-8 w-8 rounded-full flex items-center justify-center text-stone-500"
						>
							<X size={15} />
						</button>
					</motion.div>
				</div>
			</div>

			<AnimatePresence>
				{isPanelOpen && (
					<>
						<motion.button
							type="button"
							aria-label="Close selected devices panel"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							onClick={() => setIsPanelOpen(false)}
							className="xl:hidden fixed inset-0 z-40 bg-black/35"
						/>
						<motion.div
							initial={{ y: "100%" }}
							animate={{ y: 0 }}
							exit={{ y: "100%" }}
							transition={{ duration: 0.28, ease: "linear" }}
							className="xl:hidden fixed inset-x-0 bottom-0 z-50 max-h-[80vh] rounded-t-3xl bg-white overflow-hidden"
						>
							<SelectedDevicesPanel
								selectedDevices={selectedDevices}
								onRemove={onRemove}
								users={users}
								onUsersChange={onUsersChange}
								selectedRole={selectedRole}
								onRoleChange={onRoleChange}
								permissionOptions={permissionOptions}
								onShare={onShare}
								sharing={sharing}
								onCancel={() => {
									setIsPanelOpen(false);
									onCancel();
								}}
								isMobileSheet
								showQRCode={showQRCode}
								setShowQRCode={setShowQRCode}
								onGenerateQR={onGenerateQR}
							/>
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</>
	);
}

export default Viewdevices;
