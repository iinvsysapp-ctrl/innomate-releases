import { elementProps } from "@packages/shared";

const Analytics = () => {
	return (
		<div className="analytics-page" {...elementProps("Analytics_Container")}>
			<h2>Analytics</h2>
			{/* TODO: Implement analytics charts */}
			<p>View device analytics</p>
		</div>
	);
};

export default Analytics;
