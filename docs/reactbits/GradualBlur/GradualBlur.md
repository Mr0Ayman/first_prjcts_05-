// Component added by Ansh - github.com/ansh-dhanani

import GradualBlur from './GradualBlur';

<section style={{ position: 'relative', height: 500, overflow: 'hidden' }}>
  <div style={{ height: '100%', overflowY: 'auto' }}>
    {/* Scrolling content */}
  </div>

  <GradualBlur
    position="bottom"
    height="6rem"
    strength={2}
    layers={8}
    curve="linear"
    exponential
    tint="rgba(18, 15, 23, 0.6)"
    autoHide
    target="parent"
    opacity={1}
    saturation={1}
    hoverIntensity={1}
/>
</section>