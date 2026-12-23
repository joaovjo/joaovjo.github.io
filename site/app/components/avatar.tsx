import { cn } from "../utils/cn.ts";

/**
 * Avatar served from small pre-resized variants (64/128 px) instead of the
 * original 353 KB photo, with srcset so each slot downloads only what it needs.
 */
export function Avatar({
	size,
	alt = "",
	className,
	loading = "lazy",
}: {
	size: number;
	alt?: string;
	className?: string;
	loading?: "lazy" | "eager";
}) {
	return (
		<img
			className={cn(
				"block shrink-0 rounded-full border border-line-strong object-cover",
				className,
			)}
			src="/assets/avatar-128.jpg"
			srcSet="/assets/avatar-64.jpg 64w, /assets/avatar-128.jpg 128w"
			sizes={`${size}px`}
			width={size}
			height={size}
			alt={alt}
			loading={loading}
			decoding="async"
		/>
	);
}
