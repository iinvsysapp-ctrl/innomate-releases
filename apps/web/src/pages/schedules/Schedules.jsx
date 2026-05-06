import { elementProps } from "@packages/shared";
/**
 * Schedules Page
 */

const Schedules = () => {
	return (
		<div
          {...elementProps("Schedules_Container")} className="schedules-page">
			<h2>Schedules</h2>
			{/* TODO: Implement schedule management */}
			<p>Manage device schedules</p>
		</div>
	);
};

export default Schedules;
