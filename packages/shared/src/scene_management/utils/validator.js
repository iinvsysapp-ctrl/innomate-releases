const SCENE_NAME_REGEX = /^[A-Za-z0-9_-]+$/;

export const getSceneNameError = (name) => {
	const trimmed = (name || "").trim();
	if (!trimmed) return "Please enter a scene name";
	if (trimmed.length < 2 || trimmed.length > 20) return "Scene name must be 2-20 characters";
	if (!SCENE_NAME_REGEX.test(trimmed)) {
		return "Scene name can use only letters, numbers, - or _";
	}
	return "";
};
