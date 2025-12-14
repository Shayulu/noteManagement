module.exports = {
	configureWebpack: {
		// Silence noisy third-party warnings we can't fix locally
		ignoreWarnings: [
			/Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/,
			/autoprefixer: Gradient has outdated direction syntax/
		],
		module: {
			// Suppress dynamic require critical warnings from third-party bundles
			exprContextCritical: false,
			unknownContextCritical: false
		}
	}
};
