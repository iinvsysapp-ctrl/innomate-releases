import {
	apiService,
	ArrowIcon,
	elementProps,
	FirmwareUptoDateSVG,
	NetworkErrorScreen,
	sendFirmwareScheduledTimeToDevice,
	useTheme,
} from "@packages/shared";
import { useEffect, useState } from "react";

const Firmware_Screen = () => {
	const { theme } = useTheme();
	const [devicesToUpdate, setDevicesToUpdate] = useState([]);
	const [curr_firm_ver, setCurr_firm_ver] = useState([]);
	const [networkError, setNetworkError] = useState(null);

	const runInitialFetch = () => {
		setNetworkError(null);
		setCurr_firm_ver([]);
		getListOfDeviceAPI().catch((err) => {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
		});
	};

	useEffect(() => {
		runInitialFetch();
	}, []);

	const checkFirmwareAPI = async (allDevice) => {
		let associative_devices_Array = allDevice;

		const result = {
			deviceList: associative_devices_Array.map((device) => ({
				device_id: device?.serial_no,
				build_number: device?.build_number,
				hardware_version: device?.hw_vrs ? device?.hw_vrs : "0",
				product_id: String(device?.product_id),
			})),
		};
		var payload = {
			url: "v3/devices/get-update-available-devices",
			data: result,
		};

		const response = await apiService(payload);
		if (!response) throw new Error("Network error");

		const deviceArray = response?.deviceList || response?.data?.deviceList;
		if (Array.isArray(deviceArray) && deviceArray.length !== 0) {
			const updatedDeviceArray = deviceArray.map((device) => {
				const matchedDevice = associative_devices_Array.find(
					(assoc) => assoc.serial_no === device?.deviceId,
				);
				if (matchedDevice?.cur_firm_vrs) {
					setCurr_firm_ver((prev) => [...prev, matchedDevice.cur_firm_vrs]);
				}
				// setCurr_firm_ver(matchedDevice.cur_firm_vrs);
				return {
					...device,
					name: matchedDevice ? matchedDevice.name : null,
					app_id: matchedDevice.app_id,
					url: device?.url ? String(device?.url) : "",
					bin_file_size: device?.bin_file_size || 0,
					url_length: device?.url ? String(device?.url).length : 0,
				};
			});
			setDevicesToUpdate(updatedDeviceArray);
		} else if (Array.isArray(deviceArray) && deviceArray.length === 0) {
			setDevicesToUpdate([]);
		}
	};

	const getListOfDeviceAPI = async (location_id = null) => {
		const payload = {
			method: "get",
			url: `v3/devices/list-of-device?location_id=${location_id}&is_recursive=${true}`,
			data: "",
		};
		const response = await apiService(payload);
		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			const deviceList = response.data.data;
			const device = deviceList.flatMap((item) => item.devices);
			deviceList.length > 0 && (await checkFirmwareAPI(device));
		}
	};

	const scheduleFirmwareUpdate = async (time) => {
		// if (access == null || access == "1") {
		// let serial_Array = devicesToUpdate.map((device) => device.deviceId);
		devicesToUpdate.forEach((device) => {
			const serial_no = device?.deviceId;
			const app_id = device?.app_id;
			const LatestBuildNumber = device?.latest_build_number;
			const url = device?.url;
			const url_length = device?.url_length;
			const bin_file_size = device?.bin_file_size;

			sendFirmwareScheduledTimeToDevice(
				serial_no,
				app_id,
				LatestBuildNumber,
				time == "Now" ? 0 : 1,
				url,
				url_length,
				bin_file_size,
			);
		});
		// } else {
		// 	return toastShow("You don’t have permission to modify these settings.");
		// }
	};

	return (
		<div className="flex flex-col min-h-full" {...elementProps("Firmware_Container")}>
			{/* Header */}
			<div className="flex flex-row items-start justify-between gap-3">
				<div className="flex flex-row items-start gap-3">
					<button
						className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] bg-white cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
						style={{
							border: `1px solid ${theme.colors.textSecondary}`,
							backgroundColor: theme.colors.card1,
						}}
						onClick={() => window.history.back()}
						{...elementProps("Firmware_BackButton")}
					>
						<ArrowIcon color={theme.colors.textPrimary} />
					</button>
					<div className="flex flex-col">
						<h2
							className="text-[22px] font-bold leading-tight"
							style={{ color: theme.colors.textPrimary }}
						>
							{"Firmware Update"}
						</h2>
						<p
							className="max-[800px]:hidden text-[13px]  mt-0.5"
							style={{ color: theme.colors.textSecondary }}
						>
							Manage and update firmware for your connected devices across the building.
						</p>
					</div>
				</div>

				{/* Update All button — only shown when updates are available */}
				{devicesToUpdate.length > 0 && (
					<button
						onClick={() => scheduleFirmwareUpdate("Now")}
						className="flex items-center gap-2 px-8 py-2 rounded-full border border-[rgba(203,175,135,1)] text-[rgba(255,255,255,1)] text-[13px] font-medium bg-[rgba(201,163,95,1)] transition-colors whitespace-nowrap"
						{...elementProps("Firmware_UpdateAllButton")}
					>
						Update All
					</button>
				)}
			</div>

			{/* Content */}
			{networkError ? (
				<div style={{ flex: 1, position: "relative", minHeight: 0 }}>
					<NetworkErrorScreen
						loading={false}
						error={networkError}
						onRetry={runInitialFetch}
						theme={theme}
						style={{ position: "absolute", inset: 0 }}
					/>
				</div>
			) : devicesToUpdate.length > 0 ? (
				<div className="flex flex-col flex-1 justify-between">
					<div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
						{devicesToUpdate.map((device, idx) => (
							<div
								key={device?.deviceId || idx}
								className="flex flex-col gap-3 px-5 py-4 bg-white rounded-xl"
								style={{
									backgroundColor: theme.colors.card1,
								}}
							>
								<div className="flex flex-col gap-1 flex-1">
									<p
										className="text-[14px] text-[#323232] m-0"
										style={{ color: theme.colors.textSecondary }}
									>
										Name: <span className="font-medium">{device?.name}</span>
									</p>
									<p className="text-[14px]  m-0" style={{ color: theme.colors.textSecondary }}>
										Current Firmware Version: <span className="font-medium">{curr_firm_ver[idx]}</span>
									</p>
								</div>
							</div>
						))}
					</div>
					<div className="flex self-center items-center gap-3 w-[50%] justify-center mt-10">
						<p
							className="flex text-center text-[12px]"
							style={{ color: theme.colors.textSecondary }}
						>
							<span className="font-semibold mr-1" style={{ color: theme.colors.primaryBrand }}>
								Note:
							</span>
							Firmware update will be triggered only for devices with active connectivity. Devices
							without connectivity will not be updated.
						</p>
					</div>
				</div>
			) : (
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
			)}
		</div>
	);
};

export default Firmware_Screen;
