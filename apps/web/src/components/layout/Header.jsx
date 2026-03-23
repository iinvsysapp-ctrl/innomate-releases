import { useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";

const Header = ({ onMenuClick }) => {
	const location = useLocation();
	const navigate = useNavigate();

	const getPageTitle = () => {
		const path = location.pathname;
		const titles = {
			"/home": "Home",
			"/dashboard": "Dashboard",
			"/devices": "Devices",
			"/switches": "Switches",
			"/smart-panel": "Smart Panel",
			"/statistics": "Statistics",
			"/analytics": "Analytics",
			"/schedules": "Schedules",
			"/hierarchy": "Hierarchy",
			"/settings": "Settings",
			"/profile": "Profile",
			"/help": "Help & Support",
			"/share-control": "Share Control",
		};
		return titles[path] || "Innomate";
	};

	return (
		<header
			className="flex z-50 items-center justify-between px-6 py-3 flex-shrink-0"
			style={{ background: "#fff", borderBottom: "1px solid #ede8df", height: 60 }}
		>
			{/* LEFT SECTION */}
			<div className="flex items-center gap-4">
				{/* Mobile menu button */}
				<button
					onClick={onMenuClick}
					className="lg:hidden p-2 rounded-xl"
					style={{ background: "#f7f3ec" }}
				>
					☰
				</button>

				{/* <h1 className="text-lg font-semibold text-[#2a2318]">{getPageTitle()}</h1> */}
				<h1 className="text-lg font-semibold text-[#2a2318]">{"Welcome back, John Doe"}</h1>
			</div>

			{/* RIGHT SECTION */}
			<div className="flex items-center gap-4">
				{/* SEARCH */}
				{/* <div className="relative w-64 hidden md:block">
     <svg
      className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
      style={{ color: "#b0a080" }}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
     >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
     </svg>

     <input
      type="text"
      placeholder="Search..."
      className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
      style={{
       background: "#f7f3ec",
       border: "1.5px solid #ede8df",
       color: "#2a2318",
      }}
     />
    </div> */}

				{/* NOTIFICATION */}
				<button>
					<svg
						width="38"
						height="38"
						viewBox="0 0 38 38"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M0 12C0 6.47715 4.47715 2 10 2H26C31.5228 2 36 6.47715 36 12V28C36 33.5228 31.5228 38 26 38H10C4.47715 38 0 33.5228 0 28V12Z"
							fill="#F0EAE3"
						/>
						<path
							d="M16.7732 26.375C16.8975 26.5903 17.0764 26.7692 17.2917 26.8935C17.5071 27.0178 17.7514 27.0833 18 27.0833C18.2487 27.0833 18.493 27.0178 18.7083 26.8935C18.9237 26.7692 19.1025 26.5903 19.2269 26.375"
							stroke="#6B6B6B"
							stroke-width="1.41667"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
						<path
							d="M11.8106 22.3559C11.718 22.4573 11.657 22.5835 11.6348 22.719C11.6126 22.8544 11.6303 22.9934 11.6857 23.1191C11.7411 23.2447 11.8318 23.3515 11.9467 23.4265C12.0617 23.5016 12.196 23.5416 12.3333 23.5417H23.6666C23.8039 23.5417 23.9382 23.5019 24.0533 23.427C24.1683 23.3521 24.2592 23.2454 24.3147 23.1199C24.3702 22.9943 24.3881 22.8554 24.3661 22.7198C24.3441 22.5843 24.2832 22.4582 24.1908 22.3566C23.2487 21.3855 22.25 20.3535 22.25 17.1667C22.25 16.0395 21.8022 14.9585 21.0052 14.1615C20.2081 13.3644 19.1271 12.9167 18 12.9167C16.8728 12.9167 15.7918 13.3644 14.9948 14.1615C14.1977 14.9585 13.75 16.0395 13.75 17.1667C13.75 20.3535 12.7505 21.3855 11.8106 22.3559Z"
							stroke="#6B6B6B"
							stroke-width="1.41667"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
						<path
							d="M22 8C22 3.58172 25.5817 0 30 0C34.4183 0 38 3.58172 38 8C38 12.4183 34.4183 16 30 16C25.5817 16 22 12.4183 22 8Z"
							fill="#D92D20"
						/>
						<path
							d="M29.9818 11.5994C29.4515 11.5994 28.9792 11.5083 28.5649 11.326C28.153 11.1413 27.8274 10.888 27.5883 10.5661C27.3516 10.2417 27.2297 9.86766 27.2226 9.44389H28.7709C28.7803 9.62145 28.8383 9.7777 28.9449 9.91264C29.0538 10.0452 29.1982 10.1482 29.3781 10.2216C29.558 10.295 29.7604 10.3317 29.9854 10.3317C30.2197 10.3317 30.4269 10.2902 30.6068 10.2074C30.7867 10.1245 30.9276 10.0097 31.0294 9.86293C31.1312 9.71615 31.1821 9.54687 31.1821 9.35511C31.1821 9.16098 31.1276 8.98935 31.0187 8.8402C30.9122 8.68868 30.7583 8.57031 30.5571 8.48509C30.3582 8.39986 30.1215 8.35724 29.8469 8.35724H29.1686V7.22798H29.8469C30.0789 7.22798 30.2836 7.18774 30.4612 7.10724C30.6411 7.02675 30.7808 6.91548 30.8802 6.77344C30.9797 6.62902 31.0294 6.46094 31.0294 6.26918C31.0294 6.08688 30.9856 5.92708 30.898 5.78977C30.8128 5.65009 30.692 5.54119 30.5358 5.46307C30.3819 5.38494 30.202 5.34588 29.996 5.34588C29.7877 5.34588 29.5971 5.38376 29.4243 5.45952C29.2515 5.53291 29.113 5.63826 29.0088 5.77557C28.9046 5.91288 28.849 6.07386 28.8419 6.25852H27.3682C27.3753 5.83949 27.4948 5.47017 27.7268 5.15057C27.9588 4.83097 28.2713 4.5812 28.6643 4.40128C29.0597 4.21899 29.5059 4.12784 30.0031 4.12784C30.505 4.12784 30.9442 4.21899 31.3206 4.40128C31.697 4.58357 31.9894 4.82978 32.1977 5.13991C32.4084 5.44768 32.5126 5.79332 32.5102 6.17685C32.5126 6.58404 32.3859 6.92377 32.1302 7.19602C31.8769 7.46828 31.5467 7.6411 31.1395 7.71449V7.77131C31.6745 7.83996 32.0817 8.0258 32.3611 8.32884C32.6428 8.6295 32.7825 9.00592 32.7801 9.4581C32.7825 9.8724 32.6629 10.2405 32.4214 10.5625C32.1823 10.8845 31.8521 11.1378 31.4307 11.3224C31.0093 11.5071 30.5263 11.5994 29.9818 11.5994Z"
							fill="white"
						/>
					</svg>
				</button>
				{/* USER PROFILE */}
				<button onClick={() => navigate(ROUTE_PATHS.LINK_DEVICE)}>
					<svg
						width="36"
						height="36"
						viewBox="0 0 36 36"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M0 10C0 4.47715 4.47715 0 10 0H26C31.5228 0 36 4.47715 36 10V26C36 31.5228 31.5228 36 26 36H10C4.47715 36 0 31.5228 0 26V10Z"
							fill="#F0EAE3"
						/>
						<g clip-path="url(#clip0_93_6773)">
							<path
								d="M22.845 18.1771L24.0633 16.9658H24.0491C24.7012 16.2901 25.0586 15.3832 25.0426 14.4443C25.0267 13.5054 24.6388 12.6111 23.9641 11.9579C23.3032 11.3206 22.4208 10.9644 21.5027 10.9644C20.5845 10.9644 19.7021 11.3206 19.0412 11.9579L17.8229 13.1692"
								stroke="#6B6B6B"
								stroke-width="1.41667"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="M13.162 17.8229L11.9508 19.0342C11.2987 19.7099 10.9414 20.6168 10.9573 21.5557C10.9732 22.4946 11.3611 23.3889 12.0358 24.0421C12.6967 24.6794 13.5791 25.0356 14.4972 25.0356C15.4154 25.0356 16.2978 24.6794 16.9587 24.0421L18.17 22.8308"
								stroke="#6B6B6B"
								stroke-width="1.41667"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="M15.1666 10.9167V13.0417"
								stroke="#6B6B6B"
								stroke-width="1.41667"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="M10.9166 15.1667H13.0416"
								stroke="#6B6B6B"
								stroke-width="1.41667"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="M20.8334 22.9583V25.0833"
								stroke="#6B6B6B"
								stroke-width="1.41667"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="M22.9584 20.8333H25.0834"
								stroke="#6B6B6B"
								stroke-width="1.41667"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</g>
						<defs>
							<clipPath id="clip0_93_6773">
								<rect width="17" height="17" fill="white" transform="translate(9.5 9.5)" />
							</clipPath>
						</defs>
					</svg>
				</button>
				<button>
					<svg
						width="36"
						height="36"
						viewBox="0 0 36 36"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M0 10C0 4.47715 4.47715 0 10 0H26C31.5228 0 36 4.47715 36 10V26C36 31.5228 31.5228 36 26 36H10C4.47715 36 0 31.5228 0 26V10Z"
							fill="#F0EAE3"
						/>
						<path
							d="M4 18C4 10.268 10.268 4 18 4C25.732 4 32 10.268 32 18C32 25.732 25.732 32 18 32C10.268 32 4 25.732 4 18Z"
							fill="url(#paint0_linear_93_6787)"
						/>
						<path
							d="M14.4657 13.2727H16.2896V19.358C16.2896 19.9205 16.1632 20.4091 15.9103 20.8239C15.6603 21.2386 15.3123 21.5582 14.8663 21.7827C14.4203 22.0071 13.9018 22.1193 13.3109 22.1193C12.7853 22.1193 12.3081 22.027 11.8791 21.8423C11.4529 21.6548 11.1149 21.3707 10.8649 20.9901C10.6149 20.6065 10.4913 20.125 10.4941 19.5455H12.3308C12.3365 19.7756 12.3833 19.973 12.4714 20.1378C12.5623 20.2997 12.6859 20.4247 12.8422 20.5128C13.0012 20.598 13.1887 20.6406 13.4047 20.6406C13.6319 20.6406 13.8237 20.5923 13.9799 20.4957C14.139 20.3963 14.2598 20.2514 14.3422 20.0611C14.4245 19.8707 14.4657 19.6364 14.4657 19.358V13.2727ZM20.9089 22H17.8152V13.2727H20.9345C21.8123 13.2727 22.568 13.4474 23.2015 13.7969C23.8351 14.1435 24.3223 14.642 24.6632 15.2926C25.0069 15.9432 25.1788 16.7216 25.1788 17.6278C25.1788 18.5369 25.0069 19.3182 24.6632 19.9716C24.3223 20.625 23.8322 21.1264 23.193 21.4759C22.5566 21.8253 21.7953 22 20.9089 22ZM19.6603 20.419H20.8322C21.3777 20.419 21.8365 20.3224 22.2086 20.1293C22.5836 19.9332 22.8649 19.6307 23.0524 19.2216C23.2427 18.8097 23.3379 18.2784 23.3379 17.6278C23.3379 16.983 23.2427 16.456 23.0524 16.0469C22.8649 15.6378 22.585 15.3366 22.2129 15.1435C21.8407 14.9503 21.3819 14.8537 20.8365 14.8537H19.6603V20.419Z"
							fill="white"
						/>
						<defs>
							<linearGradient
								id="paint0_linear_93_6787"
								x1="4"
								y1="4"
								x2="32"
								y2="32"
								gradientUnits="userSpaceOnUse"
							>
								<stop stop-color="#C9A35F" />
								<stop offset="1" stop-color="#9E7C3A" />
							</linearGradient>
						</defs>
					</svg>
				</button>
			</div>
		</header>
	);
};

export default Header;
