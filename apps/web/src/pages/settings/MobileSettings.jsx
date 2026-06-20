import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useDispatch } from "react-redux";
import {
	APP_CONFIG,
	clearProfileInfo,
	getUserInfo,
	setProfileInfo,
	storage,
	updateProfile,
	elementProps,
} from "@packages/shared";
import { FONT } from "../../config/fontConfig";
import ActivesessionMobile from "../../components/settingsComponent/MobileSettings/ActivesessionMobile";
import ContactinformationMobile from "../../components/settingsComponent/MobileSettings/ContactinformationMobile";
import ChangePasswordMobile from "../../components/settingsComponent/MobileSettings/ChangePasswordMobile";
import { Lock, Pencil } from "lucide-react";
import { DeleteAcount } from "@repo/auth";
import ConfirmationModal from "../../components/common/ConformationModel";
import HelpSupportMobile from "../../components/settingsComponent/MobileSettings/HelpSupportMobile";

// ── Constants ──────────────────────────────────────────────────────────────────
const GENDER_OPTIONS = [
	{ value: "Male", label: "Male" },
	{ value: "Female", label: "Female" },
	{ value: "Other", label: "Other" },
];

/** Build the absolute image URL from a stored filename */
const buildImageUrl = (filename) =>
	filename ? `${APP_CONFIG.BASEURL}users/download-image?file_name=${filename}` : null;

// ── Utility ────────────────────────────────────────────────────────────────────
const getInitials = (name = "") =>
	name
		.split(" ")
		.map((w) => w[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

// ── Inline SVG Icons ───────────────────────────────────────────────────────────
const CheckIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
	>
		<path d="M5 13l4 4L19 7" />
	</svg>
);
const ChevronDownIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M6 9l6 6 6-6" />
	</svg>
);
const UserIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<circle cx="12" cy="8" r="4" />
		<path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
	</svg>
);
const CalendarIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<rect x="3" y="4" width="18" height="18" rx="2" />
		<path d="M16 2v4M8 2v4M3 10h18" />
	</svg>
);
const GenderIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<circle cx="11" cy="11" r="5" />
		<path d="M16 6l4-4m0 0h-4m4 0v4M11 16v4M9 18h4" />
	</svg>
);
const LockIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<rect x="5" y="11" width="14" height="10" rx="2" />
		<path d="M8 11V7a4 4 0 0 1 8 0v4" />
	</svg>
);
const PhoneIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
	</svg>
);
const MonitorIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<rect x="2" y="3" width="20" height="14" rx="2" />
		<path d="M8 21h8M12 17v4" />
	</svg>
);
const TrashIcon = () => (
	<svg
		className="w-4 h-4"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
	</svg>
);
const ChevronIcon = () => (
	<svg
		className="w-4 h-4 opacity-40"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M9 18l6-6-6-6" />
	</svg>
);
const PencilIcon = () => (
	<svg
		className="w-3.5 h-3.5"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
	>
		<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
		<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
	</svg>
);
const ArrowLeft = () => (
	<svg
		className="w-5 h-5"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M19 12H5M12 5l-7 7 7 7" />
	</svg>
);
const HelpIcon = () => (
	<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor">
		{/* Bubble */}
		<path
			d="M10 2.5a7.5 7.5 0 1 0 4.33 13.6L17.5 17.5l-1.4-3.17A7.5 7.5 0 0 0 10 2.5Z"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinejoin="round"
		/>

		{/* Question mark stem */}
		<path
			d="M8 7.75A2 2 0 0 1 12 8.5c0 1.5-2 1.5-2 3"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>

		{/* Dot */}
		<circle cx="10" cy="13.25" r="0.75" fill="currentColor" />
	</svg>
);

// ── Framer variants ────────────────────────────────────────────────────────────
const pageVariants = {
	hidden: { opacity: 0, y: 24 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
	exit: { opacity: 0, y: -16, transition: { duration: 0.25 } },
};
const cardVariants = {
	hidden: { opacity: 0, y: 20 },
	visible: (i) => ({
		opacity: 1,
		y: 0,
		transition: { delay: 0.15 + i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
	}),
};
const rowVariants = {
	rest: { x: 0 },
	hover: { x: 4, transition: { duration: 0.18 } },
};

// ── GenderDropdown ─────────────────────────────────────────────────────────────
function GenderDropdown({ value, onChange, theme, current }) {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);
	const selected = GENDER_OPTIONS.find((o) => o.value === value);

	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	const dropdownVariants = {
		hidden: { opacity: 0, y: -8, scaleY: 0.92, transformOrigin: "top center" },
		visible: {
			opacity: 1,
			y: 0,
			scaleY: 1,
			transformOrigin: "top center",
			transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
		},
		exit: {
			opacity: 0,
			y: -6,
			scaleY: 0.94,
			transformOrigin: "top center",
			transition: { duration: 0.16 },
		},
	};
	const itemVariants = {
		hidden: { opacity: 0, x: -6 },
		visible: (i) => ({
			opacity: 1,
			x: 0,
			transition: { delay: i * 0.04, duration: 0.2, ease: "easeOut" },
		}),
	};

	return (
		<div ref={ref} className="relative w-full">
			<motion.button
				type="button"
				onClick={() => setOpen((p) => !p)}
				whileTap={{ scale: 0.98 }}
				className="w-full flex items-center gap-3 rounded-xl pr-4 pl-1 py-3 text-sm transition-colors focus:outline-none"
				style={{ backgroundColor: theme.colors.card1, color: theme.colors.textPrimary }}
			>
				<span className="flex-1 text-left">
					{selected ? (
						<span style={{ color: theme.colors.textPrimary }}>{selected.label}</span>
					) : (
						<span style={{ color: theme.colors.textSecondary }}>{value}</span>
					)}
				</span>
				<motion.span
					animate={{ rotate: open ? 180 : 0 }}
					transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
					style={{ color: theme.colors.textSecondary }}
				>
					<ChevronDownIcon />
				</motion.span>
			</motion.button>

			<AnimatePresence>
				{open && (
					<motion.div
						variants={dropdownVariants}
						initial="hidden"
						animate="visible"
						exit="exit"
						className="absolute left-0 right-0 z-50 mt-2 rounded-2xl overflow-hidden shadow-2xl"
						style={{
							backgroundColor: theme.colors.card1,
							border: `1px solid ${theme.colors.divider1 || "rgba(255,255,255,0.08)"}`,
							backdropFilter: "blur(16px)",
						}}
					>
						<div
							className="h-[2px] w-full"
							style={{
								background: `linear-gradient(90deg, ${theme.colors.primaryBrand}88, ${theme.colors.primaryBrand}22)`,
							}}
						/>
						<div className="p-1.5 space-y-0.5">
							{GENDER_OPTIONS.map((option, i) => {
								const isSelected = value === option.value;
								return (
									<motion.button
										key={option.value}
										type="button"
										custom={i}
										variants={itemVariants}
										initial="hidden"
										animate="visible"
										onClick={() => {
											onChange(option.value);
											setOpen(false);
										}}
										whileHover={{ x: 4 }}
										whileTap={{ scale: 0.97 }}
										className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors focus:outline-none group relative"
										style={{
											backgroundColor: isSelected ? `${theme.colors.primaryBrand}22` : "transparent",
										}}
									>
										<div className="flex-1 min-w-0">
											<p
												className="text-sm font-medium leading-tight"
												style={{
													color: isSelected ? theme.colors.primaryBrand : theme.colors.textPrimary,
												}}
											>
												{option.label}
											</p>
										</div>
										<AnimatePresence>
											{isSelected && (
												<motion.span
													initial={{ scale: 0, opacity: 0 }}
													animate={{ scale: 1, opacity: 1 }}
													exit={{ scale: 0, opacity: 0 }}
													transition={{ type: "spring", stiffness: 400, damping: 20 }}
													style={{ color: theme.colors.primaryBrand }}
												>
													<CheckIcon />
												</motion.span>
											)}
										</AnimatePresence>
										<motion.div
											className="absolute inset-y-0 left-0 w-[2px] rounded-full opacity-0 group-hover:opacity-100"
											style={{ backgroundColor: theme.colors.primaryBrand }}
											transition={{ duration: 0.15 }}
										/>
									</motion.button>
								);
							})}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

function Avatar({ info, src, size = 120, onClick, theme, edit = false }) {
	const displayUrl = src || (info?.profile_img ? buildImageUrl(info.profile_img) : null);

	return (
		<motion.button
			onClick={onClick}
			className="relative cursor-pointer rounded-full focus:outline-none group"
			style={{ width: size, height: size }}
			whileHover={{ scale: 1.04 }}
			whileTap={{ scale: 0.97 }}
		>
			{displayUrl ? (
				<img src={displayUrl} alt="avatar" className="w-full h-full rounded-full object-cover" />
			) : (
				<div
					className="w-full h-full rounded-full flex items-center justify-center text-white font-bold select-none"
					style={{
						background: theme.colors.primaryBrand,
						fontSize: size * 0.33,
						letterSpacing: "-0.02em",
						fontFamily: "'DM Serif Display', Georgia, serif",
					}}
				>
					{getInitials(info?.username || "?")}
				</div>
			)}

			{edit && (
				<motion.div
					style={{ backgroundColor: theme.colors.textButton }}
					className="absolute bottom-1 right-0 rounded-full flex items-center justify-center p-1"
				>
					<Pencil />
				</motion.div>
			)}
		</motion.button>
	);
}

// ── InfoRow / NavRow / Card / SectionLabel ─────────────────────────────────────
function InfoRow({ icon, label, value, divider, theme }) {
	return (
		<motion.div
			variants={rowVariants}
			initial="rest"
			whileHover="hover"
			style={{ borderColor: theme.colors.divider1 }}
			className={`flex items-center justify-between py-3.5 ${divider ? "border-b" : ""}`}
		>
			<div className="flex items-center gap-3">
				<span style={{ color: theme.colors.textPrimary }}>{icon}</span>
				<span
					className="text-sm"
					style={{ fontFamily: "'DM Sans', sans-serif", color: theme.colors.textPrimary }}
				>
					{value || "—"}
				</span>
			</div>
		</motion.div>
	);
}

function NavRow({ icon, label, onClick, divider, danger, theme }) {
	return (
		<motion.button
			variants={rowVariants}
			initial="rest"
			whileHover="hover"
			whileTap={{ scale: 0.98 }}
			onClick={onClick}
			style={{ borderColor: theme.colors.divider1, background: danger ? theme.colors.card1 : "" }}
			className={`w-full flex items-center justify-between ${danger ? "" : "py-3.5"} ${divider ? "border-b" : ""} ${
				danger ? "text-rose-400" : "text-slate-300 hover:text-white"
			}`}
		>
			<div className="flex items-center gap-3">
				<span style={{ color: danger ? undefined : theme.colors.textPrimary }}>{icon}</span>
				<span
					className="text-sm font-medium tracking-wide"
					style={{
						fontFamily: "'DM Sans', sans-serif",
						color: danger ? undefined : theme.colors.textPrimary,
					}}
				>
					{label}
				</span>
			</div>
			{!danger && <ChevronIcon />}
		</motion.button>
	);
}

function Card({ children, index, className = "" }) {
	return (
		<motion.div
			custom={index}
			variants={cardVariants}
			initial="hidden"
			animate="visible"
			className={`rounded-2xl  backdrop-blur-sm px-5 ${className}`}
		>
			{children}
		</motion.div>
	);
}

function SectionLabel({ children, theme }) {
	return (
		<p
			className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-2 px-1"
			style={{ color: theme.colors.textSecondary }}
		>
			{children}
		</p>
	);
}

// ── Delete Modal ───────────────────────────────────────────────────────────────
function DeleteModal({ onConfirm, onCancel, theme }) {
	return (
		<motion.div
			className="fixed inset-0 z-50 flex items-center justify-center  backdrop-blur-sm px-6"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			style={{ backgroundColor: theme.colors.textPrimary + "90" }}
		>
			<motion.div
				className="w-full max-w-sm rounded-2xl  p-6 shadow-2xl"
				initial={{ scale: 0.88, y: 24 }}
				animate={{ scale: 1, y: 0, transition: { type: "spring", stiffness: 320, damping: 26 } }}
				exit={{ scale: 0.9, opacity: 0 }}
				style={{ color: theme.colors.textPrimary, backgroundColor: theme.colors.card1 }}
			>
				<div className="flex items-center gap-3 mb-3">
					<span className="p-2 rounded-full bg-rose-500/15 text-rose-400">
						<TrashIcon />
					</span>
					<h3 className="font-bold text-white" style={{ color: theme.colors.textPrimary }}>
						Delete Account
					</h3>
				</div>
				<p
					className="text-slate-400 text-sm leading-relaxed mb-5"
					style={{ color: theme.colors.textSecondary }}
				>
					This action is permanent and cannot be undone. All your data, saved content, and
					preferences will be permanently removed.
				</p>
				<div className="flex gap-3">
					<button
						{...elementProps("MobileSettings_Cancel_Button")}
						onClick={onCancel}
						className="flex-1 py-2.5 rounded-xl   text-sm font-medium hover:bg-white/5 transition-colors"
						style={{
							color: theme.colors.textSecondary,
							borderWidth: 1,
							borderColor: theme.colors.divider1,
						}}
					>
						Cancel
					</button>
					<motion.button
						onClick={onConfirm}
						whileTap={{ scale: 0.95 }}
						className="flex-1 py-2.5 rounded-xl bg-rose-500  text-sm font-semibold transition-colors"
						style={{ color: theme.colors.textButton }}
					>
						Confirm Delete
					</motion.button>
				</div>
			</motion.div>
		</motion.div>
	);
}

// ── EditProfile ────────────────────────────────────────────────────────────────
function EditProfile({ info, onClose, onSave, theme, updateProfileFunc }) {
	const [form, setForm] = useState({
		dob: info?.dob || "",
		gender: info?.gender || "",
		profile_img: info?.profile_img || null,
	});

	const [preview, setPreview] = useState(
		info?.profile_img ? buildImageUrl(info.profile_img) : null,
	);
	const [removingPhoto, setRemovingPhoto] = useState(false);

	const fileInputRef = useRef(null);

	const handleImageChange = (e) => {
		const file = e.target.files[0];
		if (!file) return;
		setRemovingPhoto(false);
		setForm((prev) => ({ ...prev, profile_img: file }));
		const reader = new FileReader();
		reader.onloadend = () => setPreview(reader.result);
		reader.readAsDataURL(file);
	};

	const handleRemovePhoto = () => {
		setRemovingPhoto(true);
		setPreview(null);
		setForm((prev) => ({ ...prev, profile_img: null }));
	};

	const handleRevertPhoto = () => {
		setRemovingPhoto(false);
		setPreview(info?.profile_img ? buildImageUrl(info.profile_img) : null);
		setForm((prev) => ({ ...prev, profile_img: info?.profile_img || null }));
	};

	const handleSave = async () => {
		const originalGender = (info?.gender || "").toLowerCase();
		let newProfileImg = form.profile_img;

		if (form.dob !== (info?.dob || "")) {
			await updateProfileFunc("dob", form.dob);
		}
		if (form.gender !== originalGender) {
			await updateProfileFunc("gender", form.gender);
		}
		if (removingPhoto) {
			await updateProfileFunc("profile_img", null);
			newProfileImg = null;
		} else if (form.profile_img instanceof File) {
			const result = await updateProfileFunc("profile_img", form.profile_img, true);
			newProfileImg = result || null;
		}

		onSave({ ...form, profile_img: newProfileImg });
	};

	return (
		<motion.div
			className="  max-w-xl mx-auto p-2 flex flex-col"
			variants={pageVariants}
			initial="hidden"
			animate="visible"
			exit="exit"
			style={{ backgroundColor: theme.colors.background }}
		>
			{/* Header */}
			<div className="flex items-center justify-between gap-4 px-5 pb-6 ">
				<button
					{...elementProps("MobileSettings_Close_Button")}
					style={{ color: theme.colors.textPrimary }}
					onClick={onClose}
					className=" hover:text-white block transition-colors"
				>
					<ArrowLeft />
				</button>
				<h2
					className="font-bold block"
					style={{
						fontSize: FONT.SCREENTITLE,
						color: theme.colors.textPrimary,
					}}
				>
					Edit Profile
				</h2>
				<div className=""></div>
			</div>

			<div className="flex-1  px-5 space-y-4">
				<div className="flex flex-col items-center justify-center gap-2">
					<Avatar
						info={removingPhoto ? { ...info, profile_img: null } : info}
						src={removingPhoto ? null : preview}
						size={120}
						theme={theme}
						edit
						onClick={() => fileInputRef.current?.click()}
					/>
					<input
						{...elementProps("MobileSettings_File_Input")}
						ref={fileInputRef}
						type="file"
						accept="image/*"
						style={{ display: "none" }}
						onChange={handleImageChange}
					/>
					{(preview || info?.profile_img) && !removingPhoto && (
						<button
							{...elementProps("MobileSettings_RemovePhoto_Button")}
							type="button"
							onClick={handleRemovePhoto}
							className="text-xs text-rose-400 underline underline-offset-2"
						>
							Remove photo
						</button>
					)}
					{removingPhoto && (
						<button
							{...elementProps("MobileSettings_RevertPhoto_Button")}
							type="button"
							onClick={handleRevertPhoto}
							className="text-xs underline underline-offset-2"
							style={{ color: theme.colors.textSecondary }}
						>
							Undo remove
						</button>
					)}
				</div>

				<div
					style={{ backgroundColor: theme.colors.card1 }}
					className="flex items-center rounded-xl px-4 py-2.5 gap-3"
				>
					<span style={{ color: theme.colors.textPrimary }}>
						<CalendarIcon />
					</span>
					<input
						{...elementProps("MobileSettings_Date_Input")}
						type="date"
						value={form.dob}
						onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
						className="mobile-date-input flex-1 bg-transparent border-none outline-none
                             font-mono text-[14px] tracking-[0.06em] text-[#f0ede8]
                             placeholder-[#4a4744] caret-[#c9a84c]"
						style={{ color: theme.colors.textPrimary }}
					/>
				</div>

				<div
					style={{ backgroundColor: theme.colors.card1 }}
					className="flex items-center pl-4 rounded-xl gap-3"
				>
					<span style={{ color: theme.colors.textPrimary }}>
						<GenderIcon />
					</span>
					<GenderDropdown
						value={form.gender}
						onChange={(val) => setForm((p) => ({ ...p, gender: val }))}
						theme={theme}
					/>
				</div>

				<motion.button
					onClick={handleSave}
					whileTap={{ scale: 0.97 }}
					className="w-full mt-4 py-3 rounded-xl text-white text-sm font-semibold transition-colors"
					style={{
						backgroundColor: theme.colors.primaryBrand,
					}}
				>
					Save Changes
				</motion.button>
			</div>
		</motion.div>
	);
}
function ThemeCard({ theme, mode, setMode }) {
	const options = [
		{
			value: "auto",
			label: "Auto",
			Icon: () => (
				<svg
					className="w-5 h-5"
					viewBox="7 7 20 20"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path d="M12.7905 16.4519C12.7905 18.7018 14.6752 20.5256 17.0001 20.5256V12.3782C14.6752 12.3782 12.7905 14.202 12.7905 16.4519Z" />
					<path d="M17 8.30444V9.5579" />
					<path d="M17 23.3459V24.5994" />
					<path d="M25.4193 16.4519H24.124" />
					<path d="M9.87629 16.4519H8.58105" />
					<path d="M22.9582 10.686L22.0386 11.576" />
					<path d="M11.9616 21.3279L11.042 22.2178" />
					<path d="M22.9582 22.2178L22.0386 21.3279" />
					<path d="M11.9616 11.576L11.042 10.686" />
				</svg>
			),
		},
		{
			value: "dark",
			label: "Dark",
			Icon: () => (
				<svg
					className="w-5 h-5"
					viewBox="0 0 17 20"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M15.716 4.12286C12.5146 4.12286 9.91943 6.71807 9.91943 9.91945C9.91943 13.1208 12.5146 15.716 15.716 15.716C16.306 15.716 16.7566 16.4253 16.324 16.8265C14.6434 18.3856 12.3927 19.3389 9.91943 19.3389C4.71721 19.3389 0.5 15.1216 0.5 9.91945C0.5 4.71724 4.71721 0.5 9.91943 0.5C12.3927 0.5 14.6434 1.45323 16.324 3.01236C16.7566 3.41359 16.306 4.12286 15.716 4.12286Z"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			),
		},
		{
			value: "light",
			label: "Light",
			Icon: () => (
				<svg
					className="w-5 h-5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth={1.6}
				>
					<circle cx="12" cy="12" r="4" />
					<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
				</svg>
			),
		},
	];

	return (
		<div
			style={{ backgroundColor: theme.colors.card1 }}
			className="mb-3 rounded-2xl  px-4 pt-4 pb-0"
		>
			<SectionLabel theme={theme}>Theme Setting</SectionLabel>
			<div className="flex justify-around pt-1">
				{options.map(({ value, label, Icon }) => {
					const selected =
						mode === value || (value === "auto" && !["dark", "light"].includes(mode));
					return (
						<button
							key={value}
							type="button"
							onClick={() => setMode(value)}
							className="flex flex-col items-center gap-1.5 pt-1 pb-0"
							style={{ background: "transparent", border: "none", flex: 1 }}
						>
							<motion.div
								animate={{
									borderColor: selected ? theme.colors.primaryBrand : theme.colors.divider1,
									borderWidth: selected ? "2px" : "1.5px",
								}}
								className="w-12 h-12 rounded-full flex items-center justify-center border"
								style={{
									color: selected ? theme.colors.primaryBrand : theme.colors.textSecondary,
								}}
							>
								<Icon />
							</motion.div>
							<span
								className="text-xs font-medium"
								style={{
									color: selected ? theme.colors.primaryBrand : theme.colors.textSecondary,
								}}
							>
								{label}
							</span>
							{selected && (
								<motion.div
									layoutId="mobile-theme-bar"
									className="rounded-full"
									style={{ height: 3, width: 28, backgroundColor: theme.colors.primaryBrand }}
								/>
							)}
						</button>
					);
				})}
			</div>
		</div>
	);
}
export default function ProfileScreen() {
	const [profile, setProfile] = useState({});
	const [view, setView] = useState("main");
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [showPasswordModal, setShowPasswordModal] = useState(false);
	const [showConformation, setConformation] = useState(false);
	const { theme, mode, setMode } = useTheme();
	const dispatch = useDispatch();

	useEffect(() => {
		const fetchProfile = async () => {
			const result = await getUserInfo();
			if (result) setProfile(result);
		};
		fetchProfile();
	}, []);

	const updateProfileFunc = async (field, value, image = false) => {
		let uploadValue = value;
		if (image && value instanceof File) {
			const fd = new FormData();
			fd.append(field, value, value.name);
			uploadValue = fd;
		}
		const Result = await updateProfile(field, uploadValue, image);
		try {
			if (Result?.success) {
				let storeValue = value;
				if (field === "profile_img" && image) {
					storeValue =
						Result?.data?.profile_img ||
						Result?.profile_img ||
						(value instanceof File ? value.name : null) ||
						null;
				}
				dispatch(setProfileInfo({ [field]: storeValue }));
				setProfile((prev) => ({ ...prev, [field]: storeValue }));
				return storeValue;
			}
		} catch (err) {
			console.error("Failed to update profile", err);
		}
		return false;
	};

	const handleSaveProfile = (data) => {
		setProfile((prev) => ({ ...prev, ...data }));
		// setView("main");
	};

	const handleDeleteAccount = async () => {
		const result = await DeleteAcount();
		console.log("Delete account result:", result);
		if (result?.status == "200") {
			storage.removeItem("userToken");
			dispatch(clearProfileInfo());
			window.location.href = "/login"; //
		} else if (result?.status == "210") {
			setConformation(true);
		} else {
			alert("Failed to delete account. Please try again.");
		}
	};
	return (
		<div
			{...elementProps("MobileSettings_Container")}
			// className="relative min-h-screen overflow-hidden"
			style={{ background: theme.colors.background }}
		>
			<ConfirmationModal
				visible={showConformation}
				onClose={() => setConformation(false)}
				theme={theme}
				title="Cannot Delete Account"
				message="Please remove all associated hierarchy before deleting your account."
				button1="OK"
				onConfirm={() => setConformation(false)}
				danger
				icon={<Lock style={{ color: theme.colors.textSecondary }} />}
				className="z-50"
			/>
			{/* Modals */}
			<AnimatePresence>
				{showDeleteModal && (
					<DeleteModal
						onConfirm={() => {
							setShowDeleteModal(false);
							handleDeleteAccount();

							// alert("Account deleted.");
						}}
						onCancel={() => setShowDeleteModal(false)}
						theme={theme}
					/>
				)}
				<ChangePasswordMobile
					isVisible={showPasswordModal}
					onClose={() => setShowPasswordModal(false)}
					submitButtonFunc={() => {}}
					theme={theme}
				/>
			</AnimatePresence>

			{/* Views */}
			<AnimatePresence mode="wait">
				{view === "edit" && (
					<EditProfile
						key="edit"
						info={profile}
						onClose={() => setView("main")}
						onSave={handleSaveProfile}
						theme={theme}
						updateProfileFunc={updateProfileFunc}
					/>
				)}

				{view === "fullImage" && (
					<motion.div
						key="fullImage"
						className="fixed inset-0 z-40 bg-black flex items-center justify-center"
						variants={pageVariants}
						initial="hidden"
						animate="visible"
						exit="exit"
					>
						<button
							{...elementProps("MobileSettings_Button5")}
							onClick={() => setView("main")}
							className="absolute top-10 left-5 text-white/70 hover:text-white transition-colors"
						>
							<ArrowLeft />
						</button>
						<img
							src={buildImageUrl(profile.profile_img)}
							alt="Full"
							className="max-w-[85vw] max-h-[85vh] rounded-2xl object-contain"
						/>
					</motion.div>
				)}

				{view === "activeSessions" && (
					<ActivesessionMobile key="activeSessions" onBack={() => setView("main")} theme={theme} />
				)}

				{view === "contactInfo" && (
					<ContactinformationMobile
						key="contactInfo"
						onBack={() => setView("main")}
						theme={theme}
					/>
				)}
				{view === "help" && (
					<HelpSupportMobile key="help" onBack={() => setView("main")} theme={theme} />
				)}
				{view === "main" && (
					<motion.div
						key="main"
						variants={pageVariants}
						initial="hidden"
						animate="visible"
						exit="exit"
						className="relative z-10 w-full max-w-xl mx-auto pb-3 flex flex-col"
					>
						{/* Title */}
						<div className="flex items-center justify-center p-2">
							<h1
								className="font-bold tracking-tight"
								style={{ color: theme.colors.textPrimary, fontSize: FONT.SCREENTITLE }}
							>
								Profile
							</h1>
						</div>

						{/* Avatar */}
						<motion.div
							className="flex flex-col items-center"
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{
								opacity: 1,
								scale: 1,
								transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
							}}
						>
							<Avatar info={profile} size={110} theme={theme} />
						</motion.div>

						{/* Edit button */}
						<motion.button
							onClick={() => setView("edit")}
							whileHover={{ scale: 1.05 }}
							whileTap={{ scale: 0.95 }}
							className="flex items-center gap-1.5 text-xs font-medium transition-colors justify-end p-2"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1, transition: { delay: 0.18 } }}
							style={{ color: theme.colors.primaryBrand }}
						>
							<PencilIcon /> Edit
						</motion.button>

						{/* Personal Information */}
						<div style={{ backgroundColor: theme.colors.card1 }} className="mb-3 rounded-2xl p-3">
							<SectionLabel theme={theme}>Personal Information</SectionLabel>
							<Card index={0}>
								<InfoRow
									theme={theme}
									icon={<UserIcon />}
									label="Username"
									value={profile.username}
									divider
								/>
								<InfoRow
									theme={theme}
									icon={<CalendarIcon />}
									label="Date of Birth"
									value={profile.dob}
									divider
								/>
								<InfoRow theme={theme} icon={<GenderIcon />} label="Gender" value={profile.gender} />
							</Card>
						</div>

						<ThemeCard theme={theme} mode={mode} setMode={setMode} />

						{/* Security */}
						<div style={{ backgroundColor: theme.colors.card1 }} className="mb-3 rounded-2xl p-3">
							<SectionLabel theme={theme}>Security & Settings</SectionLabel>
							<Card index={1}>
								<NavRow
									theme={theme}
									icon={<MonitorIcon />}
									label="Active Sessions"
									onClick={() => setView("activeSessions")}
									divider
								/>
								<NavRow
									theme={theme}
									icon={<PhoneIcon />}
									label="Contact Information"
									onClick={() => setView("contactInfo")}
									divider
								/>
								<NavRow
									theme={theme}
									icon={<LockIcon />}
									label="Change Password"
									onClick={() => setShowPasswordModal(true)}
								/>
							</Card>
						</div>

						<div style={{ backgroundColor: theme.colors.card1 }} className="mb-3 rounded-2xl p-3">
							<SectionLabel theme={theme}>Support</SectionLabel>
							<Card index={1.5}>
								<NavRow
									theme={theme}
									icon={<HelpIcon />}
									label="Help & Support"
									onClick={() => setView("help")}
								/>
							</Card>
						</div>

						{/* Delete */}
						<div style={{ backgroundColor: theme.colors.card1 }} className="rounded-2xl ">
							<Card index={2} className="py-4">
								<NavRow
									theme={theme}
									icon={<TrashIcon />}
									label="Delete Account"
									onClick={() => setShowDeleteModal(true)}
									danger
								/>
							</Card>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
