import { useState } from 'react';
import { PLACEHOLDER_IMAGE } from '../../utils/placeholder.js';

function ImageWithFallback({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  const showPlaceholder = !src || failed;

  return (
    <img
      className={className}
      src={showPlaceholder ? PLACEHOLDER_IMAGE : src}
      alt={showPlaceholder ? `${alt} — нет фото` : alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

// key={src} сбрасывает флаг ошибки, если у объявления сменилась картинка
export default function AdImage(props) {
  return <ImageWithFallback key={props.src || 'empty'} {...props} />;
}
