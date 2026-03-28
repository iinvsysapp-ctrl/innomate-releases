const TimeZonePanel = () => {
	return (
		<div className="space-y-6">
			{/* Heading */}
			<div>
				<h2 className="text-2xl font-semibold text-[#1f1f1f]">Time Zone Configuration</h2>
				<p className="text-sm text-gray-500 mt-1">
					Configure your region and time zone for accurate device operation.
				</p>
			</div>

			{/* Card */}
			<div className="bg-[#f6f6f6] rounded-3xl p-6 space-y-6">
				{/* Region */}
				<div>
					<h3 className="text-lg font-semibold text-[#2b2b2b] mb-3">Region</h3>

					<div className="relative">
						<select className="w-full appearance-none rounded-xl bg-[#eaeaea] px-4 py-3 outline-none">
							<option value=""></option>
						</select>

						{/* Dropdown Arrow */}
						<span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">▼</span>
					</div>
				</div>

				{/* Time Zone */}
				<div>
					<h3 className="text-lg font-semibold text-[#2b2b2b] mb-3">Time Zone</h3>

					<div className="relative">
						<select className="w-full appearance-none rounded-xl bg-[#eaeaea] px-4 py-3 outline-none">
							<option value=""></option>
						</select>

						{/* Dropdown Arrow */}
						<span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">▼</span>
					</div>
				</div>
			</div>

			{/* Save Button */}
			<div className="flex justify-end">
				<button className="bg-[#c9a35f] text-white px-6 py-2 rounded-xl font-medium hover:opacity-90 transition">
					Save Changes
				</button>
			</div>
		</div>
	);
};

export default TimeZonePanel;
