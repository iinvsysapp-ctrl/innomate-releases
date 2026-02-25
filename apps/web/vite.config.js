import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import envCompatible from "vite-plugin-env-compatible";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "VITE_");
	const socketTarget =
		env.VITE_DEV_SOCKET_IO_ADDRESS_FALSE ||
		env.VITE_STAGE_SOCKET_IO_ADDRESS_FALSE ||
		"http://ftp.iinvsys.com:55540";

	return {
		plugins: [
			react({
				include: [/\.jsx?$/, /\.tsx?$/, /packages\/shared/],
			}),
			envCompatible(),
			tailwindcss(),
		],
		server: {
			host: true,
			port: 3000,
			fs: {
				allow: [
					// allow monorepo root & packages
					path.resolve(__dirname, "../.."),
				],
			},
			// Proxy socket.io requests to avoid CORS in dev
			// Browser → localhost:3000/socket.io → ftp.iinvsys.com (server-to-server, no CORS)
			proxy: {
				"/socket.io": {
					target: socketTarget,
					ws: true, // proxy WebSocket upgrades too
					changeOrigin: true,
				},
			},
		},
		resolve: {
			alias: {
				"@packages": path.resolve(__dirname, "../../packages"),
				// Shared web-desktop aliases (from packages/shared/src/web-desktop)
				"@shared": path.resolve(__dirname, "../../packages/shared/src/web-desktop"),
				"@components": path.resolve(__dirname, "../../packages/shared/src/web-desktop/components"),
				"@pages": path.resolve(__dirname, "../../packages/shared/src/web-desktop/pages"),
				"@assets": path.resolve(__dirname, "../../packages/shared/src/web-desktop/assets"),
				"@hooks": path.resolve(__dirname, "../../packages/shared/src/web-desktop/hooks"),
				"@layouts": path.resolve(__dirname, "../../packages/shared/src/web-desktop/layouts"),
				"@routes": path.resolve(__dirname, "../../packages/shared/src/web-desktop/routes"),
				"@services": path.resolve(__dirname, "../../packages/shared/src/web-desktop/services"),
				"@store": path.resolve(__dirname, "../../packages/shared/src/web-desktop/Store"),
				"@utils": path.resolve(__dirname, "../../packages/shared/src/web-desktop/utils"),
				"@socket": path.resolve(__dirname, "../../packages/shared/src/web-desktop/InstantSocket"),
				"@config": path.resolve(
					__dirname,
					"../../packages/shared/src/web-desktop/Application_Configuration_Modules",
				),
			},
			// Add this to help Vite find dependencies
			dedupe: ["react", "react-dom", "react-redux"],
		},
		optimizeDeps: {
			include: ["@packages/shared", "react-redux", "react", "react-dom"],
			force: true,
		},
	};
});
