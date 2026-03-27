import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── Theme tokens (mirrors RN theme.colors) ─────────────── */
const T = {
	bg: "#f2ede6",
	card: "#ffffff",
	cardInner: "#faf8f5",
	primary: "#b07d4a",
	primaryLight: "#f5ede2",
	textPrimary: "#1e1a15",
	textSecondary: "#7a6a56",
	divider: "#ede8e0",
	red: "#d94141",
	redLight: "#fdf0f0",
	avatarFrom: "#c4976a",
	avatarTo: "#a97c50",
};

/* ─── API helpers ────────────────────────────────────────── */
const BASE =
	typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE
		? import.meta.env.VITE_API_BASE
		: "";

const API = {
	getProfile: () => fetch(`${BASE}/users/profile`, { credentials: "include" }),
	updateProfile: (fd) =>
		fetch(`${BASE}/users/user-info-update`, { method: "PUT", credentials: "include", body: fd }),
	changePassword: (d) =>
		fetch(`${BASE}/users/change-password`, {
			method: "PATCH",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(d),
		}),
	deleteAccount: () =>
		fetch(`${BASE}/users/account-delete`, { method: "DELETE", credentials: "include" }),
	getSessions: () => fetch(`${BASE}/users/active-sessions`, { credentials: "include" }),
	revokeSession: (id) =>
		fetch(`${BASE}/users/active-sessions/${id}`, { method: "DELETE", credentials: "include" }),
	getContact: () => fetch(`${BASE}/users/contact-information`, { credentials: "include" }),
	updateContact: (d) =>
		fetch(`${BASE}/users/contact-information`, {
			method: "PUT",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(d),
		}),
};

async function callApi(fn, ...args) {
	try {
		const res = await fn(...args);
		const data = await res.json().catch(() => ({}));
		return { ok: res.ok, status: res.status, data };
	} catch (err) {
		return { ok: false, status: 0, data: {}, error: err?.message };
	}
}

/* ─── SVG Glyphs ─────────────────────────────────────────── */
const G = { fill: "none", xmlns: "http://www.w3.org/2000/svg" };

const UserIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.5" />
		<path
			d="M3.5 17c0-3.59 2.91-6.5 6.5-6.5s6.5 2.91 6.5 6.5"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
		/>
	</svg>
);
const CalendarIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<rect
			x="2.5"
			y="4"
			width="15"
			height="13"
			rx="1.5"
			stroke="currentColor"
			strokeWidth="1.5"
		/>
		<path d="M2.5 8h15" stroke="currentColor" strokeWidth="1.5" />
		<path d="M7 2.5v3M13 2.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
	</svg>
);
const GenderIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<circle cx="9" cy="11" r="4.5" stroke="currentColor" strokeWidth="1.5" />
		<path
			d="M12.5 7.5L17 3m0 0h-3.5M17 3v3.5"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path d="M9 15.5v2M7 17.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
	</svg>
);
const MonitorIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<rect x="2" y="3" width="16" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
		<path d="M10 14v3M7 17h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
		<circle cx="10" cy="8.5" r="1.5" fill="currentColor" />
	</svg>
);
const ContactIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<rect
			x="2.5"
			y="5"
			width="15"
			height="11"
			rx="1.5"
			stroke="currentColor"
			strokeWidth="1.5"
		/>
		<path d="M2.5 7L10 12l7.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
	</svg>
);
const LockIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<rect x="4.5" y="9" width="11" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
		<path
			d="M7 9V6.5a3 3 0 0 1 6 0V9"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
		/>
	</svg>
);
const ChevronRight = () => (
	<svg {...G} width={16} height={16} viewBox="0 0 20 20">
		<path
			d="M8 5l5 5-5 5"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const PencilIcon = () => (
	<svg {...G} width={11} height={11} viewBox="0 0 20 20">
		<path
			d="M14.5 2.5l3 3L6 17H3v-3L14.5 2.5Z"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinejoin="round"
		/>
	</svg>
);
const TrashIcon = () => (
	<svg {...G} width={16} height={16} viewBox="0 0 20 20">
		<path
			d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const BackIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<path
			d="M12 5l-5 5 5 5"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const CloseIcon = () => (
	<svg {...G} width={16} height={16} viewBox="0 0 20 20">
		<path
			d="M5 5l10 10M15 5L5 15"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
		/>
	</svg>
);
const CheckIcon = () => (
	<svg {...G} width={13} height={13} viewBox="0 0 20 20">
		<path
			d="M4 10l5 5 7-8"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const LogoutIcon = () => (
	<svg {...G} width={14} height={14} viewBox="0 0 20 20">
		<path
			d="M8 3H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M13 7l4 3-4 3M7 10h10"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
const PhoneIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<path
			d="M5.5 3h3l1.5 3.5-1.7 1.2A9 9 0 0 0 13.3 11.7L14.5 10l3.5 1.5v3A1.5 1.5 0 0 1 16.5 16C8.5 16 4 11.5 4 3.5A1.5 1.5 0 0 1 5.5 3Z"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinejoin="round"
		/>
	</svg>
);
const MailIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<rect
			x="2.5"
			y="5"
			width="15"
			height="11"
			rx="1.5"
			stroke="currentColor"
			strokeWidth="1.5"
		/>
		<path d="M2.5 7L10 12l7.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
	</svg>
);
const LocationIcon = () => (
	<svg {...G} width={18} height={18} viewBox="0 0 20 20">
		<path
			d="M10 2a6 6 0 0 1 6 6c0 4-6 10-6 10S4 12 4 8a6 6 0 0 1 6-6Z"
			stroke="currentColor"
			strokeWidth="1.5"
		/>
		<circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
	</svg>
);
const SpinnerIcon = () => (
	<svg width={18} height={18} viewBox="0 0 24 24" fill="none">
		<circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity={0.2} />
		<path
			d="M12 2a10 10 0 0 1 10 10"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
		>
			<animateTransform
				attributeName="transform"
				type="rotate"
				from="0 12 12"
				to="360 12 12"
				dur=".7s"
				repeatCount="indefinite"
			/>
		</path>
	</svg>
);

const EyeIcon = ({ open }) =>
	open ? (
		<svg {...G} width={15} height={15} viewBox="0 0 20 20">
			<path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z" stroke="currentColor" strokeWidth="1.5" />
			<circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
		</svg>
	) : (
		<svg {...G} width={15} height={15} viewBox="0 0 20 20">
			<path
				d="M3 3l14 14M12.5 12.5A2.5 2.5 0 0 1 7.5 7.5M5.5 5.5C3.5 7 2 10 2 10s3 6 8 6c1.8 0 3.4-.6 4.7-1.5M8.5 4.1A7 7 0 0 1 10 4c5 0 8 6 8 6a14.3 14.3 0 0 1-2 3"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);

/* ─── Slide animation ────────────────────────────────────── */
const slideVariants = {
	enter: (dir) => ({ opacity: 0, x: dir > 0 ? "100%" : "-100%" }),
	center: { opacity: 1, x: "0%", transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
	exit: (dir) => ({
		opacity: 0,
		x: dir < 0 ? "100%" : "-100%",
		transition: { duration: 0.3, ease: [0.55, 0, 0.25, 1] },
	}),
};
const fadeUp = (delay = 0) => ({
	initial: { opacity: 0, y: 14 },
	animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay } },
});
const stagger = (i) => ({
	initial: { opacity: 0, y: 10 },
	animate: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.08 },
	},
});

/* ─── Toast ──────────────────────────────────────────────── */
function Toast({ msg, type, onDone }) {
	useEffect(() => {
		if (msg) {
			const t = setTimeout(onDone, 2800);
			return () => clearTimeout(t);
		}
	}, [msg]);
	return (
		<AnimatePresence>
			{msg && (
				<motion.div
					initial={{ opacity: 0, y: -14 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -14 }}
					className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl text-[12px] font-semibold shadow-lg text-white"
					style={{
						background: type === "error" ? T.red : "#3a7d44",
						whiteSpace: "nowrap",
						maxWidth: "86%",
					}}
				>
					{msg}
				</motion.div>
			)}
		</AnimatePresence>
	);
}

/* ─── Atoms ──────────────────────────────────────────────── */
function Btn({ children, onClick, loading, danger, outline, full, small }) {
	return (
		<motion.button
			whileTap={{ scale: 0.96 }}
			type="button"
			onClick={onClick}
			disabled={loading}
			className={`flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors ${full ? "w-full" : ""} ${small ? "px-3 py-1.5 text-[11.5px]" : "px-4 py-2.5 text-[13px]"}`}
			style={{
				background: outline ? "transparent" : danger ? T.red : T.primary,
				color: outline ? (danger ? T.red : T.primary) : "#fff",
				border: `1.5px solid ${outline ? (danger ? T.red : T.primary) : "transparent"}`,
				opacity: loading ? 0.7 : 1,
				fontFamily: "inherit",
			}}
		>
			{loading ? <SpinnerIcon /> : children}
		</motion.button>
	);
}

function PasswordField({ label, value, onChange, placeholder }) {
	const [show, setShow] = useState(false);
	return (
		<div className="flex flex-col gap-1">
			<label className="text-[11px] font-medium" style={{ color: T.textSecondary }}>
				{label}
			</label>
			<div className="relative">
				<input
					type={show ? "text" : "password"}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					placeholder={placeholder}
					className="w-full rounded-xl px-3 py-2.5 text-[13px] pr-9 outline-none"
					style={{
						background: T.cardInner,
						border: `1.5px solid ${T.divider}`,
						color: T.textPrimary,
						fontFamily: "inherit",
					}}
				/>
				<button
					type="button"
					onClick={() => setShow((s) => !s)}
					className="absolute right-3 top-1/2 -translate-y-1/2"
					style={{ color: T.textSecondary }}
				>
					<EyeIcon open={show} />
				</button>
			</div>
		</div>
	);
}

function FieldInput({ label, value, onChange, placeholder, type = "text" }) {
	return (
		<div className="flex flex-col gap-1">
			<label className="text-[11px] font-medium" style={{ color: T.textSecondary }}>
				{label}
			</label>
			<input
				type={type}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				className="w-full rounded-xl px-3 py-2.5 text-[13px] outline-none"
				style={{
					background: T.cardInner,
					border: `1.5px solid ${T.divider}`,
					color: T.textPrimary,
					fontFamily: "inherit",
				}}
			/>
		</div>
	);
}

function ConfirmDialog({ title, message, desc, onConfirm, onCancel, loading }) {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="absolute inset-0 z-40 flex items-end"
			style={{ background: "rgba(0,0,0,0.38)", backdropFilter: "blur(3px)" }}
		>
			<motion.div
				initial={{ y: 80 }}
				animate={{ y: 0 }}
				exit={{ y: 80 }}
				transition={{ type: "spring", damping: 26, stiffness: 280 }}
				className="w-full rounded-t-3xl p-6 space-y-3"
				style={{ background: T.card }}
			>
				<h3
					className="text-[16px] font-bold"
					style={{ color: T.textPrimary, fontFamily: "'Georgia', serif" }}
				>
					{title}
				</h3>
				<p className="text-[13px] leading-relaxed" style={{ color: T.textSecondary }}>
					{message}
				</p>
				{desc && (
					<p
						className="text-[12px] leading-relaxed"
						style={{ color: T.textSecondary, opacity: 0.75 }}
					>
						{desc}
					</p>
				)}
				<div className="flex gap-2 pt-1">
					<Btn outline full onClick={onCancel}>
						Cancel
					</Btn>
					<Btn full danger loading={loading} onClick={onConfirm}>
						Confirm Delete
					</Btn>
				</div>
			</motion.div>
		</motion.div>
	);
}

/* ─── Info rows ──────────────────────────────────────────── */
function InfoRow({ icon, label, value }) {
	return (
		<div className="flex items-center gap-3 py-3">
			<span className="flex-shrink-0" style={{ color: T.primary }}>
				{icon}
			</span>
			<p className="text-[13.5px] font-medium flex-1" style={{ color: T.textPrimary }}>
				{value || "—"}
			</p>
		</div>
	);
}
function InfoRowSplit({ icon, label, value }) {
	return (
		<div className="flex items-center justify-between py-3">
			<div className="flex items-center gap-3">
				<span className="flex-shrink-0" style={{ color: T.primary }}>
					{icon}
				</span>
				<p className="text-[13.5px] font-medium" style={{ color: T.textPrimary }}>
					{label}
				</p>
			</div>
			<p className="text-[13px]" style={{ color: T.textSecondary }}>
				{value || "—"}
			</p>
		</div>
	);
}
function NavRow({ icon, label, onPress, index, danger }) {
	return (
		<motion.button
			initial={{ opacity: 0, x: -8 }}
			animate={{ opacity: 1, x: 0, transition: { delay: 0.1 + index * 0.07, duration: 0.32 } }}
			whileTap={{ scale: 0.97, opacity: 0.82 }}
			type="button"
			onClick={onPress}
			className="w-full flex items-center gap-3 py-3 rounded-lg text-left"
		>
			<span className="flex-shrink-0" style={{ color: danger ? T.red : T.primary }}>
				{icon}
			</span>
			<span
				className="flex-1 text-[13.5px] font-medium"
				style={{ color: danger ? T.red : T.textPrimary }}
			>
				{label}
			</span>
			{!danger && (
				<span style={{ color: T.divider }}>
					<ChevronRight />
				</span>
			)}
		</motion.button>
	);
}

/* ─── Active Sessions panel ──────────────────────────────── */
function ActiveSessionsPanel() {
	const [sessions, setSessions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [revoking, setRevoking] = useState(null);
	const [toast, setToast] = useState({ msg: "", type: "success" });
	const showToast = (msg, type = "success") => setToast({ msg, type });

	useEffect(() => {
		(async () => {
			const r = await callApi(API.getSessions);
			const list = r.data?.sessions ?? r.data;
			if (r.ok && Array.isArray(list)) setSessions(list);
			else
				setSessions([
					{
						id: "1",
						device: "Chrome on macOS",
						location: "Chennai, IN",
						lastActive: "Now",
						current: true,
					},
					{
						id: "2",
						device: "Safari on iPhone",
						location: "Chennai, IN",
						lastActive: "2h ago",
						current: false,
					},
				]);
			setLoading(false);
		})();
	}, []);

	const revokeSession = async (id) => {
		setRevoking(id);
		const r = await callApi(API.revokeSession, id);
		if (r.ok) {
			setSessions((s) => s.filter((x) => x.id !== id));
			showToast("Session revoked");
		} else showToast("Failed to revoke", "error");
		setRevoking(null);
	};

	return (
		<div className="space-y-3 relative">
			<Toast msg={toast.msg} type={toast.type} onDone={() => setToast({ msg: "" })} />
			{loading ? (
				<div className="flex justify-center py-10" style={{ color: T.primary }}>
					<SpinnerIcon />
				</div>
			) : (
				sessions.map((s, i) => (
					<motion.div
						key={s.id}
						{...stagger(i)}
						className="rounded-2xl p-4 flex items-start gap-3"
						style={{
							background: s.current ? T.primaryLight : T.card,
							border: `1.5px solid ${s.current ? T.primary + "40" : T.divider}`,
						}}
					>
						<div className="mt-0.5 flex-shrink-0" style={{ color: T.primary }}>
							<MonitorIcon />
						</div>
						<div className="flex-1 min-w-0">
							<p className="text-[13px] font-semibold truncate" style={{ color: T.textPrimary }}>
								{s.device}
							</p>
							<p className="text-[11px] mt-0.5" style={{ color: T.textSecondary }}>
								{s.location} · {s.lastActive}
							</p>
							{s.current && (
								<span
									className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
									style={{ background: T.primary + "22", color: T.primary }}
								>
									<CheckIcon /> Current
								</span>
							)}
						</div>
						{!s.current && (
							<Btn
								small
								danger
								outline
								onClick={() => revokeSession(s.id)}
								loading={revoking === s.id}
							>
								<LogoutIcon />
							</Btn>
						)}
					</motion.div>
				))
			)}
		</div>
	);
}

/* ─── Contact panel ──────────────────────────────────────── */
function ContactPanel() {
	const [data, setData] = useState({ email: "", phone: "", address: "" });
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [toast, setToast] = useState({ msg: "", type: "success" });
	const showToast = (msg, type = "success") => setToast({ msg, type });

	useEffect(() => {
		(async () => {
			const r = await callApi(API.getContact);
			const ct = r.data?.contact ?? r.data;
			if (r.ok && ct?.email) setData(ct);
			else
				setData({
					email: "ms@example.com",
					phone: "+91 98765 43210",
					address: "Chennai, Tamil Nadu",
				});
			setLoading(false);
		})();
	}, []);

	const save = async () => {
		setSaving(true);
		const r = await callApi(API.updateContact, data);
		showToast(
			r.ok ? (r.data?.message ?? "Contact updated") : (r.data?.message ?? "Update failed"),
			r.ok ? "success" : "error",
		);
		setSaving(false);
	};

	const fields = [
		{
			icon: <MailIcon />,
			label: "Email Address",
			key: "email",
			type: "email",
			placeholder: "your@email.com",
		},
		{
			icon: <PhoneIcon />,
			label: "Phone Number",
			key: "phone",
			type: "tel",
			placeholder: "+91 XXXXX XXXXX",
		},
		{
			icon: <LocationIcon />,
			label: "Address",
			key: "address",
			type: "text",
			placeholder: "City, State",
		},
	];

	return (
		<div className="space-y-4 relative">
			<Toast msg={toast.msg} type={toast.type} onDone={() => setToast({ msg: "" })} />
			{loading ? (
				<div className="flex justify-center py-10" style={{ color: T.primary }}>
					<SpinnerIcon />
				</div>
			) : (
				<>
					<div className="rounded-2xl p-4 space-y-4" style={{ background: T.card }}>
						{fields.map(({ icon, label, key, type, placeholder }, i) => (
							<motion.div key={key} {...stagger(i)}>
								<div className="flex items-center gap-2 mb-1">
									<span style={{ color: T.primary }}>{icon}</span>
									<label className="text-[11px] font-medium" style={{ color: T.textSecondary }}>
										{label}
									</label>
								</div>
								<input
									type={type}
									value={data[key] ?? ""}
									onChange={(e) => setData((d) => ({ ...d, [key]: e.target.value }))}
									placeholder={placeholder}
									className="w-full rounded-xl px-3 py-2.5 text-[13px] outline-none"
									style={{
										background: T.cardInner,
										border: `1.5px solid ${T.divider}`,
										color: T.textPrimary,
										fontFamily: "inherit",
									}}
								/>
							</motion.div>
						))}
					</div>
					<Btn full loading={saving} onClick={save}>
						Save Changes
					</Btn>
				</>
			)}
		</div>
	);
}

/* ─── Change password panel ──────────────────────────────── */
function ChangePasswordPanel() {
	const [form, setForm] = useState({ current: "", next: "", confirm: "" });
	const [loading, setLoading] = useState(false);
	const [toast, setToast] = useState({ msg: "", type: "success" });
	const showToast = (msg, type = "success") => setToast({ msg, type });
	const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

	const submit = async () => {
		if (!form.current || !form.next) return showToast("All fields are required", "error");
		if (form.next !== form.confirm) return showToast("Passwords do not match", "error");
		if (form.next.length < 8) return showToast("Min 8 characters required", "error");
		setLoading(true);
		const r = await callApi(API.changePassword, {
			old_password: form.current,
			new_password: form.next,
		});
		showToast(
			r.ok ? (r.data?.message ?? "Password updated!") : (r.data?.message ?? "Failed to update"),
			r.ok ? "success" : "error",
		);
		if (r.ok) setForm({ current: "", next: "", confirm: "" });
		setLoading(false);
	};

	return (
		<div className="space-y-4 relative">
			<Toast msg={toast.msg} type={toast.type} onDone={() => setToast({ msg: "" })} />
			<p className="text-[12.5px] leading-relaxed" style={{ color: T.textSecondary }}>
				Choose a strong password with at least 8 characters.
			</p>
			<div className="rounded-2xl p-4 space-y-4" style={{ background: T.card }}>
				<PasswordField
					label="Current Password"
					value={form.current}
					onChange={set("current")}
					placeholder="Enter current password"
				/>
				<PasswordField
					label="New Password"
					value={form.next}
					onChange={set("next")}
					placeholder="At least 8 characters"
				/>
				<PasswordField
					label="Confirm New Password"
					value={form.confirm}
					onChange={set("confirm")}
					placeholder="Repeat new password"
				/>
			</div>
			<Btn full loading={loading} onClick={submit}>
				Update Password
			</Btn>
		</div>
	);
}

/* ─── Edit Profile Sheet (slides up) ─────────────────────── */
function EditProfileSheet({ profile, onClose, onSaved }) {
	const [form, setForm] = useState({ dob: profile?.dob ?? "", gender: profile?.gender ?? "" });
	const [image, setImage] = useState(null);
	const [preview, setPreview] = useState(profile?.profileImgUrl ?? null);
	const [removeImg, setRemoveImg] = useState(false);
	const [loading, setLoading] = useState(false);
	const [toast, setToast] = useState({ msg: "", type: "success" });
	const fileRef = useRef();

	const handleImage = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setImage(file);
		setRemoveImg(false);
		setPreview(URL.createObjectURL(file));
	};

	const save = async () => {
		setLoading(true);
		const fd = new FormData();
		if (form.dob) fd.append("dob", form.dob);
		if (form.gender) fd.append("gender", form.gender);
		if (image) fd.append("profile_img", image, "profile.jpg");
		if (removeImg) fd.append("is_remove", "true");
		const r = await callApi(API.updateProfile, fd);
		if (r.ok) onSaved(r.data?.user ?? { ...profile, ...form });
		else setToast({ msg: r.data?.message ?? "Update failed", type: "error" });
		setLoading(false);
	};

	const initials = (profile?.username ?? "U")
		.split(" ")
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

	return (
		<motion.div
			initial={{ y: "100%", opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			exit={{ y: "100%", opacity: 0 }}
			transition={{ type: "spring", damping: 28, stiffness: 280 }}
			className="absolute inset-0 z-30 flex flex-col"
			style={{ background: T.bg }}
		>
			<Toast msg={toast.msg} type={toast.type} onDone={() => setToast({ msg: "" })} />
			{/* Header */}
			<div className="flex items-center gap-3 px-5 pt-5 pb-3">
				<motion.button
					whileTap={{ scale: 0.88 }}
					onClick={onClose}
					className="w-8 h-8 rounded-full flex items-center justify-center"
					style={{ background: T.card, border: `1.5px solid ${T.divider}`, color: T.textSecondary }}
				>
					<CloseIcon />
				</motion.button>
				<h2
					className="text-[18px] font-bold"
					style={{ color: T.textPrimary, fontFamily: "'Georgia', serif" }}
				>
					Edit Profile
				</h2>
			</div>
			<div className="flex-1 overflow-y-auto px-5 space-y-4 pb-8">
				{/* Avatar */}
				<div className="flex flex-col items-center pt-3 pb-1">
					<div className="relative">
						<div
							className="w-24 h-24 rounded-full overflow-hidden shadow-md"
							style={{ background: `linear-gradient(135deg,${T.avatarFrom},${T.avatarTo})` }}
						>
							{preview && !removeImg ? (
								<img src={preview} alt="avatar" className="w-full h-full object-cover" />
							) : (
								<div className="w-full h-full flex items-center justify-center">
									<span
										className="text-white font-bold text-3xl"
										style={{ fontFamily: "'Georgia', serif" }}
									>
										{initials}
									</span>
								</div>
							)}
						</div>
						<motion.button
							whileTap={{ scale: 0.85 }}
							onClick={() => fileRef.current?.click()}
							className="absolute bottom-1 right-1 w-7 h-7 rounded-full flex items-center justify-center shadow-md"
							style={{ background: T.primary, color: "#fff" }}
						>
							<PencilIcon />
						</motion.button>
						<input
							ref={fileRef}
							type="file"
							accept="image/*"
							className="hidden"
							onChange={handleImage}
						/>
					</div>
					{(preview || profile?.profileImgUrl) && !removeImg && (
						<button
							className="mt-2 text-[11px] font-medium"
							style={{ color: T.red }}
							onClick={() => {
								setRemoveImg(true);
								setPreview(null);
								setImage(null);
							}}
						>
							Remove photo
						</button>
					)}
				</div>

				{/* Read-only */}
				<div className="rounded-2xl p-4" style={{ background: T.card }}>
					<p
						className="text-[11px] font-semibold uppercase tracking-wider mb-3"
						style={{ color: T.textSecondary }}
					>
						Account
					</p>
					<div className="flex items-center gap-3">
						<span style={{ color: T.primary }}>
							<UserIcon />
						</span>
						<div>
							<p className="text-[10.5px]" style={{ color: T.textSecondary }}>
								Username (read-only)
							</p>
							<p className="text-[13px] font-medium" style={{ color: T.textPrimary }}>
								{profile?.username ?? "—"}
							</p>
						</div>
					</div>
				</div>

				{/* Editable */}
				<div className="rounded-2xl p-4 space-y-4" style={{ background: T.card }}>
					<p
						className="text-[11px] font-semibold uppercase tracking-wider"
						style={{ color: T.textSecondary }}
					>
						Edit Details
					</p>
					<FieldInput
						label="Date of Birth"
						value={form.dob}
						onChange={(v) => setForm((f) => ({ ...f, dob: v }))}
						type="date"
						placeholder=""
					/>
					<div className="flex flex-col gap-1">
						<label className="text-[11px] font-medium" style={{ color: T.textSecondary }}>
							Gender
						</label>
						<div className="flex gap-2">
							{["Male", "Female", "Other"].map((g) => (
								<motion.button
									key={g}
									whileTap={{ scale: 0.93 }}
									type="button"
									onClick={() => setForm((f) => ({ ...f, gender: g }))}
									className="flex-1 py-2 rounded-xl text-[12px] font-medium"
									style={{
										background: form.gender === g ? T.primary : T.cardInner,
										color: form.gender === g ? "#fff" : T.textSecondary,
										border: `1.5px solid ${form.gender === g ? T.primary : T.divider}`,
										fontFamily: "inherit",
									}}
								>
									{g}
								</motion.button>
							))}
						</div>
					</div>
				</div>
				<Btn full loading={loading} onClick={save}>
					Save Changes
				</Btn>
			</div>
		</motion.div>
	);
}

/* ─── Main ProfilePage ───────────────────────────────────── */
export default function ProfilePage() {
	const [view, setView] = useState("home");
	const [dir, setDir] = useState(1);
	const [profile, setProfile] = useState(null);
	const [loadingP, setLoadingP] = useState(true);
	const [editOpen, setEditOpen] = useState(false);
	const [deleteDialog, setDeleteDialog] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [toast, setToast] = useState({ msg: "", type: "success" });
	const showToast = (msg, type = "success") => setToast({ msg, type });

	useEffect(() => {
		(async () => {
			const r = await callApi(API.getProfile);
			const user = r.data?.user ?? r.data;
			if (r.ok && user?.username) setProfile(user);
			else
				setProfile({
					username: "Mohammed Shaan",
					dob: "14 March, 1998",
					gender: "Male",
					profileImgUrl: null,
				});
			setLoadingP(false);
		})();
	}, []);

	const navigate = (target) => {
		setDir(1);
		setView(target);
	};
	const goBack = () => {
		setDir(-1);
		setView("home");
	};

	const handleDelete = async () => {
		setDeleting(true);
		const r = await callApi(API.deleteAccount);
		if (r.ok) showToast("Account deleted. Redirecting…");
		else showToast(r.data?.message ?? "Deletion failed", "error");
		setDeleting(false);
		setDeleteDialog(false);
	};

	const subPanels = {
		sessions: { label: "Active Sessions", component: <ActiveSessionsPanel /> },
		contact: { label: "Contact Information", component: <ContactPanel /> },
		password: { label: "Change Password", component: <ChangePasswordPanel /> },
	};

	const initials = (profile?.username ?? "U")
		.split(" ")
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

	return (
		<div
			className="min-h-screen flex items-center justify-center"
			style={{ background: "#e0d8cd" }}
		>
			{/* Phone frame */}
			<div
				className="relative w-[375px] rounded-[44px] overflow-hidden"
				style={{
					background: T.bg,
					minHeight: 780,
					boxShadow: "0 40px 90px rgba(60,35,10,0.25), 0 2px 8px rgba(0,0,0,0.1)",
				}}
			>
				{/* Global toast */}
				<Toast msg={toast.msg} type={toast.type} onDone={() => setToast({ msg: "" })} />

				{/* Status bar */}
				<div className="flex justify-between items-center px-8 pt-4 pb-1">
					<span className="text-[11px] font-bold" style={{ color: T.textPrimary }}>
						9:41
					</span>
					<div className="flex gap-1.5 items-center">
						{[3, 4, 5].map((h) => (
							<span
								key={h}
								className="rounded-sm"
								style={{ width: 3, height: h, background: T.textPrimary }}
							/>
						))}
						<svg width="14" height="10" viewBox="0 0 24 16" fill="none" className="mx-1">
							<path
								d="M1 6C4.5 2.5 8.5 1 12 1s7.5 1.5 11 5"
								stroke={T.textPrimary}
								strokeWidth="2"
								strokeLinecap="round"
							/>
							<path
								d="M4.5 9.5C6.8 7.2 9.3 6 12 6s5.2 1.2 7.5 3.5"
								stroke={T.textPrimary}
								strokeWidth="2"
								strokeLinecap="round"
							/>
							<path
								d="M8 13c1.1-1.1 2.5-1.8 4-1.8s2.9.7 4 1.8"
								stroke={T.textPrimary}
								strokeWidth="2"
								strokeLinecap="round"
							/>
							<circle cx="12" cy="15" r="1.2" fill={T.textPrimary} />
						</svg>
						<div className="flex items-center">
							<div
								className="w-5 h-2.5 rounded-sm p-px flex"
								style={{ border: `1px solid ${T.textPrimary}` }}
							>
								<div className="rounded-[1px] w-3/4" style={{ background: T.textPrimary }} />
							</div>
						</div>
					</div>
				</div>

				{/* Sliding content */}
				<div className="relative overflow-hidden" style={{ minHeight: 700 }}>
					<AnimatePresence initial={false} custom={dir} mode="wait">
						{/* ── Home ── */}
						{view === "home" ? (
							<motion.div
								key="home"
								variants={slideVariants}
								custom={dir}
								initial="enter"
								animate="center"
								exit="exit"
								className="absolute inset-0 overflow-y-auto pb-10"
							>
								{/* Title */}
								<motion.h1
									{...fadeUp(0)}
									className="text-center pt-5 pb-1 text-[21px] font-bold"
									style={{
										color: T.textPrimary,
										fontFamily: "'Georgia', serif",
										letterSpacing: "-0.3px",
									}}
								>
									Profile
								</motion.h1>

								{/* Avatar */}
								<motion.div
									initial={{ scale: 0.65, opacity: 0 }}
									animate={{
										scale: 1,
										opacity: 1,
										transition: { duration: 0.55, ease: [0.34, 1.56, 0.64, 1], delay: 0.07 },
									}}
									className="flex justify-center mt-4"
								>
									<div className="relative">
										<div
											className="w-[100px] h-[100px] rounded-full overflow-hidden shadow-lg"
											style={{ background: `linear-gradient(135deg,${T.avatarFrom},${T.avatarTo})` }}
										>
											{profile?.profileImgUrl ? (
												<img
													src={profile.profileImgUrl}
													alt="avatar"
													className="w-full h-full object-cover"
												/>
											) : (
												<div className="w-full h-full flex items-center justify-center">
													<span
														className="text-white font-bold text-[30px]"
														style={{ fontFamily: "'Georgia', serif" }}
													>
														{initials}
													</span>
												</div>
											)}
										</div>
										<motion.button
											whileTap={{ scale: 0.84 }}
											onClick={() => setEditOpen(true)}
											className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full flex items-center justify-center shadow-md"
											style={{ background: "#fff", border: `1.5px solid ${T.divider}`, color: T.primary }}
										>
											<PencilIcon />
										</motion.button>
									</div>
								</motion.div>

								{/* Edit link */}
								<motion.div {...fadeUp(0.15)} className="flex justify-end px-6 mt-2 mb-4">
									<button
										onClick={() => setEditOpen(true)}
										className="flex items-center gap-1 text-[12px] font-medium"
										style={{ color: T.textSecondary }}
									>
										<PencilIcon /> Edit
									</button>
								</motion.div>

								{/* Cards */}
								<div className="px-5 space-y-3">
									{/* Personal Information */}
									<motion.div
										initial={{ opacity: 0, y: 14, scale: 0.98 }}
										animate={{
											opacity: 1,
											y: 0,
											scale: 1,
											transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.2 },
										}}
										className="rounded-2xl p-4 shadow-sm"
										style={{ background: T.card }}
									>
										<h2 className="text-[13.5px] font-semibold mb-0.5" style={{ color: T.textPrimary }}>
											Personal Information
										</h2>
										{loadingP ? (
											<div className="flex justify-center py-4" style={{ color: T.primary }}>
												<SpinnerIcon />
											</div>
										) : (
											<div className="divide-y" style={{ borderColor: T.divider }}>
												<InfoRow icon={<UserIcon />} label="User Name" value={profile?.username} />
												<InfoRowSplit icon={<CalendarIcon />} label="DOB" value={profile?.dob} />
												<InfoRowSplit icon={<GenderIcon />} label="Gender" value={profile?.gender} />
											</div>
										)}
									</motion.div>

									{/* Security & Sessions */}
									<motion.div
										initial={{ opacity: 0, y: 14, scale: 0.98 }}
										animate={{
											opacity: 1,
											y: 0,
											scale: 1,
											transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.3 },
										}}
										className="rounded-2xl p-4 shadow-sm"
										style={{ background: T.card }}
									>
										<h2 className="text-[13.5px] font-semibold mb-0.5" style={{ color: T.textPrimary }}>
											Security & Sessions
										</h2>
										<div className="divide-y" style={{ borderColor: T.divider }}>
											<NavRow
												icon={<MonitorIcon />}
												label="Active Sessions"
												index={0}
												onPress={() => navigate("sessions")}
											/>
											<NavRow
												icon={<ContactIcon />}
												label="Contact Information"
												index={1}
												onPress={() => navigate("contact")}
											/>
											<NavRow
												icon={<LockIcon />}
												label="Change password"
												index={2}
												onPress={() => navigate("password")}
											/>
										</div>
									</motion.div>

									{/* Delete account */}
									<motion.div
										initial={{ opacity: 0 }}
										animate={{ opacity: 1, transition: { delay: 0.42 } }}
										className="rounded-2xl px-4 shadow-sm"
										style={{ background: T.card }}
									>
										<NavRow
											icon={<TrashIcon />}
											label="Delete account"
											index={0}
											danger
											onPress={() => setDeleteDialog(true)}
										/>
									</motion.div>
								</div>
							</motion.div>
						) : (
							/* ── Sub-panel ── */
							<motion.div
								key={view}
								variants={slideVariants}
								custom={dir}
								initial="enter"
								animate="center"
								exit="exit"
								className="absolute inset-0 overflow-y-auto pb-10"
							>
								<div className="flex items-center gap-3 px-5 pt-5 pb-4">
									<motion.button
										whileTap={{ scale: 0.88 }}
										onClick={goBack}
										className="w-9 h-9 rounded-full flex items-center justify-center"
										style={{
											background: T.card,
											border: `1.5px solid ${T.divider}`,
											color: T.textSecondary,
										}}
									>
										<BackIcon />
									</motion.button>
									<h2
										className="text-[18px] font-bold"
										style={{ color: T.textPrimary, fontFamily: "'Georgia', serif" }}
									>
										{subPanels[view]?.label}
									</h2>
								</div>
								<div className="px-5">{subPanels[view]?.component}</div>
							</motion.div>
						)}
					</AnimatePresence>

					{/* Edit Profile sheet */}
					<AnimatePresence>
						{editOpen && (
							<EditProfileSheet
								profile={profile}
								onClose={() => setEditOpen(false)}
								onSaved={(updated) => {
									setProfile((p) => ({ ...p, ...updated }));
									setEditOpen(false);
									showToast("Profile updated successfully");
								}}
							/>
						)}
					</AnimatePresence>

					{/* Delete confirm dialog */}
					<AnimatePresence>
						{deleteDialog && (
							<ConfirmDialog
								title="Confirm Account Deletion"
								message="Are you sure you want to delete your account?"
								desc="This is permanent and cannot be undone. All your data will be removed."
								onConfirm={handleDelete}
								onCancel={() => setDeleteDialog(false)}
								loading={deleting}
							/>
						)}
					</AnimatePresence>
				</div>

				{/* Home indicator */}
				<div className="flex justify-center py-3">
					<div
						className="w-28 h-[4px] rounded-full"
						style={{ background: T.textPrimary, opacity: 0.12 }}
					/>
				</div>
			</div>
		</div>
	);
}
