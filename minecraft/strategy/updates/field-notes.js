(() => {
  "use strict";
  const guide = document.querySelector(".mc-news");
  if (!guide) return;
  const find = selector => guide.querySelector(selector);
  const all = selector => Array.from(guide.querySelectorAll(selector));

  // Every group controls the same set of release records. Keep deep links usable.
  const choices = all("[data-edition]");
  function choose(edition, origin) {
    const top = origin?.getBoundingClientRect().top;
    choices.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.edition === edition)));
    all("[data-build]").forEach(row => {
      row.hidden = edition !== "all" && row.dataset.build.split("-")[0] !== edition;
    });
    if (origin) {
      const drift = origin.getBoundingClientRect().top - top;
      if (Math.abs(drift) > 1) window.scrollBy({ top: drift, behavior: "instant" });
    }
  }
  all(".mu-filter").forEach(group => { group.hidden = false; });
  choices.forEach(button => button.addEventListener("click", () => choose(button.dataset.edition, button)));
  function showHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.matches("[data-build][hidden]")) {
      choose("all");
      target.scrollIntoView({ block: "start" });
    }
  }
  window.addEventListener("hashchange", showHash);
  showHash();

  const bag = find(".mu-kit");
  if (bag) {
    const key = "mlg:ice-caves:packing:v1";
    const boxes = all(".mu-kit input[type=checkbox]");
    const state = find("#mu-save");
    const reset = find("#mu-reset");
    let canStore = true;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) boxes.forEach(box => { box.checked = saved.includes(box.value); });
    } catch { canStore = false; }
    const update = persist => {
      const checked = boxes.filter(box => box.checked).map(box => box.value);
      if (persist && canStore) {
        try {
          if (checked.length) localStorage.setItem(key, JSON.stringify(checked));
          else localStorage.removeItem(key);
        } catch { canStore = false; }
      }
      state.textContent = canStore ? "このブラウザに自動保存" : "このページを開いている間のみ保存";
      const bar = find(".mu-progress progress");
      bar.max = boxes.length;
      bar.value = checked.length;
      find(".mu-progress output").textContent = checked.length + " / " + boxes.length + (checked.length === boxes.length ? "　準備完了" : "");
      reset.disabled = checked.length === 0;
    };
    bag.addEventListener("change", () => update(true));
    reset.addEventListener("click", () => {
      boxes.forEach(box => { box.checked = false; });
      update(true);
      boxes[0].focus({ preventScroll: true });
    });
    update(false);
    find(".mu-progress").hidden = find(".mu-kit-foot").hidden = false;
  }

  const calc = find(".mu-calc");
  if (calc) {
    const count = find("#mu-count"), material = find("#mu-block"), answer = find("#mu-result");
    const fmt = n => n.toLocaleString("ja-JP");
    function refresh() {
      const amount = count.valueAsNumber;
      const valid = count.validity.valid && Number.isInteger(amount);
      count.setAttribute("aria-invalid", String(!valid));
      if (!valid) {
        answer.textContent = "1〜99,999の整数を入力してください。";
        return;
      }
      const rounds = Math.ceil(amount / 4);
      const total = rounds * 4;
      const rest = total - amount;
      answer.textContent = material.value + "が" + fmt(total) + "個必要です";
      const note = document.createElement("small");
      note.textContent = "クラフト" + fmt(rounds) + "回で" + fmt(total) + "個完成　" + (rest ? "余り" + rest + "個" : "余りなし");
      answer.append(note);
    }
    count.addEventListener("input", refresh);
    material.addEventListener("change", refresh);
    refresh();
    calc.hidden = false;
  }

  // A normal image link works without JS. Never leave a broken or blank image.
  const dialog = document.createElement("dialog");
  if (typeof dialog.showModal === "function") {
    dialog.className = "mu-modal";
    dialog.setAttribute("aria-label", "公式画像の拡大表示");
    const large = document.createElement("img");
    large.referrerPolicy = "no-referrer";
    const label = document.createElement("p");
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "閉じる ×";
    close.autofocus = true;
    dialog.append(large, label, close);
    document.body.append(dialog);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => large.removeAttribute("src"));
    all(".mu-zoom").forEach(link => {
      link.addEventListener("click", e => {
        const img = link.querySelector("img");
        if (!img || !img.naturalWidth || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        large.src = img.currentSrc || img.src;
        large.alt = img.alt;
        label.textContent = link.nextElementSibling.textContent.trim();
        dialog.showModal();
      });
    });
  }
  all(".mu-zoom img").forEach(img => {
    function fallback() {
      const link = img.parentElement;
      if (!link) return;
      link.href = link.nextElementSibling.querySelector("a").href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.classList.add("mu-unavailable");
      link.removeAttribute("aria-label");
      link.textContent = img.alt + "　公式ページで画像を見る ↗";
    }
    img.addEventListener("error", fallback, {once:true});
    if (img.complete && !img.naturalWidth) fallback();
  });
})();
