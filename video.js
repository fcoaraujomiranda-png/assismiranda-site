// Reconhece links do YouTube, Vimeo, Google Drive e Instagram (usado pelo site e pelo painel)
function lerVideo(endereco) {
  let u;
  try { u = new URL(String(endereco).trim()); } catch (e) { return null; }
  const host = u.hostname.replace(/^(www|m)\./, '');
  const partes = u.pathname.split('/').filter(Boolean);
  let id = null;
  if (host === 'youtu.be') id = partes[0];
  if (host === 'youtube.com') id = ['shorts', 'embed', 'live'].includes(partes[0]) ? partes[1] : u.searchParams.get('v');
  if (id && /^[\w-]{11}$/.test(id)) return {
    player: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0',
    capa: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
    vertical: partes[0] === 'shorts'
  };
  if (host === 'vimeo.com' && /^\d+$/.test(partes[0] || '')) {
    const chave = /^\w+$/.test(partes[1] || '') ? '&h=' + partes[1] : '';
    return { player: 'https://player.vimeo.com/video/' + partes[0] + '?autoplay=1' + chave, capa: '', vertical: false };
  }
  if (host === 'instagram.com') {
    // aceita /reel/CODIGO, /p/CODIGO e /usuario/reel/CODIGO
    const i = partes.findIndex(p => ['reel', 'reels', 'p', 'tv'].includes(p));
    const cod = i >= 0 && i <= 1 ? partes[i + 1] : null;
    if (cod && /^[\w-]{5,}$/.test(cod)) return {
      player: 'https://www.instagram.com/' + (partes[i] === 'p' ? 'p' : 'reel') + '/' + cod + '/embed/',
      capa: '', vertical: true, instagram: true
    };
  }
  if (host === 'drive.google.com') {
    const arq = partes[0] === 'file' && partes[1] === 'd' ? partes[2]
      : ['open', 'uc'].includes(partes[0]) ? u.searchParams.get('id') : null;
    if (arq && /^[\w-]{10,}$/.test(arq)) {
      const rk = u.searchParams.get('resourcekey');
      const extra = rk && /^[\w-]+$/.test(rk) ? '&resourcekey=' + rk : '';
      return {
        player: 'https://drive.google.com/file/d/' + arq + '/preview' + extra.replace('&', '?'),
        capa: 'https://drive.google.com/thumbnail?id=' + arq + '&sz=w640' + extra,
        vertical: false
      };
    }
  }
  return null;
}