const path = require("path");

module.exports = {
	entry: "./src/index.js", // Entry point for your application
	output: {
		path: path.resolve(__dirname, "dist"), // Output directory
		filename: "bundle.js", // Output filename
	},
	module: {
		rules: [
			{
				test: /\.(js|jsx)$/, // Files to be handled
				exclude: /node_modules/, // Exclude node_modules folder
				use: {
					loader: "babel-loader", // Use Babel loader for transpilation
				},
			},
			{
				test: /\.svg$/, // Rule for handling SVG files
				use: ["@svgr/webpack"], // Use @svgr/webpack loader
			},
			{
				test: /\.css$/, // Rule for handling CSS files
				use: ["style-loader", "css-loader"], // Use style-loader and css-loader
			},
		],
	},
	resolve: {
		extensions: [".js", ".jsx"], // Resolve these extensions
		fallback: {
			https: require.resolve("https-browserify"),
			fs: false, // Set fs to false as it's not supported in browsers
			stream: require.resolve("stream-browserify"),
		},
	},
	devServer: {
		contentBase: path.join(__dirname, "dist"), // Serve content from the 'dist' directory
		compress: true, // Enable compression
		port: 9000, // Port number
	},
};
