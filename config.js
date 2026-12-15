/* Tudo que é editável fica aqui: links dos grupos, integrações e vagas. */
window.MGA = {
  webhook: "",   // URL do webhook (Make) que recebe o lead. Vazio = só abre o grupo.
  pixelId: "",   // Meta Pixel da MGA Tour. Vazio = pixel desligado.
  privacidade: "https://mgatour.com.br/privacidade.html",
  whatsapp: "5561981506550", // atendimento no privado

  grupos: {
    nacional:      "https://chat.whatsapp.com/FzwzPQg1LxREpgqgEKfvPw",
    internacional: "https://chat.whatsapp.com/BYSGMarmR5cJr36FFPOJ2s",
    executiva:     "https://chat.whatsapp.com/Bk49H95wsCD6lUAeQZ8Bjn",
    resorts:       "https://chat.whatsapp.com/ItjANLZL8JW7gEigaLHMF5"
  },

  /* VAGAS (escassez real)
     vagas restantes = teto - membros atuais (base) - leads que entraram pelo formulário (endpoint).
     base: número REAL de membros de cada grupo hoje. null = selo oculto naquele grupo.
     endpoint: URL que devolve JSON {"nacional":12,"internacional":7,...} com os leads já contados
               desde a data da base. Vazio = usa só a base.
     Quando chegar a 0 o card mostra "Grupo cheio". */
  vagas: {
    teto: 100,
    // membros informados em 15/12/2026
    base: { nacional: 84, internacional: 72, executiva: 40, resorts: 66 },
    endpoint: ""
  }
};
