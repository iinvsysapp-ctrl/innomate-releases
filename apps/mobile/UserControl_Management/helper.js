import { AVATARS_BG } from "../config/theme";

// const toPascalCase = (str) =>
//  str
//   ?.split(" ")
//   .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
//   .join(" ");

const toPascalCase = (str) => str;

const getColorIndexFromUserId = (userId) => {
	let hash = 5381;
	for (let i = 0; i < userId?.length; i++) {
		hash = (hash << 5) + hash + userId.charCodeAt(i); // hash * 33 + c
	}

	const index = Math.abs(hash) % AVATARS_BG.length;
	return index;
};

const getColorFromUserId = (userId) => {
	const index = getColorIndexFromUserId(userId);
	return AVATARS_BG[index];
};

export { toPascalCase, getColorFromUserId };
