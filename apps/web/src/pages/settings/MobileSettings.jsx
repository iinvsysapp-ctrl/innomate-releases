import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, color } from "framer-motion";
import theme, { useTheme } from "@innomate/theme";
import { useSelector, useDispatch } from "react-redux";
import { APP_CONFIG, getUserInfo, setProfileInfo, updateProfile } from "@packages/shared";
import { FONT } from "../../config/fontConfig";
import ActivesessionMobile from "../../components/settingsComponent/MobileSettings/ActivesessionMobile";
import ContactinformationMobile from "../../components/settingsComponent/MobileSettings/ContactinformationMobile";
import ChangePasswordMobile from "../../components/settingsComponent/MobileSettings/ChangePasswordMobile";
import { User } from "lucide-react";

// ── Mock data ──────────────────────────────────────────────────────────────────
const profileInfo2 = {
	username: "Alexandra Chen",
	dob: "1992-04-15",
	gender: "Female",
	profile_img: null, // set to an image URL to test avatar
};
const GENDER_OPTIONS = [
	{
		value: "male",
		label: "Male",
	},
	{
		value: "female",
		label: "Female",
	},
	{
		value: "others",
		label: "Others",
	},
];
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
function GenderDropdown({ value, onChange, theme }) {
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	const selected = GENDER_OPTIONS.find((o) => o.value === value);

	// close on outside click
	useEffect(() => {
		const handler = (e) => {
			if (ref.current && !ref.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	const dropdownVariants = {
		hidden: {
			opacity: 0,
			y: -8,
			scaleY: 0.92,
			transformOrigin: "top center",
		},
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
			{/* Trigger */}
			<motion.button
				type="button"
				onClick={() => setOpen((p) => !p)}
				whileTap={{ scale: 0.98 }}
				className="w-full flex items-center gap-3 rounded-xl pr-4 pl-1 py-3 text-sm transition-colors focus:outline-none"
				style={{
					backgroundColor: theme.colors.card1,
					color: theme.colors.textPrimary,
					// border: open ? `1.5px solid ${theme.colors.primaryBrand}` : `1.5px solid transparent`,
				}}
			>
				{/* Gender icon */}
				{/* <span style={{ color: theme.colors.textSecondary }}>
					<GenderIcon />
				</span> */}

				{/* Selected label or placeholder */}
				<span className="flex-1 text-left">
					{selected ? (
						<span className="flex items-center gap-2">
							<span className="text-base leading-none">{selected.emoji}</span>
							<span style={{ color: theme.colors.textPrimary }}>{selected.label}</span>
						</span>
					) : (
						<span style={{ color: theme.colors.textSecondary }}>Select Gender</span>
					)}
				</span>

				{/* Chevron */}
				<motion.span
					animate={{ rotate: open ? 180 : 0 }}
					transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
					style={{ color: theme.colors.textSecondary }}
				>
					<ChevronDownIcon />
				</motion.span>
			</motion.button>

			{/* Dropdown panel */}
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
						{/* Subtle gradient top accent */}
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
										{/* Emoji badge */}
										{/* <span
											className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
											style={{
												backgroundColor: isSelected
													? `${theme.colors.primaryBrand}33`
													: "rgba(255,255,255,0.05)",
												fontSize: "1rem",
											}}
										>
											{option.emoji}
										</span> */}

										{/* Text block */}
										<div className="flex-1 min-w-0">
											<p
												className="text-sm font-medium leading-tight"
												style={{
													color: isSelected ? theme.colors.primaryBrand : theme.colors.textPrimary,
												}}
											>
												{option.label}
											</p>
											{/* <p className="text-[11px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
												{option.description}
											</p> */}
										</div>

										{/* Check mark */}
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

										{/* Hover shimmer line */}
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

// ── Tiny icon components (inline SVG) ─────────────────────────────────────────
const UserIcon = ({}) => (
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
const XIcon = () => (
	<svg
		className="w-5 h-5"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
	>
		<path d="M18 6 6 18M6 6l12 12" />
	</svg>
);

// ── Utility ────────────────────────────────────────────────────────────────────
const getInitials = (name = "") =>
	name
		.split(" ")
		.map((w) => w[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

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

// ── Sub-components ─────────────────────────────────────────────────────────────

function Avatar({ info, size = 120, onClick, theme }) {
	const hasImg = info?.profile_img
		? APP_CONFIG.BASEURL + `users/download-image?file_name=` + info?.profile_img
		: false;

	return (
		<motion.button
			onClick={onClick}
			className="relative cursor-pointer rounded-full focus:outline-none group"
			style={{ width: size, height: size }}
			whileHover={{ scale: 1.04 }}
			whileTap={{ scale: 0.97 }}
		>
			{hasImg ? (
				<img src={hasImg} alt="avatar" className="w-full h-full rounded-full object-cover" />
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
					{getInitials(info?.username || "User Name")}
				</div>
			)}
			{/* overlay */}
			<motion.div
				style={{ backgroundColor: theme.colors.card1 }}
				className="absolute bottom-2 right-2  rounded-full  flex items-center justify-center "
			>
				<PencilIcon />
			</motion.div>
			<div className="absolute  rounded-full bg-black/20"></div>
		</motion.button>
	);
}

function InfoRow({ icon, label, value, divider, theme }) {
	return (
		<motion.div
			variants={rowVariants}
			initial="rest"
			whileHover="hover"
			style={{ borderColor: theme.colors.divider1 }}
			className={`flex items-center justify-between py-3.5  ${divider ? "border-b " : ""}`}
		>
			<div className="flex items-center gap-3 text-slate-300">
				<span style={{ color: theme.colors.textPrimary }}>{icon}</span>

				<span
					className="text-sm 0"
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
			className={`w-full flex items-center justify-between  ${danger ? "" : "py-3.5"}  ${divider ? "border-b " : ""} ${
				danger ? "text-rose-400" : "text-slate-300 hover:text-white"
			}`}
		>
			<div className="flex items-center gap-3">
				<span style={{ color: danger ? "text-rose-400" : theme.colors.textPrimary }}>{icon}</span>
				<span
					className="text-sm font-medium tracking-wide"
					style={{
						fontFamily: "'DM Sans', sans-serif",
						color: danger ? "text-rose-400" : theme.colors.textPrimary,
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
			className={`rounded-2xl bg-white/[0.04] border border-white/[0.07] backdrop-blur-sm px-5 py-4 ${className}`}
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

// ── Delete Confirm Modal ───────────────────────────────────────────────────────
function DeleteModal({ onConfirm, onCancel }) {
	return (
		<motion.div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
		>
			<motion.div
				className="w-full max-w-sm rounded-2xl bg-[#14121f] border border-white/10 p-6 shadow-2xl"
				initial={{ scale: 0.88, y: 24 }}
				animate={{ scale: 1, y: 0, transition: { type: "spring", stiffness: 320, damping: 26 } }}
				exit={{ scale: 0.9, opacity: 0 }}
			>
				<div className="flex items-center gap-3 mb-3">
					<span className="p-2 rounded-full bg-rose-500/15 text-rose-400">
						<TrashIcon />
					</span>
					<h3 className="font-bold text-white" style={{ fontFamily: "'DM Serif Display', serif" }}>
						Delete Account
					</h3>
				</div>
				<p
					className="text-slate-400 text-sm leading-relaxed mb-5"
					style={{ fontFamily: "'DM Sans', sans-serif" }}
				>
					This action is permanent and cannot be undone. All your data, saved content, and
					preferences will be permanently removed.
				</p>
				<div className="flex gap-3">
					<button
						onClick={onCancel}
						className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-colors"
						style={{ fontFamily: "'DM Sans', sans-serif" }}
					>
						Cancel
					</button>
					<motion.button
						onClick={onConfirm}
						whileTap={{ scale: 0.95 }}
						className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition-colors"
						style={{ fontFamily: "'DM Sans', sans-serif" }}
					>
						Confirm Delete
					</motion.button>
				</div>
			</motion.div>
		</motion.div>
	);
}

function EditProfile({ info, onClose, onSave, theme, updateProfileFunc }) {
	const [form, setForm] = useState({
		dob: info?.dob || "",
		gender: info?.gender || "",
		profile_img: info?.profile_img || null,
	});
	const [preview, setPreview] = useState(info?.profile_img || null);
	const fileInputRef = useRef(null);

	const handleImageChange = (e) => {
		const file = e.target.files[0];
		if (file) {
			setForm((prev) => ({ ...prev, profile_img: file }));
			const reader = new FileReader();
			reader.onloadend = () => {
				setPreview(reader.result);
			};
			reader.readAsDataURL(file);
		}
	};

	const handleSave = async () => {
		// Only send changed fields
		if (form.dob !== info.dob) {
			await updateProfileFunc("dob", form.dob);
		}
		if (form.gender !== info.gender) {
			await updateProfileFunc("gender", form.gender);
		}
		if (form.profile_img && form.profile_img !== info.profile_img) {
			await updateProfileFunc("profile_img", form.profile_img, true);
		}
		onSave(form);
	};

	return (
		<motion.div
			className="absolute inset-0 z-30 flex flex-col"
			variants={pageVariants}
			initial="hidden"
			animate="visible"
			exit="exit"
			style={{ backgroundColor: theme.colors.background }}
		>
			<div className="flex items-center gap-4 px-5 pb-6">
				<button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
					<ArrowLeft />
				</button>
				<h2
					className="font-bold"
					style={{
						fontSize: FONT.SCREENTITLE,
						color: theme.colors.textPrimary,
						fontFamily: "'DM Serif Display', serif",
					}}
				>
					Edit Profile
				</h2>
			</div>
			<div className="flex-1 j overflow-y-auto px-5 space-y-4">
				{/* Avatar with upload */}
				<div className="flex flex-col items-center justify-center gap-2">
					<motion.button
						onClick={() => fileInputRef.current && fileInputRef.current.click()}
						className="relative cursor-pointer rounded-full focus:outline-none group"
						style={{ width: 120, height: 120 }}
						whileHover={{ scale: 1.04 }}
						whileTap={{ scale: 0.97 }}
					>
						{preview ? (
							<img
								src={typeof preview === "string" ? preview : undefined}
								alt="avatar"
								className="w-full h-full rounded-full object-cover"
							/>
						) : (
							<div
								className="w-full h-full rounded-full flex items-center justify-center text-white font-bold select-none"
								style={{
									background: theme.colors.primaryBrand,
									fontSize: 120 * 0.33,
									letterSpacing: "-0.02em",
									fontFamily: "'DM Serif Display', Georgia, serif",
								}}
							>
								{getInitials(info?.username || "User Name")}
							</div>
						)}
						{/* overlay */}
						<motion.div
							style={{ backgroundColor: theme.colors.card1 }}
							className="absolute bottom-2 right-2  rounded-full  flex items-center justify-center "
						>
							<PencilIcon />
						</motion.div>
						<div className="absolute  rounded-full bg-black/20"></div>
					</motion.button>
					<input
						id="profile-img-upload"
						ref={fileInputRef}
						type="file"
						accept="image/*"
						style={{ display: "none" }}
						onChange={handleImageChange}
					/>
				</div>
				{/* Fields */}
				<div
					style={{ backgroundColor: theme.colors.card1 }}
					className="flex items-center rounded-xl px-4 py-2.5"
				>
					<div className="flex items-center">
						<User style={{ color: theme.colors.textPrimary, height: 15 }} />
					</div>
					<input
						type="date"
						value={form.dob}
						onChange={(e) => setForm({ ...form, dob: e.target.value })}
						className="w-full pl-2 text-sm focus:outline-none  transition-colors"
						style={{ color: theme.colors.textPrimary }}
					/>
				</div>
				<div>
					<div
						style={{ backgroundColor: theme.colors.card1 }}
						className="flex items-center pl-5   rounded-xl"
					>
						<GenderIcon style={{ color: theme.colors.textPrimary, height: 15 }} />
						<GenderDropdown
							value={form.gender}
							onChange={(val) => setForm((p) => ({ ...p, gender: val }))}
							theme={theme}
						/>
					</div>
				</div>
				<motion.button
					onClick={handleSave}
					whileTap={{ scale: 0.97 }}
					className="w-full  mt-4 py-3 rounded-xl  text-white text-sm font-semibold transition-colors"
					style={{
						fontFamily: "'DM Sans', sans-serif",
						backgroundColor: theme.colors.primaryBrand,
					}}
				>
					Save Changes
				</motion.button>
			</div>
		</motion.div>
	);
}

// ── Main Profile Screen ────────────────────────────────────────────────────────
export default function ProfileScreen() {
	const [profile, setProfile] = useState({});
	const [view, setView] = useState("main");
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [showPasswordModal, setShowPasswordModal] = useState(false);
	const { theme } = useTheme();
	const dispatch = useDispatch();

	useEffect(() => {
		const fetchProfile = async () => {
			const result = await getUserInfo();
			setProfile(result);
		};
		fetchProfile();
	}, []);

	// Handles API and Redux update for each field
	const updateProfileFunc = async (field, value, image = false) => {
		console.log("Updating profile field:", field, "with value:", value);
		const Result = await updateProfile(field, value, image);
		try {
			if (Result?.success) {
				dispatch(setProfileInfo({ [field]: value }));
				setProfile((prev) => ({ ...prev, [field]: value }));
				return true;
			}
		} catch (err) {
			console.error("Failed to update profile", err);
		}
		return false;
	};

	const handleSaveProfile = (data) => {
		setProfile((prev) => ({ ...prev, ...data }));
		setView("main");
	};

	return (
		<>
			<div
				className="relative min-h-screen overflow-hidden"
				style={{ background: theme.colors.background, fontFamily: "'DM Sans', sans-serif" }}
			>
				{/* ── Modals ── */}
				<AnimatePresence>
					{showDeleteModal && (
						<DeleteModal
							onConfirm={() => {
								setShowDeleteModal(false);
								alert("Account deleted.");
							}}
							onCancel={() => setShowDeleteModal(false)}
						/>
					)}

					<ChangePasswordMobile
						isVisible={showPasswordModal}
						onClose={() => setShowPasswordModal(false)}
						submitButtonFunc={() => {}}
					/>
				</AnimatePresence>

				{/* ── Views ── */}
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
								onClick={() => setView("main")}
								className="absolute top-10 left-5 text-white/70 hover:text-white transition-colors"
							>
								<ArrowLeft />
							</button>
							<img
								src={profile.profile_img}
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

					{view === "main" && (
						<motion.div
							key="main"
							variants={pageVariants}
							initial="hidden"
							animate="visible"
							exit="exit"
							className="relative z-10 w-full max-w-md mx-auto px-5 0 pb-16 min-h-screen flex flex-col"
						>
							<div className="flex items-center justify-center mb-8">
								<h1
									className=" font-bold  tracking-tight"
									style={{ color: theme.colors.textPrimary, fontSize: FONT.SCREENTITLE }}
								>
									Profile
								</h1>
								<div className="w-5" />
							</div>

							<motion.div
								className="flex flex-col items-center "
								initial={{ opacity: 0, scale: 0.9 }}
								animate={{
									opacity: 1,
									scale: 1,
									transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
								}}
							>
								<Avatar info={profile} size={110} theme={theme} />
							</motion.div>

							<motion.button
								onClick={() => setView("edit")}
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
								className=" flex items-center gap-1.5  text-xs font-medium transition-colors justify-end p-2"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1, transition: { delay: 0.18 } }}
								style={{ color: theme.colors.primaryBrand }}
							>
								<PencilIcon />
								Edit
							</motion.button>
							<div style={{ backgroundColor: theme.colors.card1 }} className="mb-3 rounded-2xl p-3 ">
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

							{/* Security */}
							<div style={{ backgroundColor: theme.colors.card1 }} className="mb-3 rounded-2xl p-3 ">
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

							{/* Delete */}
							<div style={{ backgroundColor: theme.colors.card1 }} className=" rounded-2xl  ">
								<Card index={2}>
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
		</>
	);
}
