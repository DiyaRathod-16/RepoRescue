import React from "react";
export default function Landscape() {
  return (
    <svg
      aria-hidden="true"
      className="scene"
      viewBox="0 0 660 230"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id="sky">
          <stop stopColor="#103d36" />
          <stop offset="1" stopColor="#28685b" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="#103d36" />
          <stop offset=".45" stopColor="#103d36" stopOpacity="0" />
        </linearGradient>
        <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M36 0H0V36" stroke="#a7f9cb" fill="none" opacity=".13" />
        </pattern>
        <path
          id="tree"
          d="M0 0L-8 18H-4L-13 32H-7L-17 48H-2V55H2V48H17L7 32H13L4 18H8Z"
        />
      </defs>
      <rect width="660" height="230" fill="url(#sky)" />
      <rect width="660" height="230" fill="url(#grid)" />
      <circle cx="480" cy="107" r="73" fill="#fecc80" />
      <circle
        cx="480"
        cy="107"
        r="86"
        fill="none"
        stroke="#ffe5a0"
        opacity=".28"
      />
      <path
        d="M140 173L291 72 342 109 388 80 468 140 577 70 660 112V230H140"
        fill="#589989"
      />
      <path
        d="M92 195L234 120 284 138 385 59 456 121 492 115 562 151 660 86V230H80"
        fill="#297463"
      />
      <path d="M385 59L363 110 316 162 284 138Z" fill="#84c5a0" />
      <path d="M385 59L341 94 367 88 378 95 388 83 417 87Z" fill="#d7f5cd" />
      <path d="M385 59V21" stroke="#fff3d9" strokeWidth="2" />
      <path d="M386 21l33 9-33 10" fill="#ff8d62" />
      <path d="M105 214Q276 97 427 150T660 105V230H105" fill="#164f41" />
      <path d="M168 230Q285 151 462 181T660 138V230" fill="#337e63" />
      <path
        d="M210 230Q320 201 363 178T380 132Q359 118 380 86"
        stroke="#e1ffd2"
        fill="none"
        strokeWidth="2.5"
        strokeDasharray="5 7"
        strokeLinecap="round"
      />
      {[
        [320, 196],
        [390, 150],
        [365, 116],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="5"
          stroke="#cfffad"
          strokeWidth="3"
          fill="#133e34"
        />
      ))}
      <path d="M392 230Q561 167 660 194V230" fill="#0b3933" />
      {[162, 192, 224, 240, 262, 520, 548, 571, 608, 632, 658].map((x, i) => (
        <use
          key={x}
          href="#tree"
          transform={
            "translate(" +
            x +
            " " +
            (x < 300 ? 212 : 203 - (x - 520) * 0.2) +
            ") scale(" +
            [1, 1.4, 0.8, 1.7, 0.9, 0.7, 1.2, 1.7, 1, 2.35, 1.45][i] +
            ") translate(0 -48)"
          }
          fill="#0b3933"
        />
      ))}
      {[
        [224, 55],
        [302, 29],
        [590, 41],
        [523, 28],
        [190, 90],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          d="M-5 0H5M0-5V5"
          stroke="#cdf9c7"
          strokeWidth="2"
        />
      ))}
      <rect width="660" height="230" fill="url(#fade)" />
    </svg>
  );
}
