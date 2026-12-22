import { useState } from "react";

function Avatar({ initials, className = "", src }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const imageFailed = failedSrc === src;

  return (
    <span className={`avatar ${className}`} aria-hidden="true">
      {src && !imageFailed
        ? <img src={src} alt="" onError={() => setFailedSrc(src)} />
        : initials}
    </span>
  );
}

export default Avatar;
