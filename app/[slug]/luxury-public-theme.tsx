const LUXURY_PUBLIC_BG = '#0E0E0D'

export function LuxuryPublicThemeReset() {
  const script = `
    (function() {
      var root = document.documentElement;
      root.setAttribute('data-public-template', 'luxury-editorial');
      root.style.setProperty('--app-bg', '${LUXURY_PUBLIC_BG}');
      root.style.backgroundColor = '${LUXURY_PUBLIC_BG}';
      if (document.body) {
        document.body.style.backgroundColor = '${LUXURY_PUBLIC_BG}';
      }
    })();
  `

  return <script dangerouslySetInnerHTML={{ __html: script }} suppressHydrationWarning />
}
