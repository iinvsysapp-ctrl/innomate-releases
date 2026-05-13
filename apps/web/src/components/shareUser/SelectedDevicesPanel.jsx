import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge, ExternalLink, Plus, Search, X } from "lucide-react";
import { getCountLabel, storage, toBadge, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import QRCodeModal from "@packages/ui/QRCodeModal";
import { useSelector } from "react-redux";

/* ── component ───────────────────────────────────────────── */
export default function SelectedDevicesPanel({
	selectedDevices,
	onRemove,
	users,
	onUsersChange,
	selectedRole,
	onRoleChange,
	permissionOptions,
	onShare,
	onCancel,
	sharing,
	username,
	showQRCode = false,
	setShowQRCode = () => {},
	onGenerateQR = () => {},
}) {
	const [searchText, setSearchText] = useState("");
	const [showAllDevices, setShowAllDevices] = useState(false);
	const [isMobileView, setIsMobileView] = useState(() =>
		typeof window !== "undefined" ? window.innerWidth < 1280 : false,
	);
	const { profileInfo, user_id } = useSelector((state) => state.user_state);
	const { theme } = useTheme();

	useEffect(() => {
		if (typeof window === "undefined") return undefined;
		const mediaQuery = window.matchMedia("(max-width: 1279px)");
		const handleChange = (event) => setIsMobileView(event.matches);

		setIsMobileView(mediaQuery.matches);
		mediaQuery.addEventListener("change", handleChange);
		return () => mediaQuery.removeEventListener("change", handleChange);
	}, []);

	const filteredAll = useMemo(() => {
		const q = searchText.toLowerCase();
		if (!q) return selectedDevices;
		return selectedDevices.filter(
			(d) =>
				`${d?.name || ""}`.toLowerCase().includes(q) ||
				`${d?.type || ""}`.toLowerCase().includes(q),
		);
	}, [searchText, selectedDevices]);

	return (
		<div
          {...elementProps("SelectedDevicesPanel_Container")}
			style={{
				borderWidth: 1,
				borderColor: theme.colors.divider1,
				backgroundColor: theme.colors.card1,
			}}
			className={`  share-user-focus-reset flex flex-col rounded-t-2xl border `}
		>
			{/* ── Header ─────────────────────────────────────────────── */}
			<div className="px-5 pt-5 pb-4 shrink-0">
				<div className=" flex items-center justify-between gap-3">
					<h3
						style={{ color: theme.colors.textPrimary }}
						className="text-[22px] font-bold  leading-tight"
					>
						Share Device Access
					</h3>
					<button {...elementProps("SelectedDevicesPanel_Button1")} className="md:hidden">
						<X size={15} onClick={onCancel} />
					</button>
				</div>
				<div className="mt-2">
					<span
						style={{ color: theme.colors.primaryBrand, backgroundColor: "#FFF5E3" }}
						className="inline-block px-3 py-1 rounded-full  text-xs font-semibold"
					>
						{selectedDevices.length} Devices Selected
					</span>
				</div>
			</div>
			<div
				style={{ backgroundColor: theme.colors.divider1 }}
				className="h-px bg-stone-200 mx-5 shrink-0"
			/>

			{/* ── Scrollable body ─────────────────────────────────────── */}
			<div className="flex-1 overflow-y-auto px-5 pt-3 space-y-5 min-h-0">
				{/* SELECTED DEVICES */}
				<section>
					<div className="flex items-center justify-between mb-2">
						<span
							style={{ color: theme.colors.textPrimary }}
							className="text-[11px] font-semibold uppercase font-family-['Open_Sans'] "
						>
							Selected Devices ({selectedDevices.length})
						</span>
						{selectedDevices.length > 0 && (
							<button
								{...elementProps("SelectedDevicesPanel_Button_Button")}
								type="button"
								onClick={() => setShowAllDevices(true)}
								style={{ color: theme.colors.primaryBrand }}
								className="flex items-center gap-1 text-xs font-semibold  transition-colors"
							>
								View All <ExternalLink color={theme.colors.primaryBrand} size={11} />
							</button>
						)}
					</div>
					<div
						className={`rounded-2xl shadow-md  shadow-${
							theme.colors.textSecondary
						} max-h-44 overflow-y-auto`}
					>
						{selectedDevices.length === 0 ? (
							<p className="text-xs text-stone-400 text-center py-5">No devices selected yet.</p>
						) : (
							selectedDevices.map((device, i) => (
								<motion.div
									layout
									key={device._id}
									initial={{ opacity: 0, y: 6 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -6 }}
									transition={{ duration: 0.18 }}
									className="flex items-center justify-between px-3 p-1    "
								>
									<div
										style={{ backgroundColor: theme.colors.primaryBrand + "10" }}
										className=" w-full flex items-center justify-between gap-3  p-2 rounded-full "
									>
										<div className="flex items-center gap-3 min-w-0 ">
											<div
												style={{
													backgroundColor: theme.colors.primaryBrand,
													color: theme.colors.textButton,
												}}
												className="w-9 h-9 rounded-full  text-[11px] font-bold flex items-center justify-center shrink-0"
											>
												{toBadge(device)}
											</div>
											<div className="min-w-0">
												<p
													style={{ color: theme.colors.textPrimary }}
													className="text-sm font-semibold  truncate leading-snug"
												>
													{device.name}
												</p>
												<p
													style={{ color: theme.colors.textSecondary }}
													className="text-xs  truncate"
													title={device.breadcrumb || device.type}
												>
													{device.breadcrumb || device.type}
												</p>
											</div>
										</div>
										<button
											{...elementProps("SelectedDevicesPanel_Button_Button")}
											type="button"
											onClick={() => onRemove(device)}
											style={{ color: theme.colors.textSecondary }}
											className=" hover:text-stone-700 p-1 transition-colors shrink-0"
										>
											<X size={14} />
										</button>
									</div>
								</motion.div>
							))
						)}
					</div>
				</section>

				{/* SHARE WITH USER */}
				<section>
					<span
						style={{ color: theme.colors.textPrimary }}
						className="text-[11px] font-semibold uppercase  font-family-['Open_Sans']  "
					>
						Share with User
					</span>
					<div
						style={{ backgroundColor: theme.colors.card2, color: theme.colors.textPrimary }}
						className="flex items-center gap-2 rounded-2xl  mt-2  px-3 py-2.5"
					>
						<Search size={13} className="text-stone-400 shrink-0" />
						<input
							{...elementProps("SelectedDevicesPanel_EnterUserName_Input")}
							type="text"
							value={users}
							onChange={(e) => onUsersChange(e.target.value)}
							placeholder="Enter user name"
							style={{ color: theme.colors.textPrimary }}
							className="flex-1 bg-transparent border-none outline-none ring-0 focus:border-none focus:outline-none font-semibold focus:ring-0 text-sm text-stone-700 placeholder:text-stone-400"
						/>
					</div>
				</section>

				{/* PERMISSION LEVEL */}
				<section>
					<span
						style={{ color: theme.colors.textPrimary }}
						className="text-[11px] font-semibold uppercase  block mb-2"
					>
						Permission Level
					</span>
					<div className="space-y-2 py-2 max-h-44 overflow-y-scroll">
						{permissionOptions.map((role) => {
							const active = selectedRole === role.role_id;
							return (
								<motion.button
									whileTap={{ scale: 1 }}
									key={role.role_id}
									type="button"
									onClick={() => onRoleChange(role.role_id)}
									animate={{
										backgroundColor: active ? theme.colors.primaryBrand + "30" : theme.colors.card2,
										// borderColor: active ? "#d97706" : "#e7e5e4",
									}}
									transition={{ duration: 0.18 }}
									className="w-full flex items-center justify-between px-4 py-3  text-left"
									style={{
										borderWidth: 1,
										borderColor: theme.colors.card2,
										borderRadius: theme.buttons.inputsField.radius,
									}}
								>
									<div>
										<p
											style={{ color: active ? theme.colors.primaryBrand : theme.colors.textPrimary }}
											className={`text-sm font-semibold leading-snug `}
										>
											{role.role_name}
										</p>
										{role.descrp ? (
											<p
												style={{ color: theme.colors.textSecondary }}
												className="text-xs  mt-0.5 leading-snug"
											>
												{role.descrp}
											</p>
										) : null}
									</div>
									<div
										style={{ color: active ? theme.colors.primaryBrand : theme.colors.textSecondary }}
										className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors 
											
										`}
									>
										<AnimatePresence>
											{active && (
												<motion.div
													initial={{ scale: 0 }}
													animate={{ scale: 1 }}
													exit={{ scale: 0 }}
													className="w-2.5 h-2.5 rounded-full "
													style={{ backgroundColor: theme.colors.primaryBrand }}
												/>
											)}
										</AnimatePresence>
									</div>
								</motion.button>
							);
						})}
					</div>
				</section>
			</div>

			{/* ── Footer ──────────────────────────────────────────────── */}

			<div
				style={{ borderTopWidth: 1, borderColor: theme.colors.divider1 }}
				className={`px-5 py-4 flex gap-3 shrink-0  `}
			>
				<motion.button
					type="button"
					onClick={onGenerateQR}
					whileTap={{ scale: 0.97 }}
					style={{
						borderColor: theme.colors.primaryBrand,
						color: theme.colors.primaryBrand,
						borderRadius: theme.buttons.borderRadius,
					}}
					className="flex-1 px-5 py-2.5 text-sm font-semibold border transition-all hover:bg-stone-50"
				>
					Generate QR
				</motion.button>

				<motion.button
					type="button"
					onClick={onShare}
					disabled={sharing}
					whileTap={{ scale: 0.97 }}
					style={{
						backgroundColor: theme.colors.primaryBrand,
						color: theme.colors.textButton,
						borderRadius: theme.buttons.borderRadius,
					}}
					className="flex-1 text-white px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
				>
					{sharing ? "Sharing..." : "Share Access"}
				</motion.button>
			</div>

			{/* ── QR Code Modal ───────────────────────────────────────── */}
			<QRCodeModal
				visible={showQRCode}
				onCancel={() => setShowQRCode(false)}
				userId={user_id || ""}
				userName={profileInfo?.username || "User"}
				theme={theme}
			/>

			{/* ── View All Modal ───────────────────────────────────────── */}
			<AnimatePresence>
				{showAllDevices && (
					<>
						<motion.button
							type="button"
							aria-label="Close selected devices panel"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							onClick={() => {
								setShowAllDevices(false);
								setSearchText("");
							}}
							className="fixed inset-0 z-80 bg-black/40"
						/>
						<motion.div
							initial={isMobileView ? { y: "100%" } : { x: "100%" }}
							animate={isMobileView ? { y: 0 } : { x: 0 }}
							exit={isMobileView ? { y: "100%" } : { x: "100%" }}
							transition={{ duration: 0.28, ease: "easeOut" }}
							style={{ backgroundColor: theme.colors.card1 }}
							className={`fixed z-90  flex flex-col overflow-hidden shadow-2xl ${
								isMobileView
									? "inset-x-0 bottom-0 min-h-[80vh] rounded-t-3xl"
									: "right-0 top-0 h-screen w-full max-w-lg"
							}`}
						>
							<div className="px-5 py-4  flex items-center justify-between shrink-0">
								<div>
									<h4
										style={{ color: theme.colors.textPrimary }}
										className="text-xl font-bold text-stone-900"
									>
										Selected Devices ({selectedDevices.length})
									</h4>
									<p
										style={{ color: theme.colors.textSecondary }}
										className="text-md text-stone-500 mt-0.5"
									>
										Device Management
									</p>
								</div>
								<button
									{...elementProps("SelectedDevicesPanel_Button_Button")}
									type="button"
									onClick={() => {
										setShowAllDevices(false);
										setSearchText("");
									}}
									className="p-1.5 rounded-full hover:bg-stone-100 transition-colors"
								>
									<X size={15} className="text-stone-500" />
								</button>
							</div>
							<div className="h-px bg-stone-200 mx-5 shrink-0" />
							<div className="px-4 py-4 shrink-0">
								<div
									style={{ backgroundColor: theme.colors.card2 }}
									className="flex items-center gap-2 rounded-full  p-4   "
								>
									<Search size={20} className="text-stone-400" />
									<input
										{...elementProps("SelectedDevicesPanel_SearchDevices_Input")}
										style={{ color: theme.colors.textPrimary }}
										type="text"
										value={searchText}
										onChange={(e) => setSearchText(e.target.value)}
										placeholder="Search Devices"
										className="flex-1 bg-transparent border-none outline-none ring-0 focus:border-none focus:outline-none focus:ring-0 text-md placeholder:text-stone-400"
									/>
								</div>
							</div>
							<div className="overflow-y-auto  px-4  flex-1">
								{filteredAll.map((device, i) => (
									<div
										style={{ backgroundColor: theme.colors.primaryBrand + "20" }}
										key={`all-${device._id}`}
										className="flex items-center justify-between px-5 py-3 mt-1 rounded-full"
									>
										<div className="flex items-center gap-3 min-w-0">
											<div
												style={{ backgroundColor: theme.colors.primaryBrand }}
												className="w-9 h-9 rounded-full  text-white text-[11px] font-bold flex items-center justify-center shrink-0"
											>
												{toBadge(device)}
											</div>
											<div className="min-w-0">
												<p
													style={{ color: theme.colors.primaryBrand }}
													className="text-sm font-semibold  truncate"
												>
													{device.name}
												</p>
												<p
													style={{ color: theme.colors.textSecondary }}
													className="text-xs truncate"
													title={device.breadcrumb || device.type}
												>
													{device.breadcrumb || device.type}
												</p>
											</div>
										</div>
										<button
											{...elementProps("SelectedDevicesPanel_Button_Button")}
											type="button"
											onClick={() => onRemove(device)}
											className="text-stone-400 hover:text-stone-700 p-1"
										>
											<X size={14} />
										</button>
									</div>
								))}
								{filteredAll.length === 0 && (
									<p className="text-sm text-stone-500 text-center py-8">No matching devices.</p>
								)}
							</div>
							{/* <div className="h-px bg-stone-200 mx-5 shrink-0" />
							<div className="px-4 py-3  shrink-0 grid grid-cols-2 gap-3">
								<button
									{...elementProps("SelectedDevicesPanel_Button_Button")}
									type="button"
									onClick={() => {
										setShowAllDevices(false);
										setSearchText("");
									}}
									style={{ borderRadius: theme.buttons.borderRadius }}
									className="border-2 border-stone-300 text-stone-700 py-4 text-md	 font-semibold hover:bg-stone-50 transition-colors"
								>
									Back
								</button>
								<button
									{...elementProps("SelectedDevicesPanel_Button_Button")}
									type="button"
									onClick={() => {
										setShowAllDevices(false);
										setSearchText("");
									}}
									style={{
										backgroundColor: theme.colors.primaryBrand,
										color: theme.colors.textButton,
										borderRadius: theme.buttons.borderRadius,
									}}
									className="rounded-2xl py-4 text-md font-semibold"
								>
									Confirm Selection
								</button>
							</div> */}
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</div>
	);
}
