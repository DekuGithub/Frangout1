export function SilkWaveBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 420 900"
        className="w-full h-full object-cover"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-60 120C60 40 210 210 460 95L460 290C240 375 95 215 -60 320Z"
          fill="rgba(255, 255, 255, 0.45)"
          className="dark:fill-rose-300/5"
        />
        <path
          d="M-40 420C110 310 255 495 470 365L470 540C250 645 95 480 -40 585Z"
          fill="rgba(255, 255, 255, 0.45)"
          className="dark:fill-rose-300/5"
        />
        <path
          d="M-50 690C95 605 245 770 470 645L470 860C240 935 80 785 -50 880Z"
          fill="rgba(255, 255, 255, 0.38)"
          className="dark:fill-rose-300/5"
        />
      </svg>
    </div>
  );
}
