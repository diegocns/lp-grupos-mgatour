(function () {
  var C = window.MGA || {}, CHAVE = "mga_cookies";
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Pixel do Meta (só se pixelId estiver preenchido) ----
  function carregarPixel() {
    if (!C.pixelId) return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", C.pixelId); fbq("track", "PageView");
  }
  var escolha = null;
  try { escolha = localStorage.getItem(CHAVE); } catch (x) {}
  if (escolha !== "nao") carregarPixel();
  if (escolha === null) {
    var bar = document.createElement("div");
    bar.className = "consent";
    bar.innerHTML = '<span style="flex:1 1 220px">Usamos cookies para medir anúncios. <a href="' + (C.privacidade || "#") + '">Saiba mais</a>.</span><button type="button" data-c="nao">Recusar</button><button type="button" class="ok" data-c="sim">Aceitar</button>';
    bar.addEventListener("click", function (ev) {
      var c = ev.target.getAttribute("data-c"); if (!c) return;
      try { localStorage.setItem(CHAVE, c); } catch (x) {}
      bar.remove(); if (c === "nao" && window.fbq) { try { fbq("consent", "revoke"); } catch (x) {} }
    });
    document.body.appendChild(bar);
  }

  // ---- Cadastro antes de entrar no grupo ----
  var UTM = location.search.slice(1, 600);
  try { if (UTM) sessionStorage.setItem("mga_utm", UTM); else UTM = sessionStorage.getItem("mga_utm") || ""; } catch (x) {}
  var CAD = "mga_grupos_cad", DADOS = "mga_grupos_dados";
  var dlg = document.getElementById("cad"), form = document.getElementById("cad-form"), erro = document.getElementById("cad-erro"), alvo = null;

  function enviar(dados) {
    var corpo = Object.assign({ pagina: location.pathname, utm: UTM, origem: "lp-grupos" }, dados);
    // copia para o Make, sem segurar a pessoa; form-urlencoded chega la com os campos ja separados
    if (C.webhookMake && !corpo.site) {
      try { fetch(C.webhookMake, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(corpo) }).catch(function () {}); } catch (x) {}
    }
    if (!C.webhook) return Promise.resolve();
    return fetch(C.webhook, { method: "POST", keepalive: true, headers: { "content-type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(corpo) });
  }
  function jaCad() { try { return localStorage.getItem(CAD) === "1"; } catch (x) { return false; } }
  function abrirGrupo(g) {
    var url = (C.grupos || {})[g]; if (!url) return;
    if (window.fbq) { try { fbq("trackCustom", "EntrarGrupo", { grupo: g }); } catch (x) {} }
    setTimeout(function () { window.location.href = url; }, window.fbq ? 300 : 0);
  }

  var botoes = document.querySelectorAll("[data-entrar]");
  for (var i = 0; i < botoes.length; i++) {
    botoes[i].addEventListener("click", function () {
      var g = this.getAttribute("data-entrar");
      if (!dlg || typeof dlg.showModal !== "function") { abrirGrupo(g); return; }
      alvo = g;
      document.getElementById("cad-g").textContent = this.closest(".grupo").querySelector("strong").textContent;
      erro.textContent = "";
      // quem já se cadastrou vê o formulário preenchido e só confirma
      var salvo = null; try { salvo = jaCad() && JSON.parse(localStorage.getItem(DADOS) || "null"); } catch (x) {}
      if (salvo) {
        form.nome.value = salvo.nome || ""; form.email.value = salvo.email || ""; form.pergunta.value = salvo.pergunta || "";
        form.telefone.value = salvo.telefone || ""; form.telefone.dispatchEvent(new Event("input"));
      }
      dlg.showModal();
      setTimeout(function () { (salvo ? form.querySelector("button[type=submit]") : form.nome).focus(); }, 50);
    });
  }

  if (dlg) {
    dlg.querySelector("[data-fecha]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });
    form.telefone.addEventListener("input", function () {
      var d = this.value.replace(/\D/g, "").slice(0, 11);
      this.value = d.length > 6 ? "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4) : d.length > 2 ? "(" + d.slice(0, 2) + ") " + d.slice(2) : d;
    });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var bt = form.querySelector("button[type=submit]");
      if (bt.disabled || !alvo) return;
      var nome = form.nome.value.trim(), email = form.email.value.trim(), tel = form.telefone.value.replace(/\D/g, "");
      if (nome.length < 2) { erro.textContent = "Escreva seu nome."; form.nome.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { erro.textContent = "Confira o e-mail."; form.email.focus(); return; }
      if (tel.length < 10) { erro.textContent = "Coloque o WhatsApp com DDD."; form.telefone.focus(); return; }
      erro.textContent = ""; bt.disabled = true; bt.textContent = "Entrando...";
      var g = alvo, foi = false, repetido = jaCad();
      var segue = function () {
        if (foi) return; foi = true;
        try { localStorage.setItem(CAD, "1"); localStorage.setItem(DADOS, JSON.stringify({ nome: nome, email: email, telefone: tel, pergunta: form.pergunta.value.trim() })); } catch (x) {}
        if (window.fbq && !repetido) { try { fbq("track", "Lead", { content_name: "grupo-" + g, content_category: "grupos-ofertas" }); } catch (x) {} }
        abrirGrupo(g);
        setTimeout(function () { bt.disabled = false; bt.textContent = "Entrar no grupo"; dlg.close(); }, 1500);
      };
      try {
        enviar({ nome: nome, email: email, telefone: tel, pergunta: form.pergunta.value.trim(), site: form.site.value, grupo: g, repetido: repetido ? 1 : 0 }).then(segue, segue);
      } catch (x) { segue(); }
      setTimeout(segue, 2500); // nunca prende a pessoa
    });
  }

  // ---- Vagas (escassez real): teto - membros atuais (base) - leads do endpoint ----
  (function () {
    var V = C.vagas; if (!V || !V.teto || !V.base) return;
    function anima(el, n, pct) {
      var num = el.querySelector(".vg-n"), bar = el.querySelector(".vg-bar i");
      if (calmo) { num.textContent = n; bar.style.width = pct + "%"; return; }
      var t0 = null, de = V.teto;
      requestAnimationFrame(function () { bar.style.width = pct + "%"; });
      (function passo(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - p, 3);
        num.textContent = Math.round(de + (n - de) * e);
        if (p < 1) requestAnimationFrame(passo);
      })(performance.now());
    }
    function pinta(leads) {
      var els = document.querySelectorAll("[data-vagas]");
      var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
        es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); anima(x.target, +x.target.dataset.n, +x.target.dataset.pct); } });
      }, { threshold: 0.6 }) : null;
      for (var k = 0; k < els.length; k++) {
        var g = els[k].getAttribute("data-vagas"), base = V.base[g];
        if (typeof base !== "number") continue;
        var ocupadas = Math.min(V.teto, base + ((leads && leads[g]) || 0));
        var n = V.teto - ocupadas, pct = Math.round(ocupadas / V.teto * 100);
        els[k].dataset.n = n; els[k].dataset.pct = pct;
        els[k].innerHTML = '<span class="vg-top"><b>' + (n > 0 ? '<span class="dot"></span>' : '') + (n === 0 ? "Grupo cheio" : n === 1 ? "Falta 1 vaga" : 'Faltam <span class="vg-n">' + V.teto + '</span> vagas') + '</b></span><span class="vg-bar"><i></i></span>';
        if (n === 0) els[k].querySelector(".vg-bar i").style.width = "100%";
        els[k].hidden = false;
        if (n > 1) { if (io) io.observe(els[k]); else anima(els[k], n, pct); }
        else if (n === 1) els[k].querySelector(".vg-bar i").style.width = pct + "%";
      }
    }
    if (V.endpoint) fetch(V.endpoint).then(function (r) { return r.json(); }).then(pinta).catch(function () { pinta(null); });
    else pinta(null);
  })();

  // ---- Barra fixa ganha fundo ao rolar + parallax leve na capa ----
  var barra = document.getElementById("barra"), capa = document.getElementById("capa"), slides = capa && capa.querySelector(".slides"), capaIn = capa && capa.querySelector(".capa-in"), tk = false;
  function aoRolar() {
    var y = window.scrollY || 0;
    if (barra) { barra.classList.toggle("solida", y > 40); barra.classList.toggle("sem-faixa", capa ? y > capa.offsetHeight - 140 : y > 600); }
    if (!calmo && capa && y < innerHeight * 1.2) {
      if (slides) slides.style.transform = "translate3d(0," + (y * 0.18).toFixed(1) + "px,0)";
      if (capaIn) {  }
    }
    tk = false;
  }
  addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  aoRolar();

  // ---- Capa: video ----
  var hv = document.getElementById("hv");
  if (hv) { hv.play && hv.play().catch(function () {}); }

  // ---- Aviao que percorre a LP inteira, acompanhando a rolagem ----
  (function () {
    var main = document.querySelector("main"); if (!main || calmo) return;
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path"), g = document.createElementNS(NS, "g"), u = document.createElementNS(NS, "use");
    svg.setAttribute("class", "voo"); svg.setAttribute("aria-hidden", "true");
    g.setAttribute("class", "aviao"); u.setAttribute("href", "#i-plane"); u.setAttribute("width", 38); u.setAttribute("height", 38); u.setAttribute("x", -19); u.setAttribute("y", -19);
    g.appendChild(u); svg.appendChild(path); svg.appendChild(g); main.appendChild(svg);
    var len = 0, H = 0;
    function monta() {
      var W = main.clientWidth; H = main.scrollHeight;
      svg.setAttribute("width", W); svg.setAttribute("height", H); svg.style.height = H + "px";
      var d = "M" + (W + 40) + " 150", y = 150, lado = 0, passo = Math.max(700, innerHeight * 0.95);
      while (y < H - 200) {
        var ny = Math.min(H - 120, y + passo), x = lado ? W * 0.9 : W * 0.1;
        d += " C" + (lado ? W * 0.1 : W * 0.9) + " " + (y + passo * 0.35) + "," + (x) + " " + (ny - passo * 0.35) + "," + x + " " + ny;
        y = ny; lado = 1 - lado;
      }
      d += " S" + (W * 0.5) + " " + (H - 40) + "," + (W + 40) + " " + (H - 60);
      path.setAttribute("d", d); len = path.getTotalLength(); voa();
    }
    function voa() {
      var p = Math.min(1, Math.max(0, ((window.scrollY || 0) + innerHeight * 0.35) / Math.max(1, H)));
      var l = len * p, a = path.getPointAtLength(l), b = path.getPointAtLength(Math.min(len, l + 4));
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90;
      g.setAttribute("transform", "translate(" + a.x.toFixed(1) + "," + a.y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
    }
    addEventListener("scroll", function () { requestAnimationFrame(voa); }, { passive: true });
    addEventListener("resize", monta); addEventListener("load", monta); monta();
  })();

  // ---- Carrosséis dos grupos ----
  var cars = document.querySelectorAll(".car");
  function iniciaCar(car, idx) {
    var ss = car.querySelectorAll(".s"), dots = car.querySelector(".dots"), at = 0, t = null, DUR = 3600;
    for (var d = 0; d < ss.length; d++) { var b = document.createElement("b"); b.setAttribute("data-i", d); dots.appendChild(b); }
    var bs = dots.querySelectorAll("b");
    function vai(n) {
      at = (n + ss.length) % ss.length;
      for (var k = 0; k < ss.length; k++) {
        ss[k].classList.toggle("on", k === at);
        bs[k].classList.remove("on"); bs[k].classList.toggle("feito", k < at);
      }
      void car.offsetWidth; bs[at].classList.add("on");
    }
    function roda() { clearInterval(t); if (calmo) return; t = setInterval(function () { vai(at + 1); }, DUR); }
    dots.addEventListener("click", function (ev) { var i = ev.target.getAttribute("data-i"); if (i !== null) { vai(+i); roda(); } });
    car.querySelector(".prev").addEventListener("click", function () { vai(at - 1); roda(); });
    car.querySelector(".next").addEventListener("click", function () { vai(at + 1); roda(); });
    car.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") clearInterval(t); });
    car.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") roda(); });
    var x0 = null;
    car.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    car.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { vai(at + (dx < 0 ? 1 : -1)); roda(); } });
    vai(0);
    setTimeout(roda, idx * 700);
  }
  for (var c = 0; c < cars.length; c++) iniciaCar(cars[c], c);

  // ---- Entrada das seções ----
  var rv = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window) || calmo) { for (var q = 0; q < rv.length; q++) rv[q].classList.add("on"); return; }
  requestAnimationFrame(function () { var cp = document.querySelectorAll(".capa .rv"); for (var c2 = 0; c2 < cp.length; c2++) cp[c2].classList.add("on"); });
  setTimeout(function () { for (var z = 0; z < rv.length; z++) if (rv[z].getBoundingClientRect().top < innerHeight) rv[z].classList.add("on"); }, 1200);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  for (var p = 0; p < rv.length; p++) io.observe(rv[p]);
  addEventListener("scroll", function () {
    for (var y = 0; y < rv.length; y++) if (!rv[y].classList.contains("on") && rv[y].getBoundingClientRect().top < innerHeight) rv[y].classList.add("on");
  }, { passive: true });
})();
