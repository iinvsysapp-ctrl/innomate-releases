import { useTheme } from "@innomate/theme";
import {
	apiService,
	appEventEmitter,
	FirmwareUptoDateSVG,
	socketioEmit_Events,
} from "@packages/shared";
import { useEffect, useState, useCallback, useRef } from "react";
import { useSelector } from "react-redux";

// ─── Constants ────────────────────────────────────────────────────────────────
const GOLD = "#C9A35F";
const GREEN = "#22c55e";
const RED = "#ef4444";
const BLUE = "#3b82f6";
const ORANGE = "#F59E0B";
const PAGE_LIMIT = 20;

// ─── Inject styles once ───────────────────────────────────────────────────────
if (typeof document !== "undefined" && !document.getElementById("__fw_styles__")) {
	const s = document.createElement("style");
	s.id = "__fw_styles__";
	s.textContent = `
    @keyframes fw-pulse   { 0%,100%{opacity:1} 50%{opacity:.35} }
    @keyframes fw-spin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes fw-shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    .fw-stat-card:hover   { box-shadow:0 4px 20px rgba(0,0,0,.1); transform:translateY(-1px); transition:all .15s ease; }
    .fw-device-card:hover { box-shadow:0 4px 16px rgba(0,0,0,.08); transform:translateY(-1px); transition:all .15s ease; }
  `;
	document.head.appendChild(s);
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconWifiOn = (props) => (
	<svg width="98" height="98" viewBox="0 0 98 98" fill="none">
		<rect width="98" height="98" rx="49" fill={props?.color || "#F0FDF4"} />
		<path
			d="M45.5979 64.8607C44.6715 63.9344 44.2083 62.8003 44.2083 61.4587C44.2083 60.117 44.6715 58.983 45.5979 58.0566C46.5243 57.1302 47.6583 56.667 49 56.667C50.3417 56.667 51.4757 57.1302 52.4021 58.0566C53.3285 58.983 53.7917 60.117 53.7917 61.4587C53.7917 62.8003 53.3285 63.9344 52.4021 64.8607C51.4757 65.7871 50.3417 66.2503 49 66.2503C47.6583 66.2503 46.5243 65.7871 45.5979 64.8607ZM38.1708 55.4212L34.1458 51.3003C36.0306 49.4156 38.243 47.9225 40.7832 46.8211C43.3235 45.7196 46.0624 45.1683 49 45.167C51.9376 45.1657 54.6772 45.7247 57.2187 46.8441C59.7602 47.9634 61.972 49.4808 63.8542 51.3962L59.8292 55.4212C58.4236 54.0156 56.7944 52.9135 54.9417 52.1149C53.0889 51.3163 51.1083 50.917 49 50.917C46.8917 50.917 44.9111 51.3163 43.0583 52.1149C41.2056 52.9135 39.5764 54.0156 38.1708 55.4212ZM30.025 47.2753L26 43.2503C28.9389 40.2475 32.3729 37.8996 36.3021 36.2066C40.2312 34.5135 44.4639 33.667 49 33.667C53.5361 33.667 57.7687 34.5135 61.6979 36.2066C65.6271 37.8996 69.0611 40.2475 72 43.2503L67.975 47.2753C65.5153 44.8156 62.6646 42.8913 59.4228 41.5023C56.1811 40.1134 52.7068 39.4183 49 39.417C45.2932 39.4157 41.8195 40.1108 38.5791 41.5023C35.3386 42.8938 32.4873 44.8182 30.025 47.2753Z"
			fill={"#4CAF50"}
		/>
	</svg>
);

const IconWifiOff = (props) => (
	<svg width="98" height="98" viewBox="0 0 98 98" fill="none">
		<rect width="98" height="98" rx="49" fill={props?.color || "#FEF2F2"} />
		<path
			d="M64.5 70.1996L45.7 51.2996C44.1333 51.6663 42.6753 52.2163 41.326 52.9496C39.9767 53.6829 38.768 54.5996 37.7 55.6996L33.5 51.3996C34.5667 50.3329 35.7167 49.3996 36.95 48.5996C38.1833 47.7996 39.5 47.0996 40.9 46.4996L36.4 41.9996C35.0333 42.6996 33.758 43.4749 32.574 44.3256C31.39 45.1763 30.2653 46.1343 29.2 47.1996L25 42.8996C26.0667 41.8329 27.1753 40.8749 28.326 40.0256C29.4767 39.1763 30.7013 38.3676 32 37.5996L27.8 33.3996L30.6 30.5996L67.4 67.3996L64.5 70.1996ZM45.45 65.5256C44.4833 64.5416 44 63.3663 44 61.9996C44 60.5996 44.4833 59.4163 45.45 58.4496C46.4167 57.4829 47.6 56.9996 49 56.9996C50.4 56.9996 51.5833 57.4829 52.55 58.4496C53.5167 59.4163 54 60.5996 54 61.9996C54 63.3663 53.5167 64.5416 52.55 65.5256C51.5833 66.5096 50.4 67.0009 49 66.9996C47.6 66.9983 46.4167 66.5069 45.45 65.5256ZM60.8 55.0996L59.35 53.6496L57.9 52.1996L50.7 44.9996C53.4 45.2663 55.9253 45.9496 58.276 47.0496C60.6267 48.1496 62.7013 49.5996 64.5 51.3996L60.8 55.0996ZM68.8 47.1996C66.2333 44.6329 63.2587 42.6249 59.876 41.1756C56.4933 39.7263 52.868 39.0009 49 38.9996C48.3 38.9996 47.6253 39.0249 46.976 39.0756C46.3267 39.1263 45.668 39.2009 45 39.2996L39.9 34.1996C41.3667 33.7996 42.8587 33.4996 44.376 33.2996C45.8933 33.0996 47.4347 32.9996 49 32.9996C53.7333 32.9996 58.15 33.8829 62.25 35.6496C66.35 37.4163 69.9333 39.8329 73 42.8996L68.8 47.1996Z"
			fill={"#D92D20"}
		/>
	</svg>
);

const IconDownload = () => (
	<svg width="26" height="36" viewBox="0 0 26 36" fill="none">
		<path
			d="M3.46667 36C2.51333 36 1.69722 35.6795 1.01833 35.0386C0.339444 34.3977 0 33.6273 0 32.7273V3.27273C0 2.37273 0.339444 1.60227 1.01833 0.961364C1.69722 0.320454 2.51333 0 3.46667 0H20.8C21.7533 0 22.5694 0.320454 23.2483 0.961364C23.9272 1.60227 24.2667 2.37273 24.2667 3.27273V8.34545C24.7867 8.53636 25.2056 8.83636 25.5233 9.24545C25.8411 9.65455 26 10.1182 26 10.6364V13.9091C26 14.4273 25.8411 14.8909 25.5233 15.3C25.2056 15.7091 24.7867 16.0091 24.2667 16.2V32.7273C24.2667 33.6273 23.9272 34.3977 23.2483 35.0386C22.5694 35.6795 21.7533 36 20.8 36H3.46667ZM3.46667 32.7273H20.8V3.27273H3.46667V32.7273ZM12.1333 24.5455L19.0667 18L16.64 15.7091L13.8667 18.2455V11.4545H10.4V18.2455L7.62667 15.7091L5.2 18L12.1333 24.5455Z"
			fill={GOLD}
		/>
	</svg>
);

const IconDevice = () => (
	<svg
		width="42"
		height="42"
		viewBox="0 0 72 72"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<rect width="72" height="72" rx="36" fill="#F5EFE6" />
		<path
			d="M43.915 23.3306C44.714 23.3303 45.4834 23.632 46.0692 24.1753C46.655 24.7185 47.0139 25.4631 47.0738 26.2597L47.0817 26.4972V29.6639H48.665C49.464 29.6636 50.2334 29.9654 50.8192 30.5086C51.405 31.0518 51.7639 31.7964 51.8238 32.5931L51.8317 32.8306V47.0806C51.832 47.8795 51.5302 48.649 50.987 49.2348C50.4438 49.8206 49.6992 50.1794 48.9025 50.2393L48.665 50.2472H42.3317C41.8185 50.2471 41.3129 50.1223 40.8587 49.8834C40.4044 49.6445 40.015 49.2988 39.724 48.8761L39.5894 48.6639H23.3317C22.5328 48.6642 21.7633 48.3624 21.1775 47.8192C20.5917 47.276 20.2329 46.5314 20.173 45.7347L20.165 45.4972V26.4972C20.1648 25.6983 20.4665 24.9288 21.0097 24.343C21.553 23.7572 22.2975 23.3984 23.0942 23.3385L23.3317 23.3306H43.915ZM48.665 32.8306H42.3317V47.0806H48.665V32.8306ZM43.915 26.4972H23.3317V45.4972H39.165V32.8306C39.165 31.9907 39.4987 31.1853 40.0925 30.5914C40.6864 29.9975 41.4919 29.6639 42.3317 29.6639H43.915V26.4972Z"
			fill="#C9A35F"
		/>
	</svg>
);

const IconArrowLeft = ({ color = "currentColor" }) => (
	<svg
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			d="M12 19L5 12L12 5"
			stroke="#6B6B6B"
			stroke-width="2.06379"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
		<path
			d="M19.001 12H5.00098"
			stroke="#6B6B6B"
			stroke-width="2.06379"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
);

const IconChevron = ({ color = GOLD, size = 16 }) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<path
			d="M9 18l6-6-6-6"
			stroke={color}
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const IconOfflineArrow = (props) => (
	<svg width="30" height="30" viewBox="0 0 50 50" fill="none">
		<circle cx="25" cy="25" r="25" fill={props?.color || "#FEF2F2"} />
		<path
			d="M19.2268 36.2646C19.372 36.4101 19.5444 36.5255 19.7342 36.6043C19.924 36.6831 20.1276 36.7236 20.3331 36.7236C20.5386 36.7236 20.7421 36.6831 20.9319 36.6043C21.1218 36.5255 21.2942 36.4101 21.4393 36.2646L31.8268 25.8771C31.9427 25.7614 32.0346 25.6241 32.0974 25.4729C32.1601 25.3217 32.1924 25.1595 32.1924 24.9958C32.1924 24.8321 32.1601 24.67 32.0974 24.5188C32.0346 24.3676 31.9427 24.2302 31.8268 24.1146L21.4393 13.7271C20.8268 13.1146 19.8393 13.1146 19.2268 13.7271C18.6143 14.3396 18.6143 15.3271 19.2268 15.9396L28.2768 25.0021L19.2143 34.0646C18.6143 34.6646 18.6143 35.6646 19.2268 36.2646Z"
			fill="#D92D20"
		/>
	</svg>
);

const IconRefresh = ({ spinning = false }) => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 22 22"
		fill="none"
		style={{ animation: spinning ? "fw-spin 0.85s linear infinite" : "none", display: "block" }}
	>
		<path
			d="M10.6667 21.3333C7.68889 21.3333 5.16667 20.3 3.1 18.2333C1.03333 16.1667 0 13.6444 0 10.6667C0 7.68889 1.03333 5.16667 3.1 3.1C5.16667 1.03334 7.68889 4.59769e-06 10.6667 4.59769e-06C12.2 4.59769e-06 13.6667 0.316449 15.0667 0.949338C16.4667 1.58223 17.6667 2.488 18.6667 3.66667V1.33334C18.6667 0.95556 18.7947 0.639116 19.0507 0.384005C19.3067 0.128894 19.6231 0.000893486 20 4.59769e-06C20.3769 -0.000884291 20.6938 0.127116 20.9507 0.384005C21.2076 0.640893 21.3351 0.957338 21.3333 1.33334V8C21.3333 8.37778 21.2053 8.69467 20.9493 8.95067C20.6933 9.20667 20.3769 9.33422 20 9.33334H13.3333C12.9556 9.33334 12.6391 9.20534 12.384 8.94934C12.1289 8.69334 12.0009 8.37689 12 8C11.9991 7.62311 12.1271 7.30667 12.384 7.05067C12.6409 6.79467 12.9573 6.66667 13.3333 6.66667H17.6C16.8889 5.42223 15.9169 4.44445 14.684 3.73334C13.4511 3.02223 12.112 2.66667 10.6667 2.66667C8.44445 2.66667 6.55556 3.44445 5 5C3.44445 6.55556 2.66667 8.44445 2.66667 10.6667C2.66667 12.8889 3.44445 14.7778 5 16.3333C6.55556 17.8889 8.44445 18.6667 10.6667 18.6667C12.1778 18.6667 13.5613 18.2836 14.8173 17.5173C16.0733 16.7511 17.0453 15.7231 17.7333 14.4333C17.9111 14.1222 18.1613 13.9058 18.484 13.784C18.8067 13.6622 19.1342 13.6564 19.4667 13.7667C19.8222 13.8778 20.0778 14.1111 20.2333 14.4667C20.3889 14.8222 20.3778 15.1556 20.2 15.4667C19.2889 17.2444 17.9889 18.6667 16.3 19.7333C14.6111 20.8 12.7333 21.3333 10.6667 21.3333Z"
			fill={GOLD}
		/>
	</svg>
);

const LiveBadge = (props) => (
	<svg width="89" height="38" viewBox="0 0 89 38" fill="none">
		<rect width="88.0721" height="37.198" rx="16" fill={props?.color || "#F0FDF4"} />
		<rect x="19" y="15.4014" width="8.30892" height="8.30892" rx="4.15446" fill="#4CAF50" />
		<path
			d="M36.7924 25V13.7013H38.6472V23.4234H43.4465V25H36.7924ZM45.4017 25V13.7013H47.2565V25H45.4017ZM58.6171 13.7013L54.6679 25H52.705L48.7558 13.7013H50.657L53.0373 20.7804C53.1094 20.9864 53.1867 21.2363 53.2691 21.53C53.3567 21.8237 53.4366 22.1199 53.5087 22.4188C53.586 22.7176 53.6452 22.9829 53.6864 23.2148C53.7277 22.9829 53.7843 22.7176 53.8565 22.4188C53.9338 22.1199 54.0136 21.8237 54.096 21.53C54.1785 21.2363 54.2558 20.9839 54.3279 20.7726L56.7159 13.7013H58.6171ZM66.4999 25H60.1009V13.7013H66.4999V15.2624H61.9557V18.3305H66.214V19.8839H61.9557V23.4312H66.4999V25Z"
			fill="#4CAF50"
		/>
	</svg>
);

// ─── Skeleton / Shimmer ───────────────────────────────────────────────────────
const Shimmer = ({ h = 80, r = 20 }) => (
	<div
		style={{
			height: h,
			borderRadius: r,
			flexShrink: 0,
			background: "linear-gradient(90deg,#f0f0f0 25%,#e4e4e4 50%,#f0f0f0 75%)",
			backgroundSize: "600px 100%",
			animation: "fw-shimmer 1.4s ease-in-out infinite",
		}}
	/>
);

const MainSkeleton = () => (
	<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
		<Shimmer h={90} r={20} />
		<Shimmer h={160} r={24} />
		<Shimmer h={40} r={12} />
		<Shimmer h={110} r={22} />
		<div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
			{[0, 1, 2, 3].map((i) => (
				<Shimmer key={i} h={110} r={20} />
			))}
		</div>
	</div>
);

const DeviceCardSkeleton = () => (
	<div
		style={{
			display: "grid",
			gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
			gap: 12,
		}}
	>
		{[0, 1, 2, 3, 4, 5].map((i) => (
			<Shimmer key={i} h={88} r={16} />
		))}
	</div>
);

// ─── Shared: Firmware Banner ──────────────────────────────────────────────────
const FirmwareBanner = () => (
	<div
		style={{
			// background: "#F5EFE6",
			borderRadius: "24px",
			padding: "20px 30px",
			display: "flex",
			justifyContent: "space-between",
			alignItems: "center",
			border: "1px solid #E8D9B5",
		}}
	>
		<div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
			<IconDownload />
			<div>
				<p style={{ margin: 0, color: GOLD, fontSize: "15px", fontWeight: "700" }}>
					Firmware available
				</p>
				<p style={{ margin: "3px 0 0", color: GOLD, fontSize: "12px", opacity: 0.85 }}>
					Stability improvements and new security patches.
				</p>
			</div>
		</div>
		<div
			style={{
				border: `1.5px solid ${GOLD}`,
				borderRadius: "999px",
				padding: "4px 14px",
				color: GOLD,
				fontSize: "11px",
				fontWeight: "700",
				letterSpacing: "0.6px",
			}}
		>
			NEW
		</div>
	</div>
);

// ─── Shared: Device Card ──────────────────────────────────────────────────────
const DeviceCard = ({ theme, device, isOffline }) => {
	const locationStr = Array.isArray(device?.location_path)
		? device.location_path.map((l) => l.name).join(" › ")
		: device?.location_path ?? device?.location ?? "";

	const badgeColor = isOffline ? ORANGE : RED;
	const badgeLabel = isOffline ? "OFFLINE" : "FAILED";

	return (
		<div
			className="fw-device-card"
			style={{
				background: theme.colors.secondary,
				borderRadius: "24px",
				padding: "18px 20px",
				// border: "1px solid #F0EBE3",
				display: "flex",
				paddingBottom: 30,
				justifyContent: "space-between",
				flexDirection: "column",
				gap: "12px",
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: "14px", flex: 1, minWidth: 0 }}>
				<IconDevice />
				<div style={{ minWidth: 0 }}>
					<p
						style={{
							margin: 0,
							fontSize: "15px",
							fontWeight: "700",
							color: theme.colors.textPrimary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{device?.device_name ?? "Unknown Device"}
					</p>
					<p style={{ margin: "3px 0 0", fontSize: "12px", color: theme.colors.textSecondary }}>
						{locationStr}
					</p>
				</div>
			</div>
			<div
				style={{
					alignSelf: "center",
					border: `1.5px solid ${badgeColor}`,
					borderRadius: "20px",
					padding: "4px 12px",
					flexShrink: 0,
					color: badgeColor,
					fontSize: "11px",
					fontWeight: "700",
					letterSpacing: "0.5px",
				}}
			>
				{badgeLabel}
			</div>
		</div>
	);
};

// ─── Shared: Load-more sentinel using IntersectionObserver ────────────────────
const LoadMoreSentinel = ({ onVisible }) => {
	const ref = useRef(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) onVisible();
			},
			{ threshold: 0.1 },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [onVisible]);
	return <div ref={ref} style={{ height: "1px" }} />;
};

// ─── Devices Sub-view (Failed OR Offline) ─────────────────────────────────────
// Mirrors OTADevicesCard fully: paginated fetch, load-more, error state, retry OTA.
const DevicesSubView = ({ theme, mode, userId, onBack }) => {
	// mode: "failed" | "offline"
	const isOffline = mode === "offline";

	const [devices, setDevices] = useState([]);
	const [page, setPage] = useState(1);
	const [totalCount, setTotalCount] = useState(0);
	const [initialLoading, setInitialLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [retrying, setRetrying] = useState(false);
	const [error, setError] = useState(null);

	const hasMore = devices.length < totalCount;

	// ── Fetch one page ──────────────────────────────────────────────────────
	const fetchPage = useCallback(
		async (pageNumber, replace = false) => {
			try {
				const url = isOffline
					? `v3/devices/offline-devices?page=${pageNumber}&limit=${PAGE_LIMIT}`
					: `v3/devices/ota-failed?page=${pageNumber}&limit=${PAGE_LIMIT}&product_id=5&user_id=${userId}`;

				const response = await apiService({ method: "get", url, data: "" });

				if (response?.status >= 200 && response?.status <= 299) {
					const d = response?.data?.data;
					const items = d?.items ?? [];
					const total = d?.total_count ?? d?.total ?? 0;
					setTotalCount(total);
					setDevices((prev) => (replace ? items : [...prev, ...items]));
					setError(null);
				} else {
					setError("Failed to load devices. Please try again.");
				}
			} catch {
				setError("Something went wrong. Please try again.");
			}
		},
		[isOffline, userId],
	);

	// ── Initial load ────────────────────────────────────────────────────────
	useEffect(() => {
		(async () => {
			setInitialLoading(true);
			await fetchPage(1, true);
			setPage(1);
			setInitialLoading(false);
		})();
	}, [fetchPage]);

	// ── Load next page ──────────────────────────────────────────────────────
	const handleLoadMore = useCallback(async () => {
		if (loadingMore || !hasMore) return;
		setLoadingMore(true);
		const next = page + 1;
		await fetchPage(next, false);
		setPage(next);
		setLoadingMore(false);
	}, [loadingMore, hasMore, page, fetchPage]);

	// ── Reload on error ─────────────────────────────────────────────────────
	const handleReload = useCallback(async () => {
		setError(null);
		setInitialLoading(true);
		await fetchPage(1, true);
		setPage(1);
		setInitialLoading(false);
	}, [fetchPage]);

	// ── Retry OTA (failed view only) ────────────────────────────────────────
	const handleRetryOTA = useCallback(async () => {
		setRetrying(true);
		try {
			await apiService({ method: "post", url: "v3/devices/ota-start-all", data: {} });
		} catch {}
		setRetrying(false);
		onBack();
	}, [onBack]);

	const title = isOffline ? "Offline Devices" : "Failed Devices";
	const sectionLabel = isOffline
		? `Offline devices${totalCount > 0 ? ` (${totalCount})` : ""}`
		: `Failed devices${totalCount > 0 ? ` (${totalCount})` : ""}`;
	const emptyLabel = isOffline ? "No offline devices found." : "No failed devices found.";

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "16px",
				padding: "24px",
				minHeight: "100vh",
			}}
		>
			{/* ── Header ── */}
			<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					<button
						onClick={onBack}
						style={{
							height: "36px",
							width: "36px",
							borderRadius: "50%",
							background: "transparent",
							border: "none",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							color: "#000",
							flexShrink: 0,
						}}
					>
						<IconArrowLeft color="#000" />
					</button>
					<div>
						<h1
							style={{
								margin: 0,
								fontSize: "26px",
								fontWeight: "700",
								color: theme.colors.textPrimary,
								letterSpacing: "-0.4px",
							}}
						>
							Firmware update
						</h1>
						{/* <p style={{ margin: "3px 0 0", fontSize: "13px", color: "#888" }}>{title}</p> */}
					</div>
				</div>

				{/* Retry OTA — only for failed view */}
				{!isOffline && devices.length > 0 && (
					<button
						onClick={handleRetryOTA}
						disabled={retrying}
						style={{
							background: retrying ? "#A86E28" : GOLD,
							color: "#fff",
							border: "none",
							borderRadius: "20px",
							padding: "12px 32px",
							fontSize: "15px",
							fontWeight: "600",
							cursor: retrying ? "not-allowed" : "pointer",
							opacity: retrying ? 0.8 : 1,
							transition: "background .2s",
							whiteSpace: "nowrap",
						}}
					>
						{retrying ? "Retrying..." : "Retry"}
					</button>
				)}
			</div>

			{/* ── Firmware Banner ── */}
			{/* <FirmwareBanner /> */}

			{/* ── Section title ── */}
			{!initialLoading && !error && (
				<h2
					style={{
						margin: "4px 0 0",
						fontSize: "17px",
						fontWeight: "700",
						color: theme.colors.textPrimary,
					}}
				>
					{sectionLabel}
				</h2>
			)}

			{/* ── Body states ── */}
			{initialLoading ? (
				<DeviceCardSkeleton />
			) : error ? (
				/* Error state */
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						padding: "60px 0",
						gap: "16px",
					}}
				>
					<p style={{ margin: 0, fontSize: "14px", color: RED, textAlign: "center" }}>{error}</p>
					<button
						onClick={handleReload}
						style={{
							border: `1.5px solid ${GOLD}`,
							borderRadius: "50px",
							padding: "10px 28px",
							background: "transparent",
							color: GOLD,
							fontSize: "14px",
							fontWeight: "600",
							cursor: "pointer",
						}}
					>
						Try Again
					</button>
				</div>
			) : devices.length === 0 ? (
				/* Empty state */
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						padding: "80px 0",
						gap: "12px",
					}}
				>
					<FirmwareUptoDateSVG />
					<p style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#555" }}>
						{emptyLabel}
					</p>
				</div>
			) : (
				/* Device list with infinite scroll */
				<>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
							gap: "12px",
						}}
					>
						{devices.map((device, idx) => (
							<DeviceCard
								theme={theme}
								key={device?.device_id ?? idx}
								device={device}
								isOffline={isOffline}
							/>
						))}
					</div>

					{/* Load-more spinner */}
					{loadingMore && (
						<div style={{ display: "flex", justifyContent: "center", padding: "16px 0" }}>
							<div
								style={{
									width: "24px",
									height: "24px",
									borderRadius: "50%",
									border: `2.5px solid ${GOLD}`,
									borderTopColor: "transparent",
									animation: "fw-spin 0.8s linear infinite",
								}}
							/>
						</div>
					)}

					{/* End of list */}
					{/* {!hasMore && devices.length > 0 && (
						<p style={{ textAlign: "center", fontSize: "13px", color: "#aaa", padding: "8px 0" }}>
							No more devices
						</p>
					)} */}

					{/* Invisible sentinel for auto load-more */}
					{hasMore && !loadingMore && <LoadMoreSentinel onVisible={handleLoadMore} />}
				</>
			)}
		</div>
	);
};

// ─── Main screen sub-components ───────────────────────────────────────────────

const ConnectivityCard = ({
	theme,
	online,
	offline,
	refreshLoader,
	onRefresh,
	onOfflineClick,
}) => (
	<div
		style={{ background: theme.colors.secondary, borderRadius: "24px", padding: "20px 24px" }}
	>
		<div
			style={{
				display: "flex",
				justifyContent: "space-between",
				alignItems: "center",
				marginBottom: "22px",
			}}
		>
			<h2
				style={{ margin: 0, fontSize: "17px", fontWeight: "700", color: theme.colors.textPrimary }}
			>
				Device connectivity
			</h2>
			<button
				onClick={onRefresh}
				disabled={refreshLoader}
				style={{
					background: theme.colors.avatarInactive,
					border: "none",
					borderRadius: "999px",
					padding: "9px 18px",
					color: GOLD,
					fontSize: "13px",
					fontWeight: "500",
					cursor: refreshLoader ? "default" : "pointer",
					display: "flex",
					alignItems: "center",
					gap: "7px",
					opacity: refreshLoader ? 0.6 : 1,
					transition: "opacity .2s",
				}}
			>
				{/* <IconRefresh spinning={refreshLoader} /> */}
				{refreshLoader ? "Refreshing..." : "Tap to refresh"}
			</button>
		</div>

		<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
			{/* Online */}
			<div
				style={{
					display: "flex",
					justifyContent: "center",
					gap: "18px",
					borderRight: `1px solid ${theme.colors.textSecondary}`,
					paddingRight: "24px",
				}}
			>
				<div
					style={{
						width: "64px",
						height: "64px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						flexShrink: 0,
					}}
				>
					<IconWifiOn color={theme.colors.greenLight} />
				</div>
				<div>
					<div style={{ fontSize: "48px", fontWeight: "800", color: GREEN, lineHeight: 1 }}>
						{online}
					</div>
					<div style={{ fontSize: "15px", color: "#888", marginTop: "5px" }}>Active devices</div>
					<div style={{ fontSize: "14px", color: GREEN, fontWeight: "700", marginTop: "2px" }}>
						Online
					</div>
				</div>
			</div>

			{/* Offline — clickable */}
			<div
				onClick={onOfflineClick}
				style={{
					display: "flex",
					// alignItems: "center",
					justifyContent: "center",
					gap: "18px",
					paddingLeft: "24px",
					cursor: "pointer",
				}}
			>
				<div
					style={{
						width: "64px",
						height: "64px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						flexShrink: 0,
					}}
				>
					<IconWifiOff color={theme.colors.redSubtleBg} />
				</div>
				<div>
					<div style={{ fontSize: "48px", fontWeight: "800", color: RED, lineHeight: 1 }}>
						{offline}
					</div>
					<div style={{ fontSize: "15px", color: "#888", marginTop: "5px" }}>Disconnected</div>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							marginTop: "2px",
							width: "160px",
						}}
					>
						<span style={{ fontSize: "14px", color: RED, fontWeight: "700" }}>Offline</span>
						<IconOfflineArrow color={theme.colors.redSubtleBg} />
					</div>
				</div>
			</div>
		</div>
	</div>
);

const OTAStatusBar = ({ theme }) => (
	<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
		<h2
			style={{ margin: 0, fontSize: "17px", fontWeight: "700", color: theme.colors.textPrimary }}
		>
			OTA status
		</h2>
		<LiveBadge color={theme.colors.greenLight} />
	</div>
);

const AvailableCard = ({ count, theme }) => (
	<div
		style={{ background: theme.colors.secondary, borderRadius: "22px", padding: "22px 24px" }}
	>
		<h3
			style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: theme.colors.textPrimary }}
		>
			Available for update
		</h3>
		<div
			style={{
				fontSize: "52px",
				fontWeight: "800",
				color: GREEN,
				lineHeight: 1,
				marginTop: "10px",
			}}
		>
			{count}
		</div>
		<p style={{ margin: "8px 0 0", fontSize: "14px", color: theme.colors.textSecondary }}>
			Devices available right now
		</p>
	</div>
);

const StatCard = ({ theme, value, label, sub, valueColor, tappable = false, onPress }) => (
	<div
		className={tappable ? "fw-stat-card" : ""}
		onClick={tappable ? onPress : undefined}
		style={{
			background: theme.colors.secondary,
			borderRadius: "20px",
			padding: "20px",
			cursor: tappable ? "pointer" : "default",
		}}
	>
		<div style={{ fontSize: "40px", fontWeight: "800", color: valueColor, lineHeight: 1 }}>
			{value}
		</div>
		<div style={{ fontSize: "18px", fontWeight: "700", color: valueColor, marginTop: "10px" }}>
			{label}
		</div>
		{tappable ? (
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginTop: "6px",
				}}
			>
				<span style={{ fontSize: "13px", color: valueColor, fontWeight: "600" }}>{sub}</span>
				<IconChevron color={valueColor} size={16} />
			</div>
		) : (
			<div style={{ fontSize: "13px", color: theme.colors.textSecondary, marginTop: "6px" }}>
				{sub}
			</div>
		)}
	</div>
);

const UpToDateView = ({ theme }) => (
	<div className="flex flex-col flex-1 items-center justify-center">
		<FirmwareUptoDateSVG />
		<p
			className="max-[800px]:hidden text-[13px] mt-0.5"
			style={{ color: theme.colors.textSecondary }}
		>
			Your device is up to date.
		</p>
		<p
			className="max-[800px]:hidden text-[13px] mt-0.5"
			style={{ color: theme.colors.textSecondary }}
		>
			Check again later for new firmware improvements.
		</p>
	</div>
);

// ─── Root Component ───────────────────────────────────────────────────────────
const Firmware_Screen_New = ({ onBack }) => {
	const { theme } = useTheme();
	const userState = useSelector((state) => state.user_state);

	// "main" | "failed" | "offline"
	const [view, setView] = useState("main");

	const [skeletonLoader, setSkeletonLoader] = useState(true);
	const [refreshLoader, setRefreshLoader] = useState(false);
	const [starting, setStarting] = useState(false);

	const [connectivity, setConnectivity] = useState({ total: 0, online: 0, offline: 0 });
	const [ota, setOta] = useState({ pending: 0, updating: 0, success: 0, failed: 0, total: 0 });

	const userId = userState?.shareScreen?.isSharedScreen
		? userState?.shareScreen?.user_id
		: userState?.user_id;

	// ── Fetch connectivity + firmware count ──────────────────────────────────
	const getCountListAPI = useCallback(
		async (isInitial = false) => {
			if (isInitial) setSkeletonLoader(true);
			else setRefreshLoader(true);

			const response = await apiService({
				method: "get",
				url: `v3/devices/ota-old-firmware/connectivity?user_id=${userId}`,
				data: "",
			});

			if (response?.status >= 200 && response?.status <= 299) {
				const d = response?.data?.data;
				setConnectivity({
					total: d?.old_firmware_count ?? 0,
					online: d?.connected_count ?? 0,
					offline: d?.disconnected_count ?? 0,
				});
			}
			setSkeletonLoader(false);
			setRefreshLoader(false);
		},
		[userId],
	);

	// ── Start OTA ────────────────────────────────────────────────────────────
	const handleStartOTA = async () => {
		setStarting(true);
		try {
			const response = await apiService({
				method: "post",
				url: "v3/devices/ota-start-all",
				data: {},
			});
			if (response?.status >= 200 && response?.status <= 299) {
				getCountListAPI(false);
				console.log("OTA started:", JSON.stringify(response.data));
			}
		} catch {}
		setStarting(false);
	};

	// ── Socket ───────────────────────────────────────────────────────────────
	const emitActionFirmwareStatus = useCallback(
		(subscribe) => {
			socketioEmit_Events({ user_id: userId }, subscribe ? "10" : "11");
		},
		[userId],
	);

	const firmwareStatus = useCallback((data) => {
		setOta({
			pending: data?.ota?.pending ?? 0,
			updating: data?.ota?.flashing ?? 0,
			success: data?.ota?.success ?? 0,
			failed: data?.ota?.failed ?? 0,
			total: data?.old_firmware?.total ?? 0,
		});
	}, []);

	useEffect(() => {
		getCountListAPI(true);
		emitActionFirmwareStatus(true);
		appEventEmitter.on("ota_fleet_progress", firmwareStatus);
		return () => {
			emitActionFirmwareStatus(false);
			appEventEmitter.off("ota_fleet_progress", firmwareStatus);
		};
	}, [getCountListAPI, emitActionFirmwareStatus, firmwareStatus]);

	// ── Sub-views ────────────────────────────────────────────────────────────
	if (view === "failed" || view === "offline") {
		return (
			<DevicesSubView theme={theme} mode={view} userId={userId} onBack={() => setView("main")} />
		);
	}

	const canStartOTA = connectivity.online > 0 && (ota.pending === 0 || ota.updating === 0);

	// ── Main View ────────────────────────────────────────────────────────────
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "16px",
				padding: "24px",
				minHeight: "80vh",
			}}
		>
			{/* Header */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "flex-start",
					marginBottom: "4px",
				}}
			>
				<div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
					<button
						onClick={() => window.history.back()}
						style={{
							height: "36px",
							width: "36px",
							borderRadius: "50%",
							background: "transparent",
							border: "none",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							color: "#000",
							flexShrink: 0,
							marginTop: "4px",
						}}
					>
						<IconArrowLeft color="#000" />
					</button>
					<div>
						<h1
							style={{
								margin: 0,
								fontSize: "28px",
								fontWeight: "700",
								color: theme.colors.textPrimary,
								letterSpacing: "-0.5px",
							}}
						>
							Firmware update
						</h1>
						{/* <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#666", lineHeight: 1.4 }}>
							Manage and control smart devices installed across your building hierarchy.
						</p> */}
					</div>
				</div>

				{ota.total > 0 && canStartOTA && (
					<button
						onClick={handleStartOTA}
						disabled={starting}
						style={{
							background: starting ? "#A86E28" : GOLD,
							color: "#fff",
							border: "none",
							borderRadius: "20px",
							padding: "12px 32px",
							fontSize: "15px",
							fontWeight: "600",
							cursor: starting ? "not-allowed" : "pointer",
							whiteSpace: "nowrap",
							transition: "background .2s",
							opacity: !connectivity.online ? 0.5 : 1,
						}}
					>
						{starting ? "Starting OTA..." : "Start OTA"}
					</button>
				)}
			</div>

			{/* Body */}
			{skeletonLoader ? (
				<MainSkeleton />
			) : ota.total === 0 ? (
				<UpToDateView theme={theme} />
			) : (
				<>
					<FirmwareBanner />

					<ConnectivityCard
						theme={theme}
						online={connectivity.online}
						offline={connectivity.offline}
						refreshLoader={refreshLoader}
						onRefresh={() => getCountListAPI(false)}
						onOfflineClick={() => setView("offline")}
					/>

					<OTAStatusBar theme={theme} />

					<AvailableCard count={ota.total} theme={theme} />

					<div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px" }}>
						<StatCard
							theme={theme}
							value={ota.pending}
							label="Pending"
							valueColor={GOLD}
							sub="Queued to flash"
						/>
						<StatCard
							theme={theme}
							value={ota.updating}
							label="Updating"
							valueColor={BLUE}
							sub="In progress now"
						/>
						<StatCard
							theme={theme}
							value={ota.success}
							label="Success"
							valueColor={GREEN}
							sub="Devices updated"
						/>
						<StatCard
							theme={theme}
							value={ota.failed}
							label="Failed"
							valueColor={RED}
							sub="Tap to view"
							tappable
							onPress={() => setView("failed")}
						/>
					</div>
				</>
			)}
		</div>
	);
};

export default Firmware_Screen_New;
