import { useSelector } from "react-redux";
import "./Header.css";
import { elementProps } from "@packages/shared";

function Header() {
	const ProfileInfo = useSelector((state) => state?.user?.ProfileInfo);
	return (
		<div
          {...elementProps("Header_Container")} className="header">
			<div className="header-left">
				<span className="header-greeting">Welcome back, {ProfileInfo?.name || "User"}</span>
			</div>
			<div className="header-right">
				<div className="header-icon-btn notification-btn">
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
					>
						<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
						<path d="M13.73 21a2 2 0 0 1-3.46 0" />
					</svg>
					<span className="badge badge-red">4</span>
				</div>
				<div className="header-icon-btn">
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
					>
						<circle cx="11" cy="11" r="8" />
						<line x1="21" y1="21" x2="16.65" y2="16.65" />
					</svg>
				</div>
				<div className="header-avatar">JD</div>
			</div>
		</div>
	);
}

export default Header;
