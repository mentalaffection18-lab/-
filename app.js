(() => {
  const statusEl = document.getElementById("status");
  const ready = window.supabase && window.SUPABASE_URL?.startsWith("https://") &&
    window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith("ВСТАВЬ_");
  if (!ready) {
    statusEl.textContent = "Голосование пока не подключено. Настрой Supabase по инструкции в README.";
    document.querySelectorAll("[data-vote]").forEach(b => b.disabled = true);
    return;
  }
  const db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  const fmt = n => new Intl.NumberFormat("ru-RU").format(n);
  async function refresh() {
    const { data, error } = await db.rpc("vote_totals");
    if (error) { statusEl.textContent = "Не удалось загрузить результаты. Попробуй обновить страницу."; return; }
    const totals = data?.[0] || { best: 0, bestest: 0, total: 0 };
    const a = Number(totals.best), b = Number(totals.bestest), total = Number(totals.total);
    document.getElementById("total").textContent = `${fmt(total)} ${plural(total, ["голос", "голоса", "голосов"])}`;
    document.getElementById("best-count").textContent = `${fmt(a)} · ${total ? Math.round(a/total*100) : 0}%`;
    document.getElementById("bestest-count").textContent = `${fmt(b)} · ${total ? Math.round(b/total*100) : 0}%`;
    document.getElementById("best-bar").style.width = `${total ? a/total*100 : 0}%`;
    document.getElementById("bestest-bar").style.width = `${total ? b/total*100 : 0}%`;
  }
  function plural(n, forms) { const x=n%100, y=n%10; return x>10&&x<20?forms[2]:y>1&&y<5?forms[1]:y===1?forms[0]:forms[2]; }
  async function init() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
      const { error } = await db.auth.signInAnonymously();
      if (error) { statusEl.textContent = "Не удалось начать анонимную сессию. Проверь настройки Supabase."; return; }
    }
    const { data: { user } } = await db.auth.getUser();
    const { data: existing } = await db.from("votes").select("choice").eq("user_id", user.id).maybeSingle();
    if (existing) {
      statusEl.textContent = "Твой голос уже учтён. Повторно проголосовать нельзя.";
      document.querySelectorAll("[data-vote]").forEach(b => b.disabled = true);
    } else statusEl.textContent = "Выбери вариант. Голос учитывается один раз на анонимный аккаунт.";
    await refresh();
  }
  document.querySelectorAll("[data-vote]").forEach(button => button.addEventListener("click", async () => {
    button.disabled = true; statusEl.textContent = "Записываем голос…";
    const { data: { user } } = await db.auth.getUser();
    const { error } = await db.from("votes").insert({ user_id: user.id, choice: button.dataset.vote });
    if (error) {
      statusEl.textContent = error.code === "23505" ? "Ты уже голосовал. Второй голос не принимается." : "Не удалось записать голос. Попробуй ещё раз.";
    } else {
      statusEl.textContent = "Голос принят. Да пребудет с тобой ядерная физика. ☢️";
      document.querySelectorAll("[data-vote]").forEach(b => b.disabled = true);
    }
    await refresh();
  }));
  init();
})();