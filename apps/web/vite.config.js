import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";
import tailwindcss from "@tailwindcss/vite";

// ─── All React Native packages that must never be bundled for web ─────────────
const RN_PACKAGES = [
	"react-native",
	"react-native-fs",
	"react-native-share",
	"react-native-root-toast",
	"react-native-device-info",
	"react-native-svg",
	"react-native-camera",
	"react-native-video",
	"@react-native-async-storage/async-storage",
	"@react-native-community/rxjs",
	"@react-native-community/rxjs/operators",
	"@env",
];

function nativeModuleBlockerPlugin() {
	const NATIVE_RE = /\.native(\.[jt]sx?)?$/;

	return {
		name: "block-native-modules",
		enforce: "pre",

		// Called for every module id — works both in Vite's own pipeline AND
		// inside esbuild's pre-bundler (optimizeDeps).
		resolveId(id) {
			// Block any import that resolves to a .native.* file
			if (NATIVE_RE.test(id)) {
				return "\0native-stub";
			}
			// Block react-native packages by exact name or sub-path
			if (RN_PACKAGES.some((pkg) => id === pkg || id.startsWith(pkg + "/"))) {
				return "\0rn-package-stub";
			}
		},

		load(id) {
			if (id === "\0native-stub" || id === "\0rn-package-stub") {
				// Return an empty module — safe no-op for any web consumer
				return "export default {};";
			}
		},
	};
}

const apiServiceDir = path.resolve(
	__dirname,
	"../../packages/shared/src/commonService/apiService",
);

export default defineConfig({
	base: "./",

	plugins: [
		// Must be FIRST so it intercepts before react/esbuild touches native files
		nativeModuleBlockerPlugin(),
		react({
			include: [/\.jsx?$/, /\.tsx?$/, /packages\/shared/],
		}),
		envCompatible(),
		tailwindcss(),
	],

	server: {
		host: true,
		port: 3000,
		open: true,

		fs: {
			allow: [path.resolve(__dirname, "../..")],
		},
		// ── Dev proxy: forward socket.io traffic to the real server ──────────
		// In dev mode the socket connects to "" (same origin = localhost:3000).
		// Without this proxy the handshake hits Vite which has no socket server
		// and every socket.on() listener silently never fires.
		proxy: {
			"/socket.io": {
				target: "http://ftp.iinvsys.com:55540",
				ws: true, // upgrade HTTP → WebSocket
				changeOrigin: true,
				secure: false, // allow self-signed certs on the target
			},
		},
	},

	resolve: {
		// .web.jsx / .web.js MUST come before .jsx / .js so platform stubs win
		extensions: [".web.jsx", ".web.js", ".jsx", ".js", ".ts", ".tsx", ".json"],

		alias: {
			// Resolve ./env inside apiService to the web version
			[path.join(apiServiceDir, "env")]: path.join(apiServiceDir, "env.web.js"),
			"@packages": path.resolve(__dirname, "../../packages"),
			"@packages/shared/src/commonAssets/images": path.resolve(
				__dirname,
				"../../packages/shared/src/commonAssets/images.js",
			),
			// Shared web-desktop aliases (from packages/shared/src/web-desktop)
			// "@shared": path.resolve(__dirname, "../../packages/shared/src/web-desktop"),
			// "@components": path.resolve(__dirname, "../../packages/shared/src/web-desktop/components"),
			// "@pages": path.resolve(__dirname, "../../packages/shared/src/web-desktop/pages"),
			// "@assets": path.resolve(__dirname, "../../packages/shared/src/web-desktop/assets"),
			// "@hooks": path.resolve(__dirname, "../../packages/shared/src/web-desktop/hooks"),
			// "@layouts": path.resolve(__dirname, "../../packages/shared/src/web-desktop/layouts"),
			// "@routes": path.resolve(__dirname, "../../packages/shared/src/web-desktop/routes"),
			// "@services": path.resolve(__dirname, "../../packages/shared/src/web-desktop/services"),
			// "@store": path.resolve(__dirname, "../../packages/shared/src/web-desktop/Store"),
			// "@utils": path.resolve(__dirname, "../../packages/shared/src/web-desktop/utils"),
			// "@socket": path.resolve(__dirname, "../../packages/shared/src/web-desktop/InstantSocket"),
			// "@config": path.resolve(
			// 	__dirname,
			// 	"../../packages/shared/src/web-desktop/Application_Configuration_Modules",
			// ),
		},

		dedupe: ["react", "react-dom", "react-redux"],
	},

	optimizeDeps: {
		// ─── Exclude all RN packages from esbuild pre-bundling ───────────────
		exclude: [...RN_PACKAGES],

		// ─── Do NOT include @packages/shared here ────────────────────────────
		// When it's in `include`, esbuild pre-bundles the ENTIRE shared tree
		// (including .native.js siblings) before our plugin can block them.
		// Leaving it out means Vite resolves shared imports on-demand through
		// its own resolver, which correctly prioritises .web.js files.
		include: ["react-redux", "react", "react-dom"],

		force: true,

		esbuildOptions: {
			loader: { ".js": "jsx" },
			// Belt-and-suspenders: also mark RN packages external inside esbuild
			external: RN_PACKAGES,
		},
	},
});
