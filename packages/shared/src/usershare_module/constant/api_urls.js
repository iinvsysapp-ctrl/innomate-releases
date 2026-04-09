const USER_SHARE_API = {
	//New APIs
	GET_SHARED_TO_ME: "v3/shared/shared-to-me",
	POST_SHARE: "v3/shared/share-location",
	GET_SHARED_BY_ME: "v3/shared/shared-by-me",
	GET_HIERARCHY_DETAILS: "v3/locations/child-locations",
	GET_LIST_OF_DEVICES: "v3/devices/list-of-device",
	REMOVE_SPECIFIC_ACCESS: "v3/shared/remove-shared",
	GET_SHARED_HIERARCHY_LIST: "v3/shared/location",
	DELETE_SHARED_USER: "v3/shared/remove-shared-user",

	//Old APIs
	GET_SHARED_ME: "control/shrd-to-me",
	GET_SHARED_USERS: "control/shrd-users",
	GET_SHARED_USER_COUNT: "control/shrd-usr-cnt",
	GET_HIERARCHY_LEVEL: "users/get-hierarchy-level",
	// DELETE_SHARED_USER: "control/rm-shr-usr",
	GET_SHARED_HIERARCHY_SPECIFIC: "control/shrd-hier",
	// REMOVE_SPECIFIC_ACCESS: "control/rm-shr-dvs",
	EDIT_SPECIFIC_ACCESS: "control/edit-shr-dvs",
	GET_TOP_HIERARCHY: "users/get-top-hierarchy",
	GET_SUB_HIERARCHY: "users/get-sub-hierarchy",

	// geting device list

	GET_SHARED_HIERARCHY: ({ user_id, location_id }) =>
		`v3/shared/location?assignedFrom=${user_id}&location_id=${location_id}`,
};

export { USER_SHARE_API };
