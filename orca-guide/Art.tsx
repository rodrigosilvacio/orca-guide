export function Art() {
  return (
    <svg className="art" viewBox="0 0 700 450" aria-hidden="true">
      <defs>
        <radialGradient id="halo">
          <stop stopColor="#0ec7c1" stopOpacity=".28" />
          <stop offset="1" stopColor="#0ec7c1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fade">
          <stop stopColor="#19e0ce" stopOpacity="0" />
          <stop offset=".35" stopColor="#26efd1" />
          <stop offset=".73" stopColor="#14a7bb" />
          <stop offset="1" stopColor="#1486be" stopOpacity="0" />
        </linearGradient>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r=".9" fill="#65d5de" opacity=".32" />
        </pattern>
      </defs>
      <ellipse cx="375" cy="229" rx="329" ry="219" fill="url(#halo)" />
      <path fill="url(#dots)" d="M103 44H630V385H103Z" />
      {[158, 191].map((r) => (
        <circle
          key={r}
          cx="379"
          cy="221"
          r={r}
          fill="none"
          stroke="#3ba1b0"
          opacity=".34"
          strokeDasharray={r === 191 ? "3 7" : "none"}
        />
      ))}
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${218 + i * 4} C203 ${122 + i * 7} 308 ${509 - i * 2} 492 ${294 + i * 2} S680 ${186 + i * 5} 749 ${210 + i * 3}`}
          stroke="url(#fade)"
          fill="none"
          opacity={0.65 - i * 0.014}
          strokeWidth=".9"
        />
      ))}
      <g stroke="#64ffdf">
        {[
          [175, 143],
          [425, 37],
          [598, 265],
          [366, 394],
          [112, 330],
          [566, 73],
        ].map(([x, y]) => (
          <path key={x} d={`M${x - 5} ${y}h10m-5 -5v10`} />
        ))}
      </g>
      <g
        strokeLinejoin="round"
        stroke="#40dece"
        strokeWidth="1.4"
        fill="#041123"
      >
        <path d="M197 299L163 252 115 244 147 282 178 307 131 326 99 369 163 356 214 322 275 288 355 273 438 241 510 196 566 158 573 136 563 115 538 99 489 92 427 99 368 118 330 84 276 65 305 112 308 150 268 187 230 244Z" />
        <path
          fill="#103854"
          stroke="none"
          d="M197 299L230 244 268 187 308 150 305 112 276 65 330 84 368 118 427 99 489 92 538 99 563 115 471 113 391 146 312 168 261 234Z"
        />
        <path
          fill="#167986"
          stroke="none"
          d="M230 244L268 187 308 150 368 118 427 99 489 92 538 99 455 105 354 141 288 181Z M276 65L330 84 368 118 326 100Z M99 369L131 326 178 307 144 338Z"
        />
        <path
          fill="#183049"
          stroke="none"
          d="M308 150L326 100 276 65 305 112Z M288 181L391 146 315 215 230 244Z M115 244L163 252 197 299 151 267Z M538 99L563 115 573 136 510 113Z"
        />
        <path
          fill="#f0ffff"
          stroke="none"
          d="M565 154L510 196 438 241 355 273 275 288 214 322 263 278 297 264 270 256 298 234 346 245 409 218 465 177 510 172Z M430 157L452 136 490 127 504 131 486 148 448 158Z"
        />
        <path
          fill="#86d8e0"
          stroke="none"
          d="M565 154L510 196 438 241 355 273 275 288 214 322 277 279 356 253 431 228 490 192Z M270 256L298 234 316 240Z M430 157L486 148 448 158Z"
        />
        <path
          d="M405 201L392 248 401 297 425 330 444 323 455 293 449 239 435 208"
          stroke="#58bccc"
        />
        <path
          fill="#153751"
          stroke="none"
          d="M405 201L392 248 401 297 425 330 411 258 435 208 455 293 449 239 435 208Z"
        />
        <path
          d="M197 299L288 181 354 141 471 113 538 99M230 244L315 215 391 146 471 113 427 99M288 181L315 215 298 234M391 146L405 201 315 215M308 150L326 100 354 141M455 293L411 258 425 330M163 356L144 338 214 322 197 299 115 244M471 113L510 172 563 115"
          fill="none"
          opacity=".33"
          strokeWidth=".8"
        />
        <circle cx="514" cy="150" r="2" fill="#8cfff1" />
      </g>
    </svg>
  );
}
