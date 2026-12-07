export default function Logo({
  className = "",
  markClass = "bg-[#c9a0ff]",
  compact = false,
}: {
  className?: string;
  markClass?: string;
  /** smaller on narrow phones (navbar) */
  compact?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2 min-[400px]:gap-2.5 ${className}`}>
      <span
        aria-hidden
        className={`block ${compact ? "h-[30px] w-[26px] min-[400px]:h-[35px] min-[400px]:w-[31px]" : "h-[40px] w-[35px]"} ${markClass}`}
        style={{
          WebkitMaskImage: "url(/img/logo-mark.png)",
          maskImage: "url(/img/logo-mark.png)",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
        }}
      />
      <span
        className={`logo-word inline-block max-w-[180px] overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${compact ? "text-[22px] min-[400px]:text-[26px]" : "text-[30px]"} font-semibold leading-none tracking-[-0.035em] text-cream`}
      >
        buckme
      </span>
    </span>
  );
}
