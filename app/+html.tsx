import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const css = `
html{color-scheme:light;-webkit-tap-highlight-color:rgba(11,92,107,.15)}
html.dark body{background:#0F1A20}
body{background:#F4F6F7;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
button,[role=button],[role=tab],a,input{touch-action:manipulation}
:focus-visible{outline:3px solid #0B5C6B!important;outline-offset:2px}
@media (max-width:767px){input,textarea{font-size:16px!important}}
@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#F4F6F7" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0F1A20" media="(prefers-color-scheme: dark)" />
        <meta name="description" content="Descubre eventos, actividades y planes cerca de ti con Whatcha Doing Today." />
        <title>Whatcha Doing Today</title>
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('theme');if(t==='dark'||(t!=='light'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)){var d=document.documentElement;d.classList.add('dark');d.style.colorScheme='dark'}}catch(e){}try{var l=localStorage.getItem('lang')||(navigator.language||'es');document.documentElement.lang=l.slice(0,2)==='en'?'en':'es'}catch(e){}" }} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
