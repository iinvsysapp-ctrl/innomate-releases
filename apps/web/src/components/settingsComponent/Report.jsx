import { useTheme } from "@innomate/theme";
import {
	APP_CONFIG,
	Globalstrings,
	toastError,
	toastSuccess,
	elementProps,
	ArrowIcon,
	logs,
} from "@packages/shared";
import {
	APP_NAME,
	IssueReportDescription,
} from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { Formik } from "formik";
import { motion } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { FaCheck, FaChevronDown, FaImage, FaArrowLeft } from "react-icons/fa";
import { useSelector } from "react-redux";
import * as Yup from "yup";

const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 1024 * 1024;
const MAX_DESC = 250;

const ISSUE_TYPES = [Globalstrings.deviceissue, Globalstrings.appissue, Globalstrings.others];

const howFrequentIssueType = (data) => {
	switch (data) {
		case 0:
			return "Onces";
		case 1:
			return "Few times";
		case 2:
			return "Multiple times";
		case 3:
			return "Always";
		default:
			return "";
	}
};

const formatDateForPayload = (isoOrEmpty) => {
	if (!isoOrEmpty) return "";
	const d = new Date(isoOrEmpty);
	if (Number.isNaN(d.getTime())) return "";
	const day = d.getDate();
	const month = d.getMonth() + 1;
	const year = d.getFullYear();
	return `${day}/${month}/${year}`;
};

const buildDescriptionText = ({
	issueObservedDate,
	deviceName,
	description,
	email,
	frequencyIndex,
	issueType,
	userName,
}) => {
	const lines = [
		`Issue Observed Date :${issueObservedDate || ""}`,
		"",
		`Issue Observed device name :${deviceName ?? ""}`,
		"",
		`Issue Observed description :${description ?? ""}`,
		"",
		`Issue Observed user mailId :${email ?? ""}`,
		"",
		`How bad it was :${howFrequentIssueType(frequencyIndex)}`,
		"",
		`Issue type :${issueType ?? ""}`,
		"",
		`Username: ${userName}`,
		"",
		`MOBILE TIMEZONE: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
		"",
		`APPLICATION REVISION NO: web`,
	];
	return lines.join("\n");
};

const validationSchema = Yup.object().shape({
	IssueType: Yup.string().trim().required("Issue type is required"),
	Description: Yup.string().trim().required("Issue description is required"),
	EmailId: Yup.string()
		.trim()
		.required("Email is required")
		.email("Please enter a valid email"),
	DeviceName: Yup.string(),
	issueObservedDate: Yup.string(),
});

const frequencyOptions = [
	{ id: 0, label: "Once" },
	{ id: 1, label: "Few times" },
	{ id: 2, label: "Multiple times" },
	{ id: 3, label: "Always" },
];

function ReportThankYou({ theme, onBack }) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 16 }}
			animate={{ opacity: 1, y: 0 }}
			className="flex flex-col items-center justify-center text-center px-4 py-16 max-w-md mx-auto"
		>
			<div
				{...elementProps("Report_Container")}
				className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
				style={{ backgroundColor: `${theme.colors.primaryBrand}33` }}
			>
				<FaCheck className="text-2xl" style={{ color: theme.colors.primaryBrand }} />
			</div>
			<h2 className="text-xl font-semibold mb-3" style={{ color: theme.colors.textPrimary }}>
				{Globalstrings.ThankYouForReportingTheIssue}
			</h2>
			<p className="text-sm leading-relaxed mb-1" style={{ color: theme.colors.textSecondary }}>
				{Globalstrings.WereReceivedYourMessageAndAreWorking}
			</p>
			<p className="text-sm leading-relaxed mb-8" style={{ color: theme.colors.textSecondary }}>
				{Globalstrings.resolvingItYourPatienceIsAppreciated}
			</p>
			<button
				{...elementProps("Report_Back_Button")}
				type="button"
				onClick={onBack}
				className="px-8 py-3 rounded-full font-semibold text-sm tracking-wide"
				style={{
					backgroundColor: theme.colors.primaryBrand,
					color: theme.colors.textButton,
				}}
			>
				Back to Help
			</button>
		</motion.div>
	);
}

export default function Report({ onBack }) {
	const { theme } = useTheme();
	const profileInfo = useSelector((state) => state.user_state?.profileInfo) ?? {};
	const userName = profileInfo?.username || profileInfo?.name || "User";
	const defaultEmail = profileInfo?.email || "";

	const fileInputRef = useRef(null);
	const [frequencyIndex, setFrequencyIndex] = useState(0);
	const [images, setImages] = useState([]);
	const [submitting, setSubmitting] = useState(false);
	const [uploadPct, setUploadPct] = useState(0);
	const [completed, setCompleted] = useState(false);

	const inputBase = {
		backgroundColor: theme.colors.card1,
		color: theme.colors.textPrimary,
		borderRadius: 12,
	};

	const removeImageAt = useCallback((idx) => {
		setImages((prev) => prev.filter((_, i) => i !== idx));
	}, []);

	const onFilesPicked = (e) => {
		const list = e.target.files;
		if (!list?.length) return;
		const next = [...images];
		for (let i = 0; i < list.length; i++) {
			const f = list[i];
			if (next.length >= MAX_IMAGES) {
				toastError(`You can upload up to ${MAX_IMAGES} images.`);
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
		console.log("LOGS CONTENT:\n", logs?.join("\n")); // readable format
		if (!navigator.onLine) {
			toastError("Check your internet connection!");
			return;
		}
		setSubmitting(true);
		setUploadPct(0);

		const issueObservedDate = formatDateForPayload(values.issueObservedDate);
		const descText = buildDescriptionText({
			issueObservedDate,
			deviceName: values.DeviceName,
			description: values.Description,
			email: values.EmailId,
			frequencyIndex,
			issueType: values.IssueType,
			userName,
		});

		const UploadApplogpath = `${userName}.txt`;
		const path = `${IssueReportDescription}.txt`;

		const getFile = {
			uri: UploadApplogpath,
			name: `${userName}.txt`,
			type: "text/plain",
		};
		const issueFile = {
			uri: path,
			name: `${IssueReportDescription}.txt`,
			type: "text/plain",
		};
		const uploadBegin = (response) => {
			const jobId = response.jobId;
		};
		const uploadProgress = (response) => {
			const percentage = Math.floor(
				(response.totalBytesSent / response.totalBytesExpectedToSend) * 100,
			);
			setUploadPct(percentage);
		};

		const files = [];
		const applogText = logs?.length ? logs.join("\n") : "\n";
		files.push({
			name: "applog_file",
			filename: `${userName}.txt`,
			file: new Blob([applogText], { type: getFile.type }),
			filetype: getFile.type,
		});
		files.push({
			name: "description_file",
			filename: `${IssueReportDescription}.txt`,
			file: new Blob([descText], { type: issueFile.type }),
			filetype: issueFile.type,
		});

		images.forEach((imageSource) => {
			files.push({
				name: "images",
				filename: imageSource.name,
				file: imageSource,
				filetype: imageSource.type || "image/jpeg",
			});
		});

		const metadata = {
			product_Type: APP_NAME,
			UserName: userName,
			UserEmail: values.EmailId,
		};

		const formData = new FormData();
		Object.entries(metadata).forEach(([key, value]) => {
			formData.append(key, value);
		});
		files.forEach((fileEntry) => {
			if (fileEntry.file instanceof Blob) {
				formData.append(fileEntry.name, fileEntry.file, fileEntry.filename);
			} else {
				formData.append(fileEntry.name, fileEntry.file, fileEntry.filename);
			}
		});

		try {
			await new Promise((resolve, reject) => {
				const xhr = new XMLHttpRequest();
				console.error("Upload URL:", JSON.stringify(APP_CONFIG.APP_LOG_URL));
				xhr.open("POST", APP_CONFIG.APP_LOG_URL);
				xhr.setRequestHeader("Accept", "application/json");
				uploadBegin({ jobId: 0 });
				xhr.timeout = 30000;

				xhr.upload.onprogress = (ev) => {
					if (ev.lengthComputable) {
						uploadProgress({ totalBytesSent: ev.loaded, totalBytesExpectedToSend: ev.total });
					}
				};

				xhr.onload = () => {
					if (xhr.status >= 200 && xhr.status < 300) resolve();
					else {
						const body = xhr.responseText ? ` - ${xhr.responseText.slice(0, 300)}` : "";
						reject(new Error(`Upload failed (${xhr.status})${body}`));
					}
				};
				xhr.onerror = () => {
					reject(new Error(`Network error while uploading to ${APP_CONFIG.APP_LOG_URL}`));
				};
				xhr.ontimeout = () => {
					reject(new Error(`Upload timeout after ${xhr.timeout}ms`));
				};
				xhr.onabort = () => {
					reject(new Error("Upload aborted"));
				};
				xhr.send(formData);
			});
			setCompleted(true);
			toastSuccess(Globalstrings.ThankYouForReportingTheIssue);
		} catch (err) {
			console.error(err);
			toastError(err?.message || Globalstrings.something_went_wrong);
		} finally {
			setSubmitting(false);
			setUploadPct(0);
		}
	};

	if (completed) {
		return <ReportThankYou theme={theme} onBack={onBack} />;
	}

	return (
		<div className="w-full max-w-4xl mt-4 ">
			<motion.div
				initial={{ opacity: 0, y: 12 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
			>
				{/* Header */}
				<div className="flex items-start gap-3 mb-2">
					<button
						{...elementProps("Report_Back_Button")}
						type="button"
						onClick={onBack}
						className="flex rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors justify-center items-center h-8 w-8  shrink-0  hover:opacity-70 "
						style={{
							backgroundColor: theme.colors.card1,
						}}
					>
						<ArrowIcon color={theme.colors.textPrimary} height={12} />
					</button>
					<div>
						<h1
							className="text-xl sm:text-2xl font-semibold tracking-tight"
							style={{ color: theme.colors.textPrimary }}
						>
							Report an Issue
						</h1>
						<p className="text-sm mt-1 max-w-xl" style={{ color: theme.colors.textSecondary }}>
							Submit issues or feedback for your devices and system.
						</p>
					</div>
				</div>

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
							className="mt-4 sm:mt-6 lg:mt-8 ml-4 sm:ml-6 lg:ml-10 space-y-4 sm:space-y-6"
						>
							{/* Row 1 — Issue type + Device / location */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
								<div>
									<label
										className="block text-sm font-medium mb-2"
										style={{ color: theme.colors.textPrimary }}
									>
										Issue Type<span style={{ color: "#e53e3e" }}> *</span>
									</label>
									<div className="relative">
										<select
											{...elementProps("Report_Select")}
											name="IssueType"
											value={values.IssueType}
											onChange={handleChange}
											onBlur={handleBlur}
											className="w-full appearance-none pl-4 pr-10 py-3 text-sm outline-none border-0 focus:ring-2 transition-shadow"
											style={{
												...inputBase,
												boxShadow: touched.IssueType && errors.IssueType ? "0 0 0 2px #e53e3e" : undefined,
											}}
										>
											<option value="">{Globalstrings.selectissuetype}</option>
											{ISSUE_TYPES.map((opt) => (
												<option key={opt} value={opt}>
													{opt}
												</option>
											))}
										</select>
										<FaChevronDown
											className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-60"
											size={14}
											style={{ color: theme.colors.textSecondary }}
										/>
									</div>
									{touched.IssueType && errors.IssueType && (
										<p className="text-xs mt-1 text-red-500">{errors.IssueType}</p>
									)}
								</div>

								<div>
									<label
										className="block text-sm font-medium mb-2"
										style={{ color: theme.colors.textPrimary }}
									>
										Device / Location (Optional)
									</label>
									<input
										{...elementProps("Report_Input1")}
										type="text"
										name="DeviceName"
										value={values.DeviceName}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder="Example: Panel-1 → Floor 1 → Room 2"
										className="w-full px-4 py-3 text-sm outline-none border-0 placeholder:opacity-50"
										style={inputBase}
									/>
								</div>
							</div>

							{/* Issue description — full width */}
							<div>
								<label
									className="block text-sm font-medium mb-2"
									style={{ color: theme.colors.textPrimary }}
								>
									Issue Description<span style={{ color: "#e53e3e" }}> *</span>
								</label>
								<div
									className="rounded-xl overflow-hidden"
									style={{
										backgroundColor: theme.colors.card1,
										boxShadow:
											touched.Description && errors.Description ? "0 0 0 2px #e53e3e" : undefined,
									}}
								>
									<textarea
										{...elementProps("Report_Input")}
										name="Description"
										value={values.Description}
										onChange={handleChange}
										onBlur={handleBlur}
										rows={5}
										maxLength={MAX_DESC}
										placeholder="Describe the issue clearly (max 250 characters)."
										className="w-full px-4 py-3 text-sm bg-transparent outline-none resize-y min-h-[120px] placeholder:opacity-50"
										style={{ color: theme.colors.textPrimary }}
									/>
									<div
										className="flex justify-end px-3 pb-2 text-xs tabular-nums"
										style={{ color: theme.colors.textSecondary }}
									>
										{values.Description.length}/{MAX_DESC}
									</div>
								</div>
								{touched.Description && errors.Description && (
									<p className="text-xs mt-1 text-red-500">{errors.Description}</p>
								)}
							</div>

							{/* Row — Email + Frequency */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
								<div>
									<label
										className="block text-sm font-medium mb-2"
										style={{ color: theme.colors.textPrimary }}
									>
										Email Address<span style={{ color: "#e53e3e" }}> *</span>
									</label>
									<input
										{...elementProps("Report_EnterYourEmail_Input")}
										type="email"
										name="EmailId"
										value={values.EmailId}
										onChange={handleChange}
										onBlur={handleBlur}
										placeholder="Enter your email"
										className="w-full px-4 py-3 text-sm outline-none border-0 placeholder:opacity-50"
										style={{
											...inputBase,
											boxShadow: touched.EmailId && errors.EmailId ? "0 0 0 2px #e53e3e" : undefined,
										}}
									/>
									{touched.EmailId && errors.EmailId && (
										<p className="text-xs mt-1 text-red-500">{errors.EmailId}</p>
									)}
								</div>

								<div>
									<label
										className="block text-sm font-medium mb-2"
										style={{ color: theme.colors.textPrimary }}
									>
										Frequency of Issue
									</label>
									<div
										className="flex flex-wrap gap-1 sm:gap-1.5 p-1.5 rounded-xl"
										style={{ backgroundColor: theme.colors.card1 }}
									>
										{frequencyOptions.map((opt) => {
											const active = frequencyIndex === opt.id;
											return (
												<button
													{...elementProps("Report_Button_Button")}
													key={opt.id}
													type="button"
													onClick={() => setFrequencyIndex(opt.id)}
													className="flex-1 min-w-[calc(50%-4px)] sm:min-w-0 sm:flex-1 py-2.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-semibold tracking-wide transition-colors"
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
								</div>
							</div>

							{/* Row — Date + Upload */}
							<div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 items-start">
								<div>
									<label
										className="block text-sm font-medium mb-2"
										style={{ color: theme.colors.textPrimary }}
									>
										Date Observed (Optional)
									</label>
									<input
										{...elementProps("Report_Date_Input")}
										type="date"
										name="issueObservedDate"
										value={values.issueObservedDate}
										max={new Date().toISOString().split("T")[0]}
										onChange={handleChange}
										onBlur={handleBlur}
										className="w-full px-4 py-3 text-sm outline-none border-0 [color-scheme:dark] sm:[color-scheme:inherit]"
										style={inputBase}
									/>
								</div>

								<div>
									<label
										className="block text-sm font-medium mb-2"
										style={{ color: theme.colors.textPrimary }}
									>
										Upload Screenshots (Optional)
									</label>
									<button
										{...elementProps("Report_Button_Button")}
										type="button"
										onClick={() => fileInputRef.current?.click()}
										className="w-full rounded-xl border-2 border-dashed px-4 py-8 text-center transition hover:opacity-95"
										style={{
											borderColor: theme.colors.primaryBrand,
											backgroundColor: theme.colors.card1,
										}}
									>
										<FaImage
											className="mx-auto mb-2 opacity-70"
											style={{ color: theme.colors.primaryBrand }}
										/>
										<p className="text-sm font-medium" style={{ color: theme.colors.textPrimary }}>
											Add Screenshot
										</p>
										<p className="text-xs mt-1 opacity-70" style={{ color: theme.colors.textSecondary }}>
											Up to {MAX_IMAGES} images (max 1 MB each)
										</p>
									</button>
									<input
										{...elementProps("Report_File_Input")}
										ref={fileInputRef}
										type="file"
										accept="image/jpeg,image/png,image/webp,image/gif"
										multiple
										className="hidden"
										onChange={onFilesPicked}
									/>
									{images.length > 0 && (
										<ul className="mt-3 space-y-2">
											{images.map((file, idx) => (
												<li
													key={`${file.name}-${idx}`}
													className="flex items-center justify-between gap-2 text-xs rounded-lg px-3 py-2"
													style={{ backgroundColor: theme.colors.card1 }}
												>
													<span className="truncate" style={{ color: theme.colors.textPrimary }}>
														{file.name}
													</span>
													<button
														{...elementProps("Report_Button_Button")}
														type="button"
														onClick={() => removeImageAt(idx)}
														className="shrink-0 text-red-500 font-semibold px-2"
													>
														Remove
													</button>
												</li>
											))}
										</ul>
									)}
								</div>
							</div>

							{/* Submit */}
							<div className="flex flex-col sm:flex-row sm:justify-end pt-2">
								<button
									{...elementProps("Report_Submit_Button")}
									type="submit"
									disabled={submitting}
									className="w-full sm:w-auto min-w-[200px] py-3.5 px-10 rounded-full font-bold text-sm tracking-[0.12em] uppercase disabled:opacity-60"
									style={{
										backgroundColor: theme.colors.primaryBrand,
										color: theme.colors.textButton,
									}}
								>
									{submitting ? `Uploading… ${uploadPct}%` : "Submit"}
								</button>
							</div>
						</form>
					)}
				</Formik>
			</motion.div>
		</div>
	);
}
