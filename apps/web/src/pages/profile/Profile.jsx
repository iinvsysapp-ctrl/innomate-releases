/**
 * Profile Page
 */

import { elementProps } from "@packages/shared";

const Profile = () => {
	return (
		<div className="profile-page" {...elementProps("Profile_Container")}>
			<h2>Profile</h2>
			{/* TODO: Implement user profile */}
			<p>Manage your profile</p>
		</div>
	);
};

export default Profile;
