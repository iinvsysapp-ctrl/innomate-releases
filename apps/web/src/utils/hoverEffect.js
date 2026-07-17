// utils/hoverEffect.js

/**
 * Builds onMouseEnter/onMouseLeave handlers for chip/button-style elements.
 * Plain function (not a hook) so it can be safely called per-item inside a .map().
 *
 * @param {boolean} isActive
 * @param {object} config
 * @param {string} config.hoverBg
 * @param {string} config.restBg
 * @param {string} [config.hoverTranslateY="-2px"]
 * @param {string} [config.restTranslateY="0"]
 * @param {string} [config.hoverShadow="0 4px 10px rgba(0,0,0,0.12)"]
 * @param {string} [config.restShadow="0 2px 6px rgba(0,0,0,0.08)"]
 */
export function createHoverHandlers(isActive, config) {
	const {
		hoverBg,
		restBg,
		hoverTranslateY = "-2px",
		restTranslateY = "0",
		hoverShadow = "0 4px 10px rgba(0,0,0,0.12)",
		restShadow = "0 2px 6px rgba(0,0,0,0.08)",
	} = config;

	return {
		onMouseEnter: (e) => {
			if (isActive) return;
			e.currentTarget.style.backgroundColor = hoverBg;
			e.currentTarget.style.transform = `translateY(${hoverTranslateY})`;
			e.currentTarget.style.boxShadow = hoverShadow;
		},
		onMouseLeave: (e) => {
			if (isActive) return;
			e.currentTarget.style.backgroundColor = restBg;
			e.currentTarget.style.transform = `translateY(${restTranslateY})`;
			e.currentTarget.style.boxShadow = restShadow;
		},
	};
}
