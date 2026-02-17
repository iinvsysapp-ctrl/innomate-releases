export const hasEmoji = (text = "") => {
	return /\p{Extended_Pictographic}/u.test(text);
};
