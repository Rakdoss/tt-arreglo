// Si aun así sale un anuncio, muestra en pantalla por dónde ha podido llegar (para hacer una foto).
const tarde = !!window._yttv; // YouTube ya había arrancado cuando se cargó TizenTube
const conAnuncios = (r) => !!(r && (r.adPlacements?.length || r.adSlots?.length || r.playerAds));

// Debe importarse ANTES que adblock.js: así ve los datos cuando aún no se han limpiado.
let porParse = 0;
let porFetch = 0;
const parse = JSON.parse;
JSON.parse = function () {
  const r = parse.apply(this, arguments);
  if (conAnuncios(r)) porParse++;
  return r;
};

// Response.json() no pasa por JSON.parse: es el camino que nadie limpia.
if (window.Response && Response.prototype.json) {
  const json = Response.prototype.json;
  Response.prototype.json = function () {
    return json.apply(this, arguments).then((r) => {
      if (conAnuncios(r)) porFetch++;
      return r;
    });
  };
}

let visto = false;
setInterval(() => {
  const anuncio = !!document.querySelector('.html5-video-player.ad-showing, .html5-video-player.ad-interrupting');
  if (anuncio && !visto) {
    const aviso = document.createElement('div');
    aviso.id = 'tt-chivato';
    aviso.textContent = `ANUNCIO COLADO · arranque: ${tarde ? 'tarde' : 'a tiempo'} · datos con anuncios: JSON.parse ${porParse}, fetch ${porFetch}`;
    aviso.style.cssText = 'position:fixed;top:4%;left:4%;right:4%;padding:16px;font:28px sans-serif;color:#000;background:#ffd400;z-index:2147483647;text-align:center';
    document.body.appendChild(aviso);
    setTimeout(() => aviso.parentNode && aviso.parentNode.removeChild(aviso), 15000);
  }
  visto = anuncio;
}, 1000);
