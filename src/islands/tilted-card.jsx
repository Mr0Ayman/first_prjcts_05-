import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import TiltedCard from '../components/reactbits/TiltedCard/TiltedCard.jsx';

export function mount(root, image) {
  const canTilt = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reactRoot = createRoot(root);
  flushSync(() => reactRoot.render(
    <TiltedCard
      imageSrc={image.src}
      altText={image.alt}
      containerHeight="100%"
      containerWidth="100%"
      imageHeight="100%"
      imageWidth="100%"
      rotateAmplitude={canTilt ? 10 : 0}
      scaleOnHover={canTilt ? 1.03 : 1}
      glare={canTilt ? 0.25 : 0}
      shadow={canTilt ? 0.3 : 0}
      showTooltip={false}
      intro={false}
      gyroscope={false}
    />
  ));
  root.closest('.villa-dialog-image-stage')?.classList.add('is-tilted-ready');
  document.dispatchEvent(new CustomEvent('villa-tilted-ready', { detail: { image: root.querySelector('.tilted-card__img') } }));
  return () => reactRoot.unmount();
}
