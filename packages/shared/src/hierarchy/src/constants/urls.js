/**
 * Auth-related URL endpoints.
 * Used across mobile, desktop, and web apps.
 */
export const HIERARCHY_SUB_URL = {
	ADD_HIERARCHY: "v3/locations",
	ADD_HIERARCHY_LEVEL: "v3/locations/hierarchy-levels",
	GET_HIERARCHY_LEVEL: "v3/locations/hierarchy-levels",
	GET_CHILD_HIERARCHY: "v3/locations/child-locations",
	DELETE_LEVEL: "v3/locations/levels",
	DELETE_HIERARCHY: "v3/locations/node",
	UPDATE_HIERARCHY: "v3/locations/node",
	ADD_CHILD: "v3/locations/node",
	ROOM_TYPES: "admin/v2/get-room-types",

	// CHECK_USER: (username, signup = true) =>
	// 	`users/get-user?username=${username?.toLowerCase()}&signup=${signup}`,
	// GET_USER_BY_ID: (userId) => `users/${userId}`,
	// GET_USER_DETAILS: (username) => `users/details/${username?.toLowerCase()}`,
};
