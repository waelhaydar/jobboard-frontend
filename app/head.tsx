'use client'

import Script from 'next/script'

const STATCOUNTER_NOSCRIPT_HTML = `
<div class="statcounter">
  <a title="Web Analytics" href="https://statcounter.com/" target="_blank" rel="noopener">
    <img
      class="statcounter"
      src="https://c.statcounter.com/13182643/0/fe849200/1/"
      alt="Web Analytics"
      referrerpolicy="no-referrer-when-downgrade"
    />
  </a>
</div>
`

export default function Head() {
  return (
    <>
      {/* ✅ Google Fonts */}
      <link
        rel="preload"
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+Phoenician&display=swap"
        as="style"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+Phoenician&display=swap"
        rel="stylesheet"
      />
      <link
        rel="preload"
        href="https://fonts.googleapis.com/css2?family=Uncial+Antiqua&display=swap"
        as="style"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Uncial+Antiqua&display=swap"
        rel="stylesheet"
      />

      {/* ✅ Google AdSense */}
      <Script
        id="google-adsense"
        async
        strategy="afterInteractive"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4743085730966739"
        crossOrigin="anonymous"
      />

      {/* ✅ Statcounter Config */}
      <Script id="statcounter-config" strategy="afterInteractive">
        {`
          var sc_project = 13182643;
          var sc_invisible = 1;
          var sc_security = "fe849200";
        `}
      </Script>

      {/* ✅ Statcounter Loader */}
      <Script
        id="statcounter-loader"
        strategy="afterInteractive"
        src="https://www.statcounter.com/counter/counter.js"
      />

      {/* ✅ NoScript fallback */}
      <noscript dangerouslySetInnerHTML={{ __html: STATCOUNTER_NOSCRIPT_HTML }} />
    </>
  )
}
