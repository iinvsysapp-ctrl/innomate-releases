import theme, { useTheme } from "@innomate/theme";
import {
	API_CONFIG,
	apiService,
	APP_CONFIG,
	capitalizeFirstLetter,
	clearProfileInfo,
	getUserInfo,
	setProfileInfo,
	store,
	updateProfile,
	elementProps,
	WarningIcon,
	DialogService,
} from "@packages/shared";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	FaCalendarAlt,
	FaCamera,
	FaCheck,
	FaMars,
	FaMoon,
	FaSun,
	FaTimes,
	FaTransgenderAlt,
	FaTrash,
	FaUpload,
	FaUser,
	FaVenus,
	FaVenusMars,
} from "react-icons/fa";
import { FiCamera, FiCheck, FiTrash, FiUser } from "react-icons/fi";
import { LuCalendarDays } from "react-icons/lu";
import { PiGenderIntersex } from "react-icons/pi";
import { useDispatch } from "react-redux";
import ConfirmationModal from "../common/ConformationModel";
import DatePicker from "../common/DatePicker";
import ContactInformation from "./ContactInformation";
import { FONT } from "../../config/fontConfig";
import { DeleteIcon } from "lucide-react";

/* ─── Constants ──────────────────────────────────────────── */
const ACCEPTED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ACCEPTED_EXTS = ".jpg,.jpeg,.png,.webp,.gif";
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/* ─── Helpers ────────────────────────────────────────────── */
const formatDobDisplay = (value) => {
	if (!value) return "Add date";
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) return value;
	return new Intl.DateTimeFormat("en-US", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	}).format(parsed);
};

const normalizeDobValue = (value) => {
	if (!value) return "";
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) return "";
	return parsed.toISOString().split("T")[0];
};

const SelectionModal = ({
	title,
	children,
	onClose,
	onConfirm,
	confirmDisabled,
	isSaving,
	cardBg,
	theme,
}) => (
	<motion.div
		initial={{ opacity: 0 }}
		animate={{ opacity: 1 }}
		exit={{ opacity: 0 }}
		className="fixed inset-0 z-50 flex items-center justify-center"
	>
		<div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

		<motion.div
			initial={{ scale: 0.95, y: 20 }}
			animate={{ scale: 1, y: 0 }}
			exit={{ scale: 0.95, y: 20 }}
			transition={{ type: "spring", damping: 26, stiffness: 300 }}
			style={{ backgroundColor: cardBg }}
			className="relative z-10 w-[min(420px,90vw)] rounded-3xl p-6 shadow-xl"
		>
			<div className="flex items-center justify-between mb-6">
				<h4 style={{ color: theme.colors.textPrimary }} className="text-lg font-semibold">
					{title}
				</h4>
				<div className="flex items-center gap-3">
					<button
						{...elementProps("Profile_Close_Button")}
						type="button"
						style={{ color: theme.colors.textPrimary }}
						className="p-2 rounded-full transition cursor-pointer"
						onClick={onClose}
						disabled={isSaving}
						aria-label="Close"
					>
						<FaTimes />
					</button>
					{/* <button
						{...elementProps("Profile_Confirm_Button")}
						type="button"
						className={`p-2 rounded-full text-sm transition ${
							confirmDisabled || isSaving
								? "bg-gray-300 cursor-not-allowed text-gray-500"
								: "bg-green-500 text-white hover:bg-green-600"
						}`}
						onClick={onConfirm}
						disabled={confirmDisabled || isSaving}
						aria-label="Confirm"
					>
						{isSaving ? <span className="px-1 text-xs">Saving…</span> : <FaCheck />}
					</button> */}
				</div>
			</div>
			<div>{children}</div>
		</motion.div>
	</motion.div>
);

const AvatarUploadModal = ({
	currentImgUrl,
	initials,
	brandColor,
	cardBg,
	card2Bg,
	textColor,
	theme,
	secondaryColor,
	onClose,
	onSaved,
}) => {
	const fileRef = useRef(null);
	const [dragging, setDragging] = useState(false);
	const [preview, setPreview] = useState(currentImgUrl ?? null);
	const [file, setFile] = useState(null);
	const [removing, setRemoving] = useState(false);
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);

	/* Validate and stage a File object */
	const stageFile = useCallback((f) => {
		setError("");
		if (!ACCEPTED_MIME.includes(f.type)) {
			setError("Only JPG, PNG, WebP, or GIF files are supported.");
			return;
		}
		if (f.size > MAX_BYTES) {
			setError("Image must be under 5 MB.");
			return;
		}
		setFile(f);
		setRemoving(false);
		setPreview(URL.createObjectURL(f));
	}, []);

	const handleFileInput = (e) => {
		const f = e.target.files?.[0];
		if (f) stageFile(f);
		e.target.value = ""; // allow re-selecting same file
	};

	/* Drag-and-drop handlers */
	const onDragOver = (e) => {
		e.preventDefault();
		setDragging(true);
	};
	const onDragLeave = () => setDragging(false);
	const onDrop = (e) => {
		e.preventDefault();
		setDragging(false);
		const f = e.dataTransfer.files?.[0];
		if (f) stageFile(f);
	};

	const handleRemove = () => {
		setFile(null);
		setPreview(null);
		setRemoving(true);
		setError("");
	};

	const handleRevert = () => {
		setFile(null);
		setPreview(currentImgUrl ?? null);
		setRemoving(false);
		setError("");
	};

	const handleSave = async () => {
		if (!file && !removing) {
			onClose();
			return;
		}
		setSaving(true);

		try {
			const fd = new FormData();

			if (removing) {
				fd.append("is_remove", true);
			} else {
				fd.append("profile_img", file, file.name);
			}
			for (let [key, value] of fd.entries()) {
				console.log("KEY:", key);
				console.log("VALUE:", value);
			}

			let result;
			if (removing) {
				result = await updateProfile("profile_img", null);
			} else {
				const fd = new FormData();
				fd.append("profile_img", file, file.name);
				result = await updateProfile("profile_img", fd, true);
			}
			const nextProfileImg = removing
				? null
				: result?.data?.profile_img || result?.profile_img || file?.name || null;

			onSaved(nextProfileImg);
			onClose();
		} catch (err) {
			console.error("Avatar upload error", err);
			setError("Something went wrong. Please try again.");
		} finally {
			setSaving(false);
		}
	};

	const hasChange = !!(file || removing);

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="fixed inset-0 z-50 flex items-center justify-center"
		>
			<div
				{...elementProps("Profile_Container")}
				className="absolute inset-0 bg-black/50 backdrop-blur-sm"
			/>

			<motion.div
				initial={{ scale: 0.93, y: 28 }}
				animate={{ scale: 1, y: 0 }}
				exit={{ scale: 0.93, y: 28 }}
				transition={{ type: "spring", damping: 26, stiffness: 300 }}
				style={{ backgroundColor: cardBg }}
				className="relative z-10 w-[min(480px,94vw)] rounded-3xl p-6 shadow-2xl"
			>
				{/* Header */}
				<div className="flex items-center justify-between mb-5">
					<h4 style={{ color: textColor }} className="text-lg font-semibold">
						Profile Photo
					</h4>
					<button
						{...elementProps("Profile_Close_Button")}
						type="button"
						className="p-2 rounded-full  transition cursor-pointer"
						style={{
							color: theme.colors.textPrimary,
						}}
						onClick={onClose}
						disabled={saving}
						aria-label="Close"
					>
						<FaTimes />
					</button>
				</div>

				{/* Circular preview */}
				<div className="flex justify-center mb-5">
					<div className="relative">
						<div
							className="w-28 h-28 rounded-full overflow-hidden flex items-center justify-center text-white text-3xl font-bold shadow-lg ring-4"
							style={{
								backgroundColor: brandColor,
								ringColor: brandColor + "40",
							}}
						>
							{preview && !removing ? (
								<img src={preview} alt="Avatar preview" className="w-full h-full object-cover" />
							) : (
								<span>{initials}</span>
							)}
						</div>

						{/* Camera badge */}
						<motion.button
							whileTap={{ scale: 0.86 }}
							type="button"
							onClick={() => fileRef.current?.click()}
							disabled={saving}
							className="absolute bottom-1 right-1 w-9 h-9 rounded-full flex items-center justify-center shadow-md cursor-pointer"
							style={{
								backgroundColor: theme.colors.card1,
								color: theme.colors.textSecondary,
							}}
							aria-label="Pick photo"
						>
							<FiCamera size={13} />
						</motion.button>
					</div>
				</div>

				{/* Drag-and-drop zone */}
				<motion.div
					onDragOver={onDragOver}
					onDragLeave={onDragLeave}
					onDrop={onDrop}
					animate={{
						scale: dragging ? 1.02 : 1,
						backgroundColor: dragging ? brandColor + "12" : card2Bg,
					}}
					transition={{ duration: 0.15 }}
					className="rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer select-none mb-4 transition-colors"
					style={{
						borderColor: dragging ? brandColor : theme.colors.divider1,
					}}
					onClick={() => fileRef.current?.click()}
					role="button"
					tabIndex={0}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") fileRef.current?.click();
					}}
					aria-label="Drag and drop or click to upload"
				>
					<motion.div animate={{ y: dragging ? -3 : 0 }} transition={{ duration: 0.15 }}>
						<FaUpload
							className="mx-auto mb-2"
							size={22}
							style={{ color: dragging ? brandColor : secondaryColor, opacity: 0.7 }}
						/>
					</motion.div>
					<p className="text-sm font-medium" style={{ color: dragging ? brandColor : textColor }}>
						{dragging ? "Drop it here!" : "Drag & drop or click to browse"}
					</p>
					<p className="text-xs mt-1 opacity-60" style={{ color: secondaryColor }}>
						JPG, PNG, WebP, GIF · max 5 MB
					</p>
				</motion.div>

				{/* Validation error */}
				<AnimatePresence>
					{error && (
						<motion.p
							initial={{ opacity: 0, y: -6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0 }}
							className="text-xs text-red-500 mb-3 text-center -mt-1"
						>
							{error}
						</motion.p>
					)}
				</AnimatePresence>

				{/* Staged-change banner */}
				<AnimatePresence>
					{hasChange && (
						<motion.div
							initial={{ opacity: 0, height: 0 }}
							animate={{ opacity: 1, height: "auto" }}
							exit={{ opacity: 0, height: 0 }}
							className="overflow-hidden mb-4"
						>
							<div
								className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm"
								style={{
									backgroundColor: removing ? theme.colors.redSubtleBg : theme.colors.greenLight,

									color: removing ? theme.colors.red : theme.colors.green,
								}}
							>
								<span className="truncate mr-2">
									{removing ? "Photo will be removed on save" : `Staged: ${file?.name}`}
								</span>
								<button
									{...elementProps("Profile_Revert_Button")}
									type="button"
									className="shrink-0 underline text-xs opacity-80 hover:opacity-100"
									onClick={handleRevert}
								>
									Revert
								</button>
							</div>
						</motion.div>
					)}
				</AnimatePresence>

				{/* Action row */}
				<div className="flex gap-3">
					{/* Remove button — only if there's a current or previewed photo */}
					{(currentImgUrl || (preview && !removing)) && !removing && (
						<motion.button
							whileTap={{ scale: 0.95 }}
							type="button"
							onClick={handleRemove}
							disabled={saving}
							className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium border transition"
							style={{
								borderColor: theme.colors.red,
								color: theme.colors.red,
								backgroundColor: "transparent",
							}}
						>
							<FaTrash size={11} />
							Remove
						</motion.button>
					)}

					{/* Save button */}
					<motion.button
						whileTap={{ scale: 0.96 }}
						type="button"
						onClick={handleSave}
						disabled={!hasChange || saving}
						className="flex-1 flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white transition"
						style={{
							backgroundColor: !hasChange || saving ? theme.colors.cardPassive : brandColor,
							color: !hasChange || saving ? theme.colors.textSecondary : theme.colors.textButton,
							cursor: !hasChange || saving ? "not-allowed" : "pointer",
						}}
					>
						{saving ? (
							<>
								<svg width={14} height={14} viewBox="0 0 24 24" fill="none">
									<circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2.5" opacity={0.3} />
									<path
										d="M12 2a10 10 0 0 1 10 10"
										stroke="white"
										strokeWidth="2.5"
										strokeLinecap="round"
									>
										<animateTransform
											attributeName="transform"
											type="rotate"
											from="0 12 12"
											to="360 12 12"
											dur=".65s"
											repeatCount="indefinite"
										/>
									</path>
								</svg>
								Saving…
							</>
						) : (
							<>Save Photo</>
						)}
					</motion.button>
				</div>

				{/* Hidden file input */}
				<input
					{...elementProps("Profile_File_Input")}
					ref={fileRef}
					type="file"
					accept={ACCEPTED_EXTS}
					className="hidden"
					onChange={handleFileInput}
				/>
			</motion.div>
		</motion.div>
	);
};

/* ─── Profile ────────────────────────────────────────────── */
const Profile = () => {
	const { theme, mode, setMode } = useTheme();
	const dispatch = useDispatch();

	const [UserInfo, setUserInfo] = useState({});
	const [avatarModalOpen, setAvatarModalOpen] = useState(false);
	const [genderModalOpen, setGenderModalOpen] = useState(false);
	const [dobModalOpen, setDobModalOpen] = useState(false);
	const [pendingGender, setPendingGender] = useState("");
	const [pendingDob, setPendingDob] = useState("");
	const [savingField, setSavingField] = useState(null);
	const [conformationOpen, setConfirmationOpen] = useState(false);
	const [date, setDate] = useState(new Date());
	const dobInputRef = useRef(null);
	const [hierarchyRemovalMessage, setHierarchyRemovalMessage] = useState("");
	const genderOptions = [
		{ value: "Male", label: "Male", Icon: FaMars },
		{ value: "Female", label: "Female", Icon: FaVenus },
		{ value: "Other", label: "Other", Icon: FaTransgenderAlt },
	];

	useEffect(() => {
		(async () => {
			const result = await getUserInfo();
			setUserInfo(result);
		})();
	}, []);

	const updateProfileFunc = async (field, value, image = false) => {
		const Result = await updateProfile(field, value, image);
		try {
			if (Result?.success) {
				dispatch(setProfileInfo({ [field]: value }));
				setUserInfo((prev) => ({ ...prev, [field]: value }));
				return true;
			}
		} catch (err) {
			console.error("Failed to update profile", err);
		}
		return false;
	};

	/* Avatar saved */
	const handleAvatarSaved = async (newImgUrl) => {
		dispatch(setProfileInfo({ profile_img: newImgUrl }));
		setUserInfo((prev) => ({ ...prev, profile_img: newImgUrl }));

		setAvatarModalOpen(false);
	};

	/* Gender */
	const handleGenderOpen = () => {
		setPendingGender(UserInfo.gender || "Male");
		setGenderModalOpen(true);
	};
	const handleGenderConfirm = async () => {
		if (!pendingGender) return;
		if (pendingGender !== (UserInfo.gender || "")) {
			setSavingField("gender");
			await updateProfileFunc("gender", pendingGender);
			setSavingField(null);
		}
		setGenderModalOpen(false);
	};

	/* DOB */
	const handleDobOpen = () => {
		setPendingDob(normalizeDobValue(UserInfo.dob));
		setDobModalOpen(true);
	};
	const handleDobConfirm = async () => {
		if (!pendingDob) return;
		if (pendingDob !== normalizeDobValue(UserInfo.dob)) {
			setSavingField("dob");
			await updateProfileFunc("dob", pendingDob);
			setSavingField(null);
		}
		setDobModalOpen(false);
	};
	const openDobPicker = () => {
		const input = dobInputRef.current;
		if (!input) return;
		if (typeof input.showPicker === "function") {
			input.showPicker();
		} else {
			input.focus();
			input.click();
		}
	};
	const deleteAccount = async () => {
		try {
			const payload = {
				url: AUTH_SUB_URL.ACCOUNT_DELETE,
				method: "delete",
			};
			const response = await apiService(payload);
			console.log("Account deletion response:", response);
			if (response?.status >= 200 && response?.status <= 299) {
				if (response?.data?.message == "Please remove hierarchy along with devices") {
					setHierarchyRemovalMessage(true);
					return;
				}
				// Assuming logout is handled by clearing tokens and redirecting
				storage.removeItem("userToken");
				dispatch(clearProfileInfo());
				window.location.href = "/login"; // Redirect to login or landing page
			} else {
				alert("Failed to delete account. Please try again.");
			}
		} catch (err) {
			console.error("Account deletion error", err);
			alert("An error occurred while deleting your account. Please try again.");
		}
	};

	const initials = UserInfo.username?.trim()[0]?.toUpperCase() ?? "U";
	const ImageUrl = UserInfo.profile_img
		? APP_CONFIG.BASEURL + `users/download-image?file_name=` + UserInfo?.profile_img
		: null;
	const isDarkMode = mode === "dark";

	const handleThemeToggle = () => {
		setMode(isDarkMode ? "light" : "dark");
	};
	const themeOptions = [
		{
			value: "auto",
			label: "Auto",
			Icon: () => (
				<svg
					width="22"
					height="22"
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
					width="17"
					height="20"
					viewBox="0 0 17 20"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M15.716 4.12286C12.5146 4.12286 9.91943 6.71807 9.91943 9.91945C9.91943 13.1208 12.5146 15.716 15.716 15.716C16.306 15.716 16.7566 16.4253 16.324 16.8265C14.6434 18.3856 12.3927 19.3389 9.91943 19.3389C4.71721 19.3389 0.5 15.1216 0.5 9.91945C0.5 4.71724 4.71721 0.5 9.91943 0.5C12.3927 0.5 14.6434 1.45323 16.324 3.01236C16.7566 3.41359 16.306 4.12286 15.716 4.12286Z"
						stroke="currentColor"
						strokeWidth="1.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			),
		},
		{
			value: "light",
			label: "Light",
			Icon: () => (
				<svg
					width="22"
					height="22"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
				>
					<circle cx="12" cy="12" r="4" />
					<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
				</svg>
			),
		},
	];
	return (
		<div className="space-y-6 w-full py-4">
			{/* ── Profile Header ──────────────────────────────── */}
			<div className="flex items-center justify-between gap-5">
				{/* Clickable avatar */}
				<div className="flex items-center gap-5">
					<div className="relative">
						<motion.button
							whileTap={{ scale: 0.95 }}
							type="button"
							onClick={() => setAvatarModalOpen(true)}
							className="relative w-20 h-20 rounded-full overflow-hidden flex items-center justify-center text-white text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-offset-2"
							style={{
								backgroundColor: theme.colors.primaryBrand,
								focusRingColor: theme.colors.primaryBrand,
							}}
							aria-label="Change profile photo"
						>
							{ImageUrl ? (
								<img src={ImageUrl} alt="Profile" className="w-full h-full object-cover" />
							) : (
								<span>{initials}</span>
							)}

							{/* Hover overlay */}
							<motion.div
								initial={{ opacity: 0 }}
								whileHover={{ opacity: 1 }}
								transition={{ duration: 0.18 }}
								className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
								style={{ background: "rgba(0,0,0,0.48)" }}
							>
								<FiCamera size={13} className="text-white" />
								<span className="text-white text-[9px] font-bold tracking-widest">EDIT</span>
							</motion.div>
						</motion.button>

						{/* Small camera badge */}
						<motion.button
							whileTap={{ scale: 0.84 }}
							type="button"
							onClick={() => setAvatarModalOpen(true)}
							className="absolute bottom-0.5 right-0.5 w-6 h-6 rounded-full flex items-center justify-center shadow-md cursor-pointer"
							style={{ backgroundColor: theme.colors.card1, color: theme.colors.textSecondary }}
							aria-label="Change photo"
						>
							<FiCamera size={13} />
						</motion.button>
					</div>

					<div>
						<h2 style={{ color: theme.colors.textPrimary }} className="text-xl font-semibold">
							{UserInfo?.username ? capitalizeFirstLetter(UserInfo.username) : "User"}
						</h2>
						{UserInfo.email && (
							<p className="text-sm" style={{ color: theme.colors.textSecondary }}>
								{UserInfo.email}
							</p>
						)}
						{/* Inline "Change photo" link */}
						<button
							{...elementProps("Profile_Button_Button")}
							type="button"
							onClick={() => setAvatarModalOpen(true)}
							className="mt-1 text-xs font-medium underline underline-offset-2 opacity-70 hover:opacity-100 transition cursor-pointer"
							style={{ color: theme.colors.primaryBrand }}
						>
							Change photo
						</button>
					</div>
				</div>
				{/* <motion.button
					type="button"
					onClick={handleThemeToggle}
					whileTap={{ scale: 0.96 }}
					className="relative w-[76px] h-10 rounded-full p-1 flex items-center cursor-pointer"
					style={{
						backgroundColor: isDarkMode ? "#1f2937" : theme.colors.primaryBrand,
						boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
					}}
					aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
					title={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
				>
					<motion.div
						animate={{ x: isDarkMode ? 36 : 0 }}
						transition={{ type: "spring", stiffness: 520, damping: 32 }}
						className="w-8 h-8 rounded-full flex items-center justify-center shadow-md"
						style={{ backgroundColor: "#fff" }}
					>
						<motion.div
							key={isDarkMode ? "moon" : "sun"}
							initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
							animate={{ opacity: 1, rotate: 0, scale: 1 }}
							exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
							transition={{ duration: 0.22 }}
						>
							{isDarkMode ? (
								<FaMoon size={15} color="#111827" />
							) : (
								<FaSun size={15} color={theme.colors.primaryBrand} />
							)}
						</motion.div>
					</motion.div>
				</motion.button> */}
			</div>

			{/* ── Theme Setting Card ──────────────────────────────── */}
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				className="rounded-[36px] px-6 pt-6 pb-0 shadow-sm"
				style={{ backgroundColor: theme.colors.card1 }}
			>
				<h3 style={{ color: theme.colors.textPrimary }} className="font-semibold mb-5">
					Theme Setting
				</h3>

				<div className="grid grid-cols-3 gap-4">
					{themeOptions.map(({ value, label, Icon }) => {
						const selected =
							mode === value || (value === "auto" && !["dark", "light"].includes(mode));
						return (
							<button
								key={value}
								type="button"
								onClick={() => setMode(value)}
								className="flex flex-col items-center gap-2 py-3 relative cursor-pointer"
								style={{ background: "transparent", border: "none" }}
								aria-pressed={selected}
							>
								{/* Circle with icon */}
								<motion.div
									animate={{
										borderColor: selected
											? theme.colors.primaryBrand
											: theme.colors.textSecondary + "40",
										borderWidth: selected ? "2px" : "1.5px",
									}}
									transition={{ duration: 0.2 }}
									className="w-14 h-14 rounded-full flex items-center justify-center border"
									style={{
										backgroundColor: "transparent",
										color: selected ? theme.colors.primaryBrand : theme.colors.textSecondary,
									}}
								>
									<Icon />
								</motion.div>

								{/* Label */}
								<span
									className="text-sm font-medium"
									style={{ color: selected ? theme.colors.primaryBrand : theme.colors.textSecondary }}
								>
									{label}
								</span>

								{/* Underline */}
								{selected && (
									<motion.div
										layoutId="theme-underline"
										className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
										style={{
											backgroundColor: theme.colors.primaryBrand,
											height: "3.5px",
											width: "36px",
										}}
									/>
								)}
							</button>
						);
					})}
				</div>
			</motion.div>

			{/* ── Personal Information Card ────────────────────── */}
			<div className="space-y-4">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="rounded-[36px] p-6 shadow-sm"
					style={{ backgroundColor: theme.colors.card1 }}
				>
					<h3 style={{ color: theme.colors.textPrimary }} className="font-semibold mb-5">
						Personal Information
					</h3>

					<div className="grid grid-cols-2 gap-5">
						{/* Username — read-only */}
						<div>
							<label
								style={{ color: theme.colors.textSecondary }}
								className="text-sm h-5 flex items-center"
							>
								User Name
							</label>
							<div
								style={{ backgroundColor: theme.colors.card2, color: theme.colors.textSecondary }}
								className="flex items-center gap-2 mt-2 rounded-2xl px-3 py-2 h-[52px]"
							>
								<FiUser />
								<p>{UserInfo?.username ? capitalizeFirstLetter(UserInfo.username) : "User"}</p>
							</div>
						</div>
						{/* <ConfirmationModal
							visible={conformationOpen}
							title="Confirm Account Deletion"
							message="Are you sure you want to delete your account? This action cannot be undone."
							onConfirm={deleteAccount}
							onCancel={() => setConfirmationOpen(false)}
							button1={"Yes,Remove Account"}
							button2={"No,Keep Account"}
							theme={theme}
						/> */}
						<ConfirmationModal
							visible={hierarchyRemovalMessage}
							title="Hierarchy Removal Required"
							message="Please remove hierarchy along with devices before deleting your account."
							onConfirm={() => {
								setHierarchyRemovalMessage(false);
								setConfirmationOpen(false);
							}}
							// onCancel={() => setConfirmationOpen(false)}
							button1={"Okay"}
							// button2={"No,Keep Account"}
							theme={theme}
						/>

						{/* Gender — editable */}
						<div>
							<label
								style={{ color: theme.colors.textSecondary }}
								className="text-sm h-5 flex items-center"
							>
								Gender
							</label>
							<div
								role="button"
								tabIndex={0}
								onClick={handleGenderOpen}
								onKeyDown={(e) => {
									if (e.key === "Enter" || e.key === " ") {
										e.preventDefault();
										handleGenderOpen();
									}
								}}
								style={{ backgroundColor: theme.colors.card2, color: theme.colors.textSecondary }}
								className="flex items-center justify-between gap-2 mt-2 rounded-2xl px-3 py-2 h-[52px]cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer"
							>
								<div className="flex items-center gap-2">
									<PiGenderIntersex />
									<div className="flex flex-col">
										<span className="text-sm">{UserInfo.gender || "Add gender"}</span>
										<span className="text-xs opacity-70">Tap to edit</span>
									</div>
								</div>
							</div>
						</div>

						{/* DOB — editable */}
						<div>
							<label
								style={{ color: theme.colors.textSecondary }}
								className="text-sm h-5 flex items-center"
							>
								Date of Birth
							</label>
							{/* <DatePicker
							visible={dobModalOpen}
							onClose={setDobModalOpen(false)}
							value={UserInfo.dob}
							onChange={setDate}
						/> */}
							<div
								role="button"
								tabIndex={0}
								onClick={handleDobOpen}
								onKeyDown={(e) => {
									if (e.key === "Enter" || e.key === " ") {
										e.preventDefault();
										handleDobOpen();
									}
								}}
								style={{ backgroundColor: theme.colors.card2, color: theme.colors.textSecondary }}
								className="flex items-center justify-between gap-2 mt-2 h-[52px] rounded-2xl px-3 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer"
							>
								<div className="flex items-center gap-2">
									<LuCalendarDays />
									<div className="flex flex-col">
										<span className="text-sm">{formatDobDisplay(UserInfo.dob)}</span>
										<span className="text-xs opacity-70">Tap to edit</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</motion.div>
			</div>

			{/* ── Delete Account ───────────────────────────────── */}
			<motion.div
				style={{ backgroundColor: theme.colors.card1 }}
				className=" rounded-[36px] p-5 flex items-center justify-between shadow-sm "
			>
				<div className="flex items-center gap-4">
					<div className="bg-[#f8d7da] p-3 rounded-full">
						<FiTrash className="text-red-500" />
					</div>
					<div>
						<h4 style={{ color: theme.colors.textPrimary }} className="font-semibold ">
							Delete Account
						</h4>
						<p className="text-sm text-gray-500">Permanently remove your account and all data</p>
					</div>
				</div>
				<motion.button
					whileTap={{ scale: 0.95 }}
					whileHover={{ scale: 1.05 }}
					type="button"
					onClick={() => {
						DialogService.show({
							model: 3,
							title: "Confirm Account Deletion",
							but2Variant: "danger",
							icon: () => <WarningIcon color={theme.colors.red} size={24} />,
							desc: "Are you sure you want to delete your account? This action cannot be undone.",
							but1Text: "No, Keep Account",
							but2Text: "Yes, Remove Account",
							but2Func: async () => {
								await deleteAccount();
							},
						});
					}}
					className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700 transition cursor-pointer w-full sm:w-auto shrink-0"
				>
					Delete Account
				</motion.button>
			</motion.div>

			{/* Avatar upload */}
			<AnimatePresence>
				{avatarModalOpen && (
					<AvatarUploadModal
						key="avatar-modal"
						currentImgUrl={ImageUrl ?? null}
						initials={initials}
						brandColor={theme.colors.primaryBrand}
						cardBg={theme.colors.card1}
						card2Bg={theme.colors.card2}
						textColor={theme.colors.textPrimary}
						secondaryColor={theme.colors.textSecondary}
						theme={theme}
						onClose={() => setAvatarModalOpen(false)}
						onSaved={handleAvatarSaved}
					/>
				)}
			</AnimatePresence>

			{/* Gender */}
			<AnimatePresence>
				{genderModalOpen && (
					<SelectionModal
						key="gender-modal"
						title="Update Gender"
						onClose={() => setGenderModalOpen(false)}
						onConfirm={handleGenderConfirm}
						confirmDisabled={!pendingGender}
						isSaving={savingField === "gender"}
						cardBg={theme.colors.card1}
						theme={theme}
					>
						<div className="flex flex-col gap-6">
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
								{genderOptions.map(({ value, label, Icon }) => {
									const selected = pendingGender === value;
									return (
										<button
											{...elementProps("Profile_Button_Button")}
											key={value}
											type="button"
											onClick={() => setPendingGender(value)}
											aria-pressed={selected}
											style={{
												backgroundColor: selected ? theme.colors.primaryActive : theme.colors.card2,
												borderColor: selected ? theme.colors.primaryBrand : "transparent",
												color: theme.colors.textPrimary,
											}}
											className="relative flex-1 rounded-2xl px-4 py-3 flex flex-col items-center gap-2 border transition cursor-pointer"
										>
											{selected && (
												<span
													style={{
														backgroundColor: selected ? theme.colors.primaryBrand : "transparent",
													}}
													className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full"
												>
													<FiCheck style={{ color: theme.colors.textPrimary, fontSize: 12 }} />
												</span>
											)}
											<Icon size={20} style={{ color: theme.colors.textPrimary }} />
											<span className="text-sm font-medium">{label}</span>
										</button>
									);
								})}
							</div>
							<div className="flex w-full items-center  justify-between gap-3">
								<button
									{...elementProps("Profile_Close_Button")}
									style={{
										backgroundColor: "transparent",
										borderColor: theme.colors.primaryBrand,
										borderWidth: 1,
										color: theme.colors.primaryBrand,
									}}
									type="button"
									className="p-2 flex-1 rounded-full transition cursor-pointer "
									onClick={() => setGenderModalOpen(false)}
									disabled={savingField === "gender"}
									aria-label="Close"
								>
									Cancel
								</button>
								<button
									{...elementProps("Profile_Confirm_Button")}
									type="button"
									style={{ backgroundColor: theme.colors.primaryBrand, color: theme.colors.textButton }}
									className={`p-2 flex-1  rounded-full transition cursor-pointer`}
									onClick={() => handleGenderConfirm()}
									disabled={!pendingGender || savingField === "gender"}
									aria-label="Confirm"
								>
									{savingField === "gender" ? (
										<span className="px-1 text-sm">Saving…</span>
									) : (
										<span className="px-1 text-sm gap-1">Save</span>
									)}
								</button>
							</div>
						</div>
					</SelectionModal>
				)}
			</AnimatePresence>

			{/* DOB */}
			<AnimatePresence>
				{dobModalOpen && (
					<SelectionModal
						key="dob-modal"
						title="Select Date of Birth"
						onClose={() => setDobModalOpen(false)}
						onConfirm={handleDobConfirm}
						confirmDisabled={!pendingDob}
						isSaving={savingField === "dob"}
						cardBg={theme.colors.card1}
						textColor={theme.colors.textPrimary}
						theme={theme}
					>
						<div className="flex flex-col gap-4">
							<label style={{ color: theme.colors.textPrimary }} className="text-sm  block">
								Pick a date
							</label>
							<div className="relative">
								<input
									{...elementProps("Profile_Date_Input")}
									ref={dobInputRef}
									type="date"
									value={pendingDob}
									onChange={(e) => setPendingDob(e.target.value)}
									max={new Date().toISOString().split("T")[0]}
									style={{
										borderColor: theme.colors.primaryBrand,
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.borderRadius,
										accentColor: theme.colors.primaryBrand,
									}}
									className="dob-date-input w-full rounded-2x px-4 py-3 border pr-10"
								/>
								<button
									{...elementProps("Profile_OpenDobPicker_Button")}
									type="button"
									onClick={openDobPicker}
									aria-label="Open date picker"
									className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
									style={{ color: theme.colors.primaryBrand }}
								>
									<LuCalendarDays />
								</button>
							</div>
							<div className="flex w-full items-center gap-2  justify-between ">
								<button
									{...elementProps("Profile_Close_Button")}
									style={{
										backgroundColor: "transparent",
										borderColor: theme.colors.primaryBrand,
										borderWidth: 1,
										color: theme.colors.primaryBrand,
									}}
									type="button"
									className="p-2 flex-1 rounded-full transition cursor-pointer "
									onClick={() => setDobModalOpen(false)}
									disabled={savingField === "dob"}
									aria-label="Close"
								>
									Cancel
								</button>
								<button
									{...elementProps("Profile_Confirm_Button")}
									type="button"
									style={{ backgroundColor: theme.colors.primaryBrand, color: theme.colors.textButton }}
									className={`p-2 flex-1  rounded-full transition cursor-pointer`}
									onClick={() => handleDobConfirm()}
									disabled={!pendingDob || savingField === "dob"}
									aria-label="Confirm"
								>
									{savingField === "dob" ? (
										<span className="px-1 text-sm">Saving…</span>
									) : (
										<span className="px-1 text-sm gap-1">Save</span>
									)}
								</button>
							</div>
						</div>
					</SelectionModal>
				)}
			</AnimatePresence>
		</div>
	);
};

export default Profile;
