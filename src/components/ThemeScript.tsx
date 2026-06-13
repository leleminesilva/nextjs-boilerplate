// Runs synchronously before first paint — prevents theme flash.
// Reads the crm-theme cookie set by the aparência Server Action.
export function ThemeScript() {
  const script = `(function(){
    function getCookie(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):null}
    var t=getCookie('crm-theme')||'system';
    var p=getCookie('crm-primary')||'blue';
    var root=document.documentElement;
    if(t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches)){root.classList.add('dark')}
    else{root.classList.remove('dark')}
    if(p&&p!=='blue'){root.setAttribute('data-primary',p)}
    else{root.removeAttribute('data-primary')}
  })()`

  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
