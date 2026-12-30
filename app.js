// Monta o site com o que está em conteudo.js (textos, preços, aparência) e dados.js (galeria e vídeos).
// Edite pelo painel em /admin.
(function () {
  // ?previa=1 mostra o rascunho que o painel guardou neste navegador
  let rascunho = null;
  if (new URLSearchParams(location.search).has('previa')) {
    try { rascunho = JSON.parse(localStorage.getItem('previaSite')); } catch (e) {}
  }
  const C = (rascunho && rascunho.conteudo) || window.CONTEUDO;
  const D = (rascunho && rascunho.dados) || window.DADOS || {};
  const arquivos = (rascunho && rascunho.imagens) || {};
  const img = caminho => arquivos[caminho] || caminho;

  const $ = id => document.getElementById(id);
  const todos = s => document.querySelectorAll(s);
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const seguro = url => /^(https?:\/\/|mailto:|tel:|#)/i.test(url || '') ? url : '#';
  const lista = itens => (itens || []).filter(Boolean).map(i => el('li', { textContent: i }));
  const fora = { target: '_blank', rel: 'noopener' };
  if (!C) return;

  const A = C.aparencia, K = C.contato, O = C.orcamento;
  const link = msg => 'https://wa.me/' + String(K.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);

  // ---- aparência e textos ----
  document.title = A.tituloAba;
  Object.entries(A.cores).forEach(([nome, cor]) => document.documentElement.style.setProperty('--' + nome, cor));
  todos('[data-logo]').forEach(i => { i.src = img(A.logo); i.style.filter = A.logoBranca ? 'invert(1)' : 'none'; });
  todos('[data-c]').forEach(n => {
    const v = n.dataset.c.split('.').reduce((o, k) => o && o[k], C);
    if (typeof v === 'string') { n.textContent = v; n.hidden = !v; }
  });
  ['servicos', 'projetos', 'sobre', 'contato'].forEach(s => mostrar(s, C[s].mostrar));
  mostrar('orcamentos', O.mostrar);
  function mostrar(id, sim) {
    $(id).hidden = !sim;
    todos('a[href="#' + id + '"]').forEach(a => a.hidden = !sim);
  }
  $('instagram').href = seguro(K.instagram);
  $('instagram').hidden = !K.instagram;

  // ---- serviços ----
  $('principalItens').replaceChildren(...lista(C.servicos.principal.itens));
  $('cartoesServicos').replaceChildren(...C.servicos.cartoes.map((s, i) => {
    const a = el('article', { className: 'card' });
    a.append(el('small', { textContent: String(i + 1).padStart(2, '0') }), el('h3', { textContent: s.titulo }), el('p', { textContent: s.texto }));
    return a;
  }));

  // ---- quadros de projetos e informativos ----
  const info = $('info');
  $('cartoesProjetos').replaceChildren(...C.projetos.cartoes.map(p => {
    const a = el('a', { className: 'card', href: seguro(p.link), ...fora });
    a.append(el('small', { textContent: p.etiqueta }), el('h3', { textContent: p.titulo + ' +' }), el('p', { textContent: p.texto }));
    a.onclick = e => {
      e.preventDefault();
      $('info-titulo').textContent = p.titulo;
      $('info-resumo').textContent = p.resumo;
      $('info-itens').replaceChildren(...lista(p.itens));
      $('info-exemplos').href = seguro(p.link);
      $('info-exemplos').hidden = !p.link;
      $('info-zap').href = link('Olá! Quero saber mais sobre ' + p.titulo + '.');
      info.showModal();
    };
    return a;
  }));
  $('info-fechar').onclick = () => info.close();
  info.onclick = e => { const r = info.getBoundingClientRect(); if (e.target === info && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) info.close(); };

  // ---- contato ----
  todos('.js-zap').forEach(a => a.href = link(K.mensagem));
  $('social').replaceChildren(
    ...K.redes.filter(r => r.url).map(r => el('a', { className: 'btn', href: seguro(r.url), textContent: r.nome + ' ↗', ...fora })),
    el('a', { className: 'btn zap', href: link(K.mensagem), textContent: 'WhatsApp direto ↗', ...fora }));
  $('foto').hidden = !C.sobre.foto;
  if (C.sobre.foto) $('foto').src = img(C.sobre.foto);

  // ---- orçamento ----
  const valor = s => typeof s.preco === 'number' ? s.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Sob consulta';
  let atual = null;
  $('options').replaceChildren(...O.servicos.map(s => {
    const b = el('button', { type: 'button', className: 'card option' });
    b.setAttribute('aria-pressed', 'false');
    b.append(el('strong', { textContent: s.nome }), el('span', { className: 'price', textContent: valor(s) }));
    b.onclick = () => {
      atual = s;
      [...$('options').children].forEach(c => c.setAttribute('aria-pressed', c === b));
      $('pName').textContent = s.nome;
      $('pPrice').textContent = valor(s);
      $('pItems').replaceChildren(...lista(s.itens));
      $('pNote').textContent = typeof s.preco !== 'number' ? O.sobConsulta
        : (s.prazo ? 'Prazo estimado: ' + s.prazo + ' dias úteis · ' : '') + O.pagamento;
      $('panel').hidden = false;
      $('s2').className = 'on';
      $('panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    return b;
  }));
  $('panel').onsubmit = e => {
    e.preventDefault();
    const f = e.target.elements;
    const linhas = ['Olá! Quero seguir com este orçamento:', '', 'Serviço: ' + atual.nome, 'Valor: ' + valor(atual), 'Nome: ' + f.nome.value.trim()];
    // um dado por linha, com rótulo: o gerador em /orcamento lê esta mensagem
    [['Empresa/projeto', 'empresa'], ['WhatsApp', 'fone'], ['CPF/CNPJ/RG', 'documento'], ['Rua', 'rua'], ['Nº', 'num'],
      ['Complemento', 'complemento'], ['Bairro', 'bairro'], ['Cidade', 'cidade'], ['CEP', 'cep'], ['Ideia', 'ideia']].forEach(([rotulo, campo]) => {
      if (f[campo] && f[campo].value.trim()) linhas.push(rotulo + ': ' + f[campo].value.trim());
    });
    $('s3').className = 'on';
    window.open(link(linhas.join('\n')), '_blank', 'noopener');
  };

  // ---- galeria ----
  const trabalhos = D.trabalhos || [];
  if (trabalhos.length) {
    $('galeria').hidden = false;
    const zoom = $('zoom');
    trabalhos.forEach(w => {
      const b = el('button', { type: 'button' });
      b.dataset.tipo = w.tipo;
      if (w.largo) { b.className = 'largo'; b.style.aspectRatio = w.largo; }
      b.append(el('img', { src: img(w.arquivo), alt: w.nome, loading: 'lazy' }));
      b.onclick = () => {
        zoom.querySelector('img').src = img(w.arquivo);
        zoom.querySelector('img').alt = w.nome;
        zoom.querySelector('p').textContent = w.nome;
        zoom.showModal();
      };
      $('fotos').append(b);
    });
    todos('.filtros button').forEach(f => {
      f.hidden = !!f.dataset.f && !trabalhos.some(w => w.tipo === f.dataset.f);
      f.onclick = () => {
        todos('.filtros button').forEach(o => o.setAttribute('aria-pressed', o === f));
        [...$('fotos').children].forEach(c => c.hidden = !!f.dataset.f && c.dataset.tipo !== f.dataset.f);
      };
    });
    $('fechar').onclick = () => zoom.close();
    zoom.onclick = e => { if (e.target === zoom) zoom.close(); };
  }

  // ---- vídeos: o player só carrega quando a pessoa clica ----
  (D.videos || []).forEach(v => {
    const d = lerVideo(v.url);
    if (!d) return;
    const caixa = el('figure', { className: d.instagram ? 'vertical instagram' : d.vertical || v.vertical ? 'vertical' : '' });
    const b = el('button', { type: 'button', textContent: '▶' });
    b.setAttribute('aria-label', 'Reproduzir ' + v.titulo);
    if (d.capa) b.style.backgroundImage = 'url("' + d.capa + '")';
    b.onclick = () => b.replaceWith(el('iframe', { src: d.player, title: v.titulo, allow: 'autoplay; fullscreen; picture-in-picture', allowFullscreen: true }));
    caixa.append(b, el('figcaption', { textContent: v.titulo }));
    $('listaVideos').append(caixa);
    $('videos').hidden = false;
  });

  if (rascunho) document.body.append(el('div', { textContent: 'Prévia: ainda não publicado', className: 'selo-previa' }));
})();
