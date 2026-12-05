export function DelhiSkyline() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 420 112"
        className="w-full h-[96px] block"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 112V82H14V68H22V82H34V58L38 46L42 58V82H54V72H66V82H76V56C76 56 86 41 96 41C106 41 116 56 116 56V82H124V45L127 24L130 45V82H140V70H154V60H174V70H184V82H196V54H203V44H219V54H226V82H238V62H248V34L253 16L258 34V62H268V82H278V66H284C284 66 293 52 303 52C313 52 322 66 322 66V82H334V58H352V72H366V48L370 30L374 48V72H388V64H404V76H420V112H0Z"
          fill="#9E1946"
          fillOpacity="0.85"
        />
        {/* India Gate Arch detail */}
        <path
          d="M206 82V66C206 62.5 208.5 60 211 60C213.5 60 216 62.5 216 66V82H206Z"
          fill="#E05282"
          fillOpacity="0.65"
        />
        {/* Dome finials */}
        <path
          d="M96 41V34M303 52V46"
          stroke="#9E1946"
          strokeOpacity="0.85"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
