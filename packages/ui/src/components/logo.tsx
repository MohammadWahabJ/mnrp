import React from "react";

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      width="172"
      height="80"
      viewBox="0 0 172 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M159.359 0C166.254 0 171.659 4.05924 171.659 9.24405V16.8202L157.106 22.4799H171.659V31.2268H142.722V18.3784L161.12 11.2222V9.24405C160.607 8.88328 159.986 8.70794 159.359 8.7469H155.03C154.389 8.70362 153.756 8.91342 153.267 9.33122V13.0553H142.722V9.24405C142.722 4.05924 148.128 0 155.03 0H159.359Z"
        fill="currentColor"
      />
      <path
        d="M74.7381 42.1279L94.9119 80H53.3292L38.0276 46.3149V80H0V0.774091H38.0276V33.849L53.3292 0.774091H94.9119L74.745 38.6307H38.0276V42.1279H74.7381Z"
        fill="currentColor"
      />
      <path
        d="M98.5814 79.9983V0.774091H136.609V79.9983H98.5814Z"
        fill="currentColor"
      />
    </svg>
  );
};

export default LogoIcon;