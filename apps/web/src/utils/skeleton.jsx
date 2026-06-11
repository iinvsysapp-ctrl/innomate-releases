// utils/skeleton.jsx — shared skeleton primitives for dashboard loaders

const KEYFRAME = `
@keyframes skeletonShimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}`;

/**
 * A single shimmer rectangle.
 * Pass width / height / borderRadius / style as needed.
 */
export const SkeletonBox = ({ width = "100%", height = 16, borderRadius = 8, style = {} }) => (
  <>
    <style>{KEYFRAME}</style>
    <div
      style={{
        width,
        height,
        borderRadius,
        background: "linear-gradient(90deg, var(--sk-base, #e5e7eb) 25%, var(--sk-shine, #f3f4f6) 50%, var(--sk-base, #e5e7eb) 75%)",
        backgroundSize: "200% 100%",
        animation: "skeletonShimmer 1.5s ease-in-out infinite",
        flexShrink: 0,
        ...style,
      }}
    />
  </>
);

/**
 * Wraps children with CSS variables so dark mode gets a darker shimmer.
 * Use once per skeleton block (e.g. around the whole card).
 */
export const SkeletonTheme = ({ isDark, children, style = {} }) => (
  <div
    style={{
      "--sk-base": isDark ? "#2a2a2a" : "#e5e7eb",
      "--sk-shine": isDark ? "#3a3a3a" : "#f3f4f6",
      ...style,
    }}
  >
    {children}
  </div>
);
