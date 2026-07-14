const toTitleCase = (str) => {
	return str.replace(/\w\S*/g, (word) => {
		return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
	});
};

// Deterministic avatar background per user — same palette/hash as the mobile
// config so a user gets the identical color on every platform.
// Kept module-private: the shared theme already exports an AVATARS_BG and a
// second star-export of that name would be ambiguous.
const SCENE_AVATARS_BG = [
	"#A3B18A", // muted olive
	"#C9ADA7", // dusty rose
	"#9A8C98", // soft mauve
	"#A5A58D", // gray olive
	"#B5C0D0", // light steel blue
	"#DDBEA9", // warm beige
	"#C7D2FE", // soft blue
	"#B7B7A4", // muted moss
	"#D3C0CD", // pastel lavender
	"#BFD8AF", // light sage
	"#E8DFF5", // gentle lilac
	"#CAD2C5", // sage gray
	"#F4E1D2", // creamy peach
	"#C1D3C9", // seafoam gray
	"#D6CCC2", // light taupe
	"#CED4DA", // light gray-blue
	"#D9E4DD", // foggy green
	"#E3D5CA", // blush beige
	"#B8B8FF", // soft periwinkle
	"#AFCBFF", // pale sky blue
];

const getColorFromUsername = (username) => {
	let hash = 5381;
	for (let i = 0; i < username?.length; i++) {
		hash = (hash << 5) + hash + username.charCodeAt(i); // hash * 33 + c
	}
	return SCENE_AVATARS_BG[Math.abs(hash) % SCENE_AVATARS_BG.length];
};

export { toTitleCase, getColorFromUsername };
