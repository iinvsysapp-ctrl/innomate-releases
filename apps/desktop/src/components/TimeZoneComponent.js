import SearchBar from "./SearchBar.js";
import styles from "../styles/TimeZone.module.css";
import { useEffect, useMemo, useState } from "react";
import { getApiCallWithBaseUrl, postApiCall } from "../auth/Api.js";
import LeftArrowSVG from "../svgComponents/LeftArrowSVG.js";
import { TimeSyncStatus } from "../core/listener.js";
import toast from "react-hot-toast";

const TimeZoneComponent = ({ close, associateDevice, setAssociateDevice }) => {
	const [timezoneData, setTimeZoneData] = useState([]);
	const [Loading, setLoading] = useState([]);
	const [search, setSearch] = useState("");
	const [timeZonePopUp, setTimeZonePopUp] = useState(null);
	const [changeZone, setChangeZone] = useState(
		associateDevice?.timezone && associateDevice?.region ? false : true
	);

	const getTimeZoneList = async () => {
		setLoading(true);
		const response = await getApiCallWithBaseUrl(
			`https://api.timezonedb.com`,
			`/v2.1/list-time-zone?key=U82VVOG7KO06&format=json`
		);
		console.log(response, "getTimeZoneList==============>");
		if (response?.body?.status === "OK") {
			console.error(response.body?.zones, "response.data?.zones");
			const zones = response.body?.zones || [];
			// const zones = response.data.zones.filter((item) => item.countryName == region) || [];
			// console.error("//////////zones", zones);
			setTimeZoneData(zones);
		}
		setLoading(false);
	};

	useEffect(() => {
		if (timezoneData.length === 0) {
			getTimeZoneList();
		}
	}, []);

	const filteredList = useMemo(() => {
		if (!search.trim()) return timezoneData;
		const lowerSearch = search.toLowerCase();
		return timezoneData.filter((item) => item.countryName?.toLowerCase().includes(lowerSearch));
	}, [search, timezoneData]);

	const gmtSecondsToHHMM = (seconds) => {
		const sign = seconds >= 0 ? "+" : "-";
		const abs = Math.abs(seconds);
		const h = Math.floor(abs / 3600);
		const m = Math.floor((abs % 3600) / 60);
		return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
	};

	const handleTimeZoneConfirm = async () => {
		// await applicationStateUpdateFunc(
		//         associative_devices,
		//         {
		//          region: region,
		//          timezone: item.zoneName,
		//         },
		//         associative_devices[deviceIndex]?.serial_no
		//        );
		try {
			let data = {
				offset: timeZonePopUp.gmtOffset,
				time_zone: 0,
				serial_no: associateDevice?.serial_no,
			};
			await TimeSyncStatus(data, 1);
			let payload = {
				serial_no: data.serial_no,
				name: associateDevice?.name,
				region: timeZonePopUp.countryName,
				timezone: timeZonePopUp.zoneName,
			};
			const response = await postApiCall(payload, "web/devices/deviceDetials");
			console.error(response, "response============================>");
			if (response?.statusCode >= 200 && response?.statusCode <= 299) {
				toast.success("Timezone updated successfully");
				setAssociateDevice(timeZonePopUp.countryName, timeZonePopUp.zoneName);
				close();
			}
		} catch (e) {
			console.error(e, "handleTimeZoneConfirm");
		}
	};

	const handleSelectTimeZone = (item, index) => {
		console.error(item, index, "handleSelectTimeZone========================================>");
		setTimeZonePopUp(item);
	};

	return (
		<div className={styles.mainView}>
			<div className={styles.headerView}>
				<div style={{ cursor: "pointer" }} onClick={() => close()}>
					<LeftArrowSVG />
				</div>
				<div>Time Zone Configuration</div>
				<div></div>
			</div>
			{Loading ? (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						height: "80%",
						width: "80%",
						// background: "Red",
					}}
				>
					Loading ...
				</div>
			) : associateDevice?.timezone && associateDevice?.region && !changeZone ? (
				<>
					<div style={{ width: "100%" }}>Choose You Time zone</div>
					<div onClick={() => setChangeZone(true)} className={styles.zoneNameView}>
						<div>Region</div>
						<div style={{ color: "rgba(121, 121, 121, 1)" }}>{associateDevice?.region}</div>
						<div>Time Zone</div>
						<div style={{ color: "rgba(121, 121, 121, 1)" }}>{associateDevice?.timezone}</div>
					</div>
				</>
			) : (
				<>
					<div style={{ width: "100%" }}>
						<SearchBar searchFunc={setSearch} />
					</div>
					<div style={{ width: "100%" }}>Choose You Time zone</div>
					<div className={styles.listContainer}>
						{filteredList.length == 0 ? (
							<div
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									height: "100%",
									width: "100%",
									background: "Red",
								}}
							>
								No region and zone
							</div>
						) : (
							filteredList.map((item, index) => {
								// const parts = (item.zoneName || "").split("/");
								// const timezone = parts[parts.length - 1];
								return (
									<div
										onClick={() => handleSelectTimeZone(item, index)}
										className={styles.zoneNameView}
										key={index}
									>
										<div>{item.countryName}</div>
										<div style={{ color: "rgba(121, 121, 121, 1)" }}>
											{item.zoneName}(UTC {gmtSecondsToHHMM(item.gmtOffset)})
										</div>
									</div>
								);
							})
						)}
					</div>
				</>
			)}
			{timeZonePopUp && (
				<div className={styles.timeZonePopUp}>
					<div className={styles.timeZonePopUpView}>
						<div style={{ fontSize: "18px" }}>Confirm Time Zone Change</div>
						<div
							style={{
								color: "rgba(121, 121, 121, 1)",
								textAlign: "center",
								fontSize: "14px",
								width: "98%",
							}}
						>
							Changing the timezone will affect all scheduled activities and statistics. Make sure to
							select the correct timezone of your device to avoid incorrect data or missed schedules.
						</div>
						<div onClick={() => handleTimeZoneConfirm()} className={styles.buttonStyle}>
							Confirm
						</div>
						<div
							onClick={() => setTimeZonePopUp(null)}
							style={{ color: "rgba(110, 114, 123, 1)" }}
							className={styles.buttonStyle}
						>
							Cancel
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default TimeZoneComponent;
