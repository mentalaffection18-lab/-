(() => {
  const statusEl = document.getElementById("status");
  const choicesEl = document.getElementById("choices");
  const resultsEl = document.getElementById("results");
  const proposalForm = document.getElementById("proposal-form");
  const proposalStatus = document.getElementById("proposal-status");
  const ready = window.supabase && window.SUPABASE_URL?.startsWith("https://") &&
    window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith("ВСТАВЬ_");
  if (!ready) {
    statusEl.textContent = "Голосование пока не подключено. Настрой Supabase по инструкции в README.";
    document.getElementById("proposal-submit").disabled = true;
    return;
  }
  const db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  const fmt = n => new Intl.NumberFormat("ru-RU").format(n);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  let hasVoted = false;

  function plural(n) {
    const x=n%100, y=n%10;
    return x>10&&x<20?"голосов":y>1&&y<5?"голоса":y===1?"голос":"голосов";
  }

  async function refresh() {
    const { data, error } = await db.rpc("poll_options_with_counts");
    if (error) { statusEl.textContent = "Не удалось загрузить результаты. Попробуй обновить страницу."; return; }
    const options = data || [];
    const total = options.reduce((sum, item) => sum + Number(item.vote_count), 0);
    document.getElementById("total").textContent = `${fmt(total)} ${plural(total)}`;
    choicesEl.innerHTML = options.map(item => {
      const first = item.option_id === "best";
      const second = item.option_id === "bestest";
      return `<button class="choice ${second ? "choice-gold" : ""}" data-vote="${escapeHtml(item.option_id)}" ${hasVoted ? "disabled" : ""}>
        <span class="choice-icon">${first ? "🏆" : second ? "🗿" : "✦"}</span>
        <span class="choice-copy"><b>${escapeHtml(item.label)}</b><small>${first ? "МИФИ — лучший вуз мира" : second ? "Альтернативная точка зрения" : "Предложенный вариант"}</small></span><span class="arrow">↗</span>
      </button>`;
    }).join("");
    resultsEl.innerHTML = options.map(item => {
      const count = Number(item.vote_count), pct = total ? Math.round(count / total * 100) : 0;
      return `<div class="result-row"><div class="result-label"><span>${escapeHtml(item.label)}</span><b>${fmt(count)} · ${pct}%</b></div><div class="track"><div class="bar ${item.option_id === "bestest" ? "gold" : ""}" style="width:${pct}%"></div></div></div>`;
    }).join("");
    choicesEl.querySelectorAll("[data-vote]").forEach(button => button.addEventListener("click", castVote));
  }

  async function castVote(event) {
    const button = event.currentTarget;
    if (hasVoted) return;
    choicesEl.querySelectorAll("button").forEach(b => b.disabled = true);
    statusEl.textContent = "Записываем голос…";
    const { data: { user } } = await db.auth.getUser();
    const { error } = await db.from("votes").insert({ user_id: user.id, choice: button.dataset.vote });
    if (error) {
      if (error.code === "23505") hasVoted = true;
      statusEl.textContent = error.code === "23505" ? "Твой голос уже учтён." : "Не удалось записать голос. Попробуй ещё раз.";
    } else {
      hasVoted = true;
      statusEl.textContent = "Голос принят. Да пребудет с тобой ядерная физика. ☢️";
    }
    await refresh();
  }

  proposalForm.addEventListener("submit", async event => {
    event.preventDefault();
    const input = document.getElementById("proposal-label");
    const label = input.value.trim();
    if (label.length < 2 || label.length > 70) {
      proposalStatus.textContent = "Название должно содержать от 2 до 70 символов.";
      return;
    }
    const submit = document.getElementById("proposal-submit");
    submit.disabled = true;
    proposalStatus.textContent = "Отправляем предложение…";
    const { error } = await db.from("poll_proposals").insert({ label });
    submit.disabled = false;
    if (error) {
      proposalStatus.textContent = "Не удалось отправить предложение. Попробуй позже.";
    } else {
      input.value = "";
      proposalStatus.textContent = "Предложение отправлено! Оно появится в опросе после проверки модератором.";
    }
  });

  async function init() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
      const { error } = await db.auth.signInAnonymously();
      if (error) { statusEl.textContent = "Не удалось начать анонимную сессию. Проверь настройки Supabase."; document.getElementById("proposal-submit").disabled = true; return; }
    }
    const { data: { user } } = await db.auth.getUser();
    const { data: existing } = await db.from("votes").select("choice").eq("user_id", user.id).maybeSingle();
    hasVoted = !!existing;
    statusEl.textContent = hasVoted ? "Твой голос уже учтён. Повторно проголосовать нельзя." : "Выбери вариант. Голос учитывается один раз на анонимный аккаунт.";
    await refresh();
  }
  init();
})();
