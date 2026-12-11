import { useEffect } from 'react';

export function SeoHead({ title, description, image }) {
  useEffect(() => {
    const fullTitle = title ? `${title}` : 'Software Engineer Portfolio';
    document.title = fullTitle;

    const setMeta = (attr, key, val) => {
      if (!val) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };

    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
    }
    setMeta('property', 'og:title', fullTitle);
    if (image) {
      setMeta('property', 'og:image', image);
    }
  }, [title, description, image]);

  return null;
}
