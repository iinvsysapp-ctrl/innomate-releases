import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { useSelector } from "react-redux";
import { Formik } from "formik";
import * as Yup from "yup";
import {
	APP_CONFIG,
	Globalstrings,
	toastError,
	toastSuccess,
	elementProps,
} from "@packages/shared";
import {
	APP_NAME,
	IssueReportDescription,
} from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { FONT } from "../../../config/fontConfig";

// ── Constants ──────────────────────────────────────────────
const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 1024 * 1024;
const MAX_DESC = 250;
const ISSUE_TYPES = [Globalstrings.deviceissue, Globalstrings.appissue, Globalstrings.others];
const frequencyOptions = [
	{ id: 0, label: "Once" },
	{ id: 1, label: "Few times" },
	{ id: 2, label: "Multiple times" },
	{ id: 3, label: "Always" },
];

// ── Helpers ────────────────────────────────────────────────
const howFrequent = (i) => ["Once", "Few times", "Multiple times", "Always"][i] ?? "";

const formatDate = (iso) => {
	if (!iso) return "";
	const d = new Date(iso);
	if (isNaN(d.getTime())) return "";
	return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

const buildDescription = ({
	issueObservedDate,
	deviceName,
	description,
	email,
	frequencyIndex,
	issueType,
	userName,
}) =>
	[
		`Issue Observed Date :${issueObservedDate}`,
		`Issue Observed device name :${deviceName ?? ""}`,
		`Issue Observed description :${description ?? ""}`,
		`Issue Observed user mailId :${email ?? ""}`,
		`How bad it was :${howFrequent(frequencyIndex)}`,
		`Issue type :${issueType ?? ""}`,
		`Username: ${userName}`,
		`MOBILE TIMEZONE: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
		`APPLICATION REVISION NO: web`,
	].join("\n");

const validationSchema = Yup.object().shape({
	IssueType: Yup.string().trim().required("Issue type is required"),
	Description: Yup.string().trim().required("Description is required"),
	EmailId: Yup.string().trim().required("Email is required").email("Invalid email"),
	DeviceName: Yup.string(),
	issueObservedDate: Yup.string(),
});

// ── Icons ──────────────────────────────────────────────────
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

const CheckIcon = () => (
	<svg
		className="w-7 h-7"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2.5}
	>
		<path d="M5 13l4 4L19 7" />
	</svg>
);

const ImageIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<rect x="3" y="3" width="18" height="18" rx="2" />
		<circle cx="8.5" cy="8.5" r="1.5" />
		<path d="M21 15l-5-5L5 21" />
	</svg>
);

const ChevronDown = () => (
	<svg
		width="13"
		height="13"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<path d="M6 9l6 6 6-6" />
	</svg>
);

// ── Thank You screen ───────────────────────────────────────
function ThankYou({ theme, onBack }) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			className="flex flex-col items-center justify-center text-center px-6 py-16"
		>
			<div
				className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
				style={{ backgroundColor: `${theme.colors.primaryBrand}22` }}
			>
				<span style={{ color: theme.colors.primaryBrand }}>
					<CheckIcon />
				</span>
			</div>
			<h2 className="text-lg font-semibold mb-3" style={{ color: theme.colors.textPrimary }}>
				{Globalstrings.ThankYouForReportingTheIssue}
			</h2>
			<p className="text-sm leading-relaxed mb-1" style={{ color: theme.colors.textSecondary }}>
				{Globalstrings.WereReceivedYourMessageAndAreWorking}
			</p>
			<p className="text-sm leading-relaxed mb-10" style={{ color: theme.colors.textSecondary }}>
				{Globalstrings.resolvingItYourPatienceIsAppreciated}
			</p>
			<motion.button
				whileTap={{ scale: 0.97 }}
				onClick={onBack}
				className="w-full py-3 rounded-full font-semibold text-sm"
				style={{ backgroundColor: theme.colors.primaryBrand, color: theme.colors.textButton }}
			>
				Back to Help
			</motion.button>
		</motion.div>
	);
}

// ── Field wrapper ──────────────────────────────────────────
function Field({ label, required, error, children }) {
	return (
		<div>
			<label
				className="block text-xs font-semibold mb-1.5 uppercase tracking-wide"
				style={{ color: "inherit" }}
			>
				{label}
				{required && <span className="text-red-500 ml-0.5">*</span>}
			</label>
			{children}
			{error && <p className="text-xs mt-1 text-red-500">{error}</p>}
		</div>
	);
}

// ── Main component ─────────────────────────────────────────
const pageVariants = {
	hidden: { opacity: 0, y: 24 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
	exit: { opacity: 0, y: -16, transition: { duration: 0.25 } },
};

export default function ReportMobile({ onBack, theme }) {
	const profileInfo = useSelector((s) => s.user_state?.profileInfo) ?? {};
	const userName = profileInfo?.username || profileInfo?.name || "User";
	const defaultEmail = profileInfo?.email || "";

	const fileInputRef = useRef(null);
	const [frequencyIndex, setFrequencyIndex] = useState(0);
	const [images, setImages] = useState([]);
	const [submitting, setSubmitting] = useState(false);
	const [uploadPct, setUploadPct] = useState(0);
	const [completed, setCompleted] = useState(false);

	const inputStyle = {
		backgroundColor: theme.colors.card1,
		color: theme.colors.textPrimary,
		borderRadius: 12,
		width: "100%",
		padding: "11px 14px",
		fontSize: 13,
		border: "none",
		outline: "none",
	};

	const removeImage = useCallback((idx) => {
		setImages((p) => p.filter((_, i) => i !== idx));
	}, []);

	const onFilesPicked = (e) => {
		const list = e.target.files;
		if (!list?.length) return;
		const next = [...images];
		for (let i = 0; i < list.length; i++) {
			const f = list[i];
			if (next.length >= MAX_IMAGES) {
				toastError(`Max ${MAX_IMAGES} images.`);
				break;
			}
			if (f.size > MAX_IMAGE_BYTES) {
				toastError("Each image must be under 1 MB.");
				continue;
			}
			if (!f.type.startsWith("image/")) continue;
			next.push(f);
		}
		setImages(next);
		e.target.value = "";
	};

	const uploadReport = async (values) => {
		if (!navigator.onLine) {
			toastError("Check your internet connection!");
			return;
		}
		setSubmitting(true);
		setUploadPct(0);

		const descText = buildDescription({
			issueObservedDate: formatDate(values.issueObservedDate),
			deviceName: values.DeviceName,
			description: values.Description,
			email: values.EmailId,
			frequencyIndex,
			issueType: values.IssueType,
			userName,
		});

		const formData = new FormData();
		formData.append("product_Type", APP_NAME);
		formData.append("UserName", userName);
		formData.append("UserEmail", values.EmailId);
		formData.append("applog_file", new Blob(["\n"], { type: "text/plain" }), `${userName}.txt`);
		formData.append(
			"description_file",
			new Blob([descText], { type: "text/plain" }),
			`${IssueReportDescription}.txt`,
		);
		images.forEach((f) => formData.append("images", f, f.name));

		try {
			await new Promise((resolve, reject) => {
				const xhr = new XMLHttpRequest();
				xhr.open("POST", APP_CONFIG.APP_LOG_URL);
				xhr.setRequestHeader("Accept", "application/json");
				xhr.upload.onprogress = (ev) => {
					if (ev.lengthComputable)
						setUploadPct(Math.min(100, Math.round((ev.loaded / ev.total) * 100)));
				};
				xhr.onload = () =>
					xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`${xhr.status}`));
				xhr.onerror = () => reject(new Error("Network error"));
				xhr.send(formData);
			});
			setCompleted(true);
			toastSuccess(Globalstrings.ThankYouForReportingTheIssue);
		} catch (err) {
			toastError(err?.message || Globalstrings.something_went_wrong);
		} finally {
			setSubmitting(false);
			setUploadPct(0);
		}
	};

	if (completed) {
		return (
			<motion.div
				key="thankyou"
				variants={pageVariants}
				initial="hidden"
				animate="visible"
				exit="exit"
				className="absolute inset-0 z-40 flex flex-col"
				style={{ backgroundColor: theme.colors.background, paddingTop: 54 }}
			>
				<ThankYou theme={theme} onBack={onBack} />
			</motion.div>
		);
	}

	return (
		<motion.div
			key="report"
			variants={pageVariants}
			initial="hidden"
			animate="visible"
			exit="exit"
			className="absolute inset-0 z-40 flex flex-col"
			style={{ backgroundColor: theme.colors.background, paddingTop: 54 }}
		>
			{/* ── Header ── */}
			<div className="flex items-center justify-between px-5 pb-6 mt-4">
				<button onClick={onBack} style={{ color: theme.colors.textPrimary }}>
					<ArrowLeft />
				</button>
				<h2
					className="font-bold"
					style={{ fontSize: FONT.SCREENTITLE, color: theme.colors.textPrimary }}
				>
					Report an Issue
				</h2>
				<div style={{ width: 20 }} />
			</div>

			{/* ── Form ── */}
			<div className="flex-1 overflow-y-auto px-5 pb-8">
				<Formik
					initialValues={{
						IssueType: "",
						DeviceName: "",
						Description: "",
						EmailId: defaultEmail,
						issueObservedDate: "",
					}}
					validationSchema={validationSchema}
					onSubmit={uploadReport}
					enableReinitialize
				>
					{({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
						<form
							onSubmit={handleSubmit}
							style={{ display: "flex", flexDirection: "column", gap: 16 }}
						>
							{/* Issue Type */}
							<Field label="Issue Type" required error={touched.IssueType && errors.IssueType}>
								<div className="relative" style={{ color: theme.colors.textSecondary }}>
									<select
										{...elementProps("ReportMobile_Select")}
										name="IssueType"
										value={values.IssueType}
										onChange={handleChange}
										onBlur={handleBlur}
										style={{
											...inputStyle,
											appearance: "none",
											paddingRight: 36,
											boxShadow: touched.IssueType && errors.IssueType ? "0 0 0 2px #e53e3e" : "none",
										}}
									>
										<option value="">{Globalstrings.selectissuetype}</option>
										{ISSUE_TYPES.map((o) => (
											<option key={o} value={o}>
												{o}
											</option>
										))}
									</select>
									<span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
										<ChevronDown />
									</span>
								</div>
							</Field>

							{/* Device / Location */}
							<Field label="Device / Location (Optional)">
								<input
									{...elementProps("ReportMobile_DeviceName")}
									type="text"
									name="DeviceName"
									value={values.DeviceName}
									onChange={handleChange}
									onBlur={handleBlur}
									placeholder="e.g. Panel-1 → Floor 1 → Room 2"
									style={{ ...inputStyle }}
								/>
							</Field>

							{/* Description */}
							<Field
								label="Issue Description"
								required
								error={touched.Description && errors.Description}
							>
								<div
									className="rounded-xl overflow-hidden"
									style={{
										backgroundColor: theme.colors.card1,
										boxShadow: touched.Description && errors.Description ? "0 0 0 2px #e53e3e" : "none",
									}}
								>
									<textarea
										{...elementProps("ReportMobile_Description")}
										name="Description"
										value={values.Description}
										onChange={handleChange}
										onBlur={handleBlur}
										rows={4}
										maxLength={MAX_DESC}
										placeholder="Describe the issue clearly (max 250 characters)"
										className="w-full px-4 py-3 text-sm bg-transparent outline-none resize-none placeholder:opacity-50"
										style={{ color: theme.colors.textPrimary, fontSize: 13 }}
									/>
									<div
										className="flex justify-end px-3 pb-2 text-xs"
										style={{ color: theme.colors.textSecondary }}
									>
										{values.Description.length}/{MAX_DESC}
									</div>
								</div>
							</Field>

							{/* Email */}
							<Field label="Email Address" required error={touched.EmailId && errors.EmailId}>
								<input
									{...elementProps("ReportMobile_Email")}
									type="email"
									name="EmailId"
									value={values.EmailId}
									onChange={handleChange}
									onBlur={handleBlur}
									placeholder="Enter your email"
									style={{
										...inputStyle,
										boxShadow: touched.EmailId && errors.EmailId ? "0 0 0 2px #e53e3e" : "none",
									}}
								/>
							</Field>

							{/* Frequency */}
							<Field label="Frequency of Issue">
								<div
									className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl"
									style={{ backgroundColor: theme.colors.card1 }}
								>
									{frequencyOptions.map((opt) => {
										const active = frequencyIndex === opt.id;
										return (
											<button
												{...elementProps("ReportMobile_Freq")}
												key={opt.id}
												type="button"
												onClick={() => setFrequencyIndex(opt.id)}
												className="py-2.5 rounded-lg text-xs font-semibold transition-colors"
												style={{
													backgroundColor: active ? theme.colors.primaryBrand : "transparent",
													color: active ? theme.colors.textButton : theme.colors.textSecondary,
												}}
											>
												{opt.label}
											</button>
										);
									})}
								</div>
							</Field>

							{/* Date */}
							<Field label="Date Observed (Optional)">
								<input
									{...elementProps("ReportMobile_Date")}
									type="date"
									name="issueObservedDate"
									value={values.issueObservedDate}
									max={new Date().toISOString().split("T")[0]}
									onChange={handleChange}
									onBlur={handleBlur}
									style={{ ...inputStyle }}
								/>
							</Field>

							{/* Screenshots */}
							<Field label={`Upload Screenshots (Optional — max ${MAX_IMAGES})`}>
								<motion.button
									{...elementProps("ReportMobile_Upload")}
									type="button"
									whileTap={{ scale: 0.98 }}
									onClick={() => fileInputRef.current?.click()}
									className="w-full rounded-xl border-2 border-dashed py-6 flex flex-col items-center gap-2"
									style={{
										borderColor: theme.colors.primaryBrand,
										backgroundColor: theme.colors.card1,
									}}
								>
									<span style={{ color: theme.colors.primaryBrand }}>
										<ImageIcon />
									</span>
									<p className="text-sm font-medium" style={{ color: theme.colors.textPrimary }}>
										Tap to add screenshots
									</p>
									<p className="text-xs opacity-60" style={{ color: theme.colors.textSecondary }}>
										Up to {MAX_IMAGES} images · max 1 MB each
									</p>
								</motion.button>
								<input
									ref={fileInputRef}
									type="file"
									accept="image/jpeg,image/png,image/webp,image/gif"
									multiple
									className="hidden"
									onChange={onFilesPicked}
								/>
								{images.length > 0 && (
									<div className="mt-2 space-y-2">
										{images.map((file, idx) => (
											<div
												key={`${file.name}-${idx}`}
												className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs"
												style={{ backgroundColor: theme.colors.card1 }}
											>
												<span className="truncate" style={{ color: theme.colors.textPrimary }}>
													{file.name}
												</span>
												<button
													type="button"
													onClick={() => removeImage(idx)}
													className="shrink-0 text-red-500 font-semibold"
												>
													Remove
												</button>
											</div>
										))}
									</div>
								)}
							</Field>

							{/* Submit */}
							<motion.button
								{...elementProps("ReportMobile_Submit")}
								type="submit"
								disabled={submitting}
								whileTap={{ scale: 0.97 }}
								className="w-full py-3.5 rounded-full font-bold text-sm tracking-wide mt-2 disabled:opacity-60"
								style={{
									backgroundColor: theme.colors.primaryBrand,
									color: theme.colors.textButton,
								}}
							>
								{submitting ? `Uploading… ${uploadPct}%` : "Submit Report"}
							</motion.button>
						</form>
					)}
				</Formik>
			</div>
		</motion.div>
	);
}
