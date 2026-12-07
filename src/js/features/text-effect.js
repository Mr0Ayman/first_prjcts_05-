function applyTextEffect(element, delay = 0) {
  if (!element || element.classList.contains('text-effect-words')) return;
  const nodes = Array.from(element.childNodes).map(node => ({
    emphasis: node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM',
    text: node.textContent
  }));
  element.textContent = '';
  element.classList.add('text-effect-words');
  let wordIndex = 0;

  const appendWords = (parent, text) => text.match(/\S+|\s+/g)?.forEach(part => {
    if (/^\s+$/.test(part)) {
      parent.appendChild(document.createTextNode(part));
      return;
    }
    const wrapper = document.createElement('span');
    const inner = document.createElement('span');
    wrapper.className = 'word-wrap';
    inner.className = 'word-inner';
    inner.textContent = part;
    inner.style.animationDelay = `${delay + wordIndex++ * 0.08}s`;
    wrapper.appendChild(inner);
    parent.appendChild(wrapper);
  });

  nodes.forEach(node => {
    if (!node.emphasis) {
      appendWords(element, node.text);
      return;
    }
    const emphasis = document.createElement('em');
    appendWords(emphasis, node.text);
    element.appendChild(emphasis);
  });
}

export function initializeTextEffects() {
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle && !heroTitle.closest('.hero--home') && !document.documentElement.classList.contains('intro-active')) {
    applyTextEffect(heroTitle, 0.1);
    requestAnimationFrame(() => {
      setTimeout(() => heroTitle.classList.add('is-revealed'), 60);
    });
  }

  document.querySelectorAll('.sec-title:not(.hero-title)').forEach(applyTextEffect);
}
