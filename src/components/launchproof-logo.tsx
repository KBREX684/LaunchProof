export function LaunchProofLogo() {
  return (
    <span className="lp-logo-mark" aria-hidden="true">
      <svg
        className="h-9 w-9"
        viewBox="0 0 40 40"
        role="img"
        focusable="false"
      >
        <rect
          x="3.5"
          y="3.5"
          width="33"
          height="33"
          rx="8"
          className="fill-white stroke-ink"
          strokeWidth="1.6"
        />
        <path
          className="lp-logo-path"
          d="M13 10.5h9.5l4.5 4.5v14.5H13z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          className="lp-logo-path"
          d="M22.5 10.5V15H27"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          className="lp-logo-path"
          d="M16.5 21.1l2.5 2.5 5.2-6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.1"
        />
        <path
          d="M16.5 28h7"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.6"
          opacity="0.36"
        />
      </svg>
    </span>
  )
}
