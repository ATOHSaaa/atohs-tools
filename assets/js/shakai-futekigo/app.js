import { TYPES, QUESTIONS, QUIZ_META, AXES } from "./data.js";

const STORAGE_KEY = "atohs-shakai-futekigo-last";

/** @type {"intro"|"quiz"|"result"} */
let phase = "intro";
/** @type {number} */
let index = 0;
/** @type {Record<string, number>} */
let poleScores = emptyPoleScores();

const $root = document.getElementById("quiz-app");

function emptyPoleScores() {
  /** @type {Record<string, number>} */
  const scores = {};
  for (const axis of AXES) {
    for (const pole of axis.poles) {
      scores[pole.letter] = 0;
    }
  }
  return scores;
}

function typeById(id) {
  return TYPES.find((t) => t.id === id);
}

function resolveTypeCode(scores = poleScores) {
  return AXES.map((axis) => {
    const [a, b] = axis.poles;
    const sa = scores[a.letter] ?? 0;
    const sb = scores[b.letter] ?? 0;
    if (sa >= sb) return a.letter;
    return b.letter;
  })
    .join("")
    .toLowerCase();
}

function pickResult() {
  const code = resolveTypeCode();
  const primary = typeById(code);
  if (!primary) {
    return { primary: TYPES[0], code, axisRows: axisBreakdown() };
  }

  const axisRows = axisBreakdown();
  const marginal = axisRows.find((row) => row.margin <= 1 && row.total > 0);
  return { primary, secondaryPole: marginal ?? null, code, axisRows };
}

function axisBreakdown(scores = poleScores) {
  return AXES.map((axis) => {
    const [a, b] = axis.poles;
    const sa = scores[a.letter] ?? 0;
    const sb = scores[b.letter] ?? 0;
    const total = sa + sb;
    const winner = sa >= sb ? a : b;
    const loser = sa >= sb ? b : a;
    const winScore = sa >= sb ? sa : sb;
    const margin = Math.abs(sa - sb);
    const pct = total > 0 ? Math.round((winScore / total) * 100) : 50;
    return { axis, winner, loser, sa, sb, total, margin, pct };
  });
}

function setPhase(next) {
  phase = next;
  render();
}

function saveResult(primaryId) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ id: primaryId, at: new Date().toISOString() })
    );
  } catch {
    /* private mode */
  }
}

function resetQuiz() {
  poleScores = emptyPoleScores();
  index = 0;
  setPhase("intro");
}

function startQuiz() {
  sharedLinkView = false;
  poleScores = emptyPoleScores();
  index = 0;
  setPhase("quiz");
}

function answer(choice) {
  for (const [letter, weight] of Object.entries(choice.scores)) {
    poleScores[letter] = (poleScores[letter] ?? 0) + weight;
  }
  if (index < QUESTIONS.length - 1) {
    index += 1;
    render();
    return;
  }
  const { primary } = pickResult();
  saveResult(primary.id);
  setPhase("result");
  if (location.hash !== `#${primary.id}`) {
    history.replaceState(null, "", `#${primary.id}`);
  }
}

function shareText(primary, code, secondaryPole) {
  const lines = [
    `【${QUIZ_META.title}】`,
    `結果: ${primary.name}（${code.toUpperCase()}）— ${primary.tagline}`,
    secondaryPole
      ? `ギリギリの軸: ${secondaryPole.axis.label}（${secondaryPole.loser.name}寄り）`
      : null,
    `${QUIZ_META.shareBaseUrl}#${primary.id}`,
  ].filter(Boolean);
  return lines.join("\n");
}

async function copyShare(primary, code, secondaryPole) {
  const text = shareText(primary, code, secondaryPole);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function renderIntro() {
  return `
    <div class="diag-panel">
      <h1 class="diag-title">${QUIZ_META.title}</h1>
      <p class="diag-lead">
        4つの軸・16タイプ・${QUESTIONS.length}問（各軸4問）。
        所要 ${Math.ceil(QUESTIONS.length * 0.4)}〜${Math.ceil(QUESTIONS.length * 0.6)} 分。
        答えは端末内だけで集計し、サーバーには送りません。
      </p>
      <ul class="diag-axes-intro" aria-label="4つの軸">
        ${AXES.map(
          (axis) =>
            `<li><strong>${axis.label}</strong> — ${axis.poles.map((p) => p.name).join(" / ")}</li>`
        ).join("")}
      </ul>
      <p class="diag-note">${QUIZ_META.disclaimer}</p>
      <button type="button" class="button diag-primary" data-action="start">診断をはじめる</button>
    </div>
  `;
}

function renderQuiz() {
  const q = QUESTIONS[index];
  const progress = ((index + 1) / QUESTIONS.length) * 100;
  const axis = AXES.find((a) => a.id === q.axisId);
  const axisHint = axis ? `<p class="diag-axis-hint">${axis.label}の質問</p>` : "";
  return `
    <div class="diag-panel">
      <div class="diag-progress" aria-hidden="true">
        <p class="diag-progress__label">質問 ${index + 1} / ${QUESTIONS.length}</p>
        <div class="diag-progress__track">
          <div class="diag-progress__bar" style="width:${progress.toFixed(1)}%"></div>
        </div>
      </div>
      ${axisHint}
      <fieldset class="diag-question">
        <legend class="diag-question__text">${q.text}</legend>
        <ul class="diag-choices">
          ${q.choices
            .map(
              (c) => `
            <li>
              <button type="button" class="diag-choice" data-choice="${c.id}">
                <span class="diag-choice__label">${c.label}</span>
              </button>
            </li>`
            )
            .join("")}
        </ul>
      </fieldset>
      <button type="button" class="diag-text-btn" data-action="abort">トップに戻る（途中結果は破棄）</button>
    </div>
  `;
}

function renderResult() {
  const { primary, secondaryPole, code, axisRows } = pickResult();
  const bars = axisRows
    .map(
      ({ axis, winner, loser, pct, sa, sb }) => `
        <li class="diag-meter">
          <span class="diag-meter__name">${axis.label}: ${winner.name}</span>
          <span class="diag-meter__track" aria-hidden="true"><span style="width:${pct}%"></span></span>
          <span class="diag-meter__score" title="${winner.letter} ${sa} / ${loser.letter} ${sb}">${winner.letter}${pct}%</span>
        </li>`
    )
    .join("");

  return `
    <div class="diag-result">
      <p class="diag-result__code" aria-label="タイプコード">${code.toUpperCase()}</p>
      <h1 class="diag-result__name">${primary.name}</h1>
      <p class="diag-result__tagline">${primary.tagline}</p>
      ${
        secondaryPole && !sharedLinkView
          ? `<p class="diag-result__sub">ギリギリの軸: <strong>${secondaryPole.axis.label}</strong>（${secondaryPole.loser.name}寄り ${secondaryPole.margin}pt差）</p>`
          : ""
      }
      ${
        sharedLinkView
          ? `<p class="diag-note">共有リンクのタイプです。自分で診断するには「もう一度」を押してください。</p>`
          : ""
      }
      <p class="diag-result__summary">${primary.summary}</p>
      <p class="diag-result__detail">${primary.detail}</p>
      <section class="diag-block" aria-labelledby="traits-h">
        <h2 id="traits-h">よくある特徴</h2>
        <ul>${primary.traits.map((t) => `<li>${t}</li>`).join("")}</ul>
      </section>
      <section class="diag-block" aria-labelledby="tips-h">
        <h2 id="tips-h">生きやすくするヒント</h2>
        <ul>${primary.tips.map((t) => `<li>${t}</li>`).join("")}</ul>
      </section>
      ${
        sharedLinkView
          ? ""
          : `<section class="diag-block" aria-labelledby="meter-h">
        <h2 id="meter-h">4軸の内訳</h2>
        <ul class="diag-meters">${bars}</ul>
      </section>`
      }
      <div class="diag-actions">
        <button type="button" class="button" data-action="copy">結果をコピー</button>
        <button type="button" class="button button--secondary" data-action="retry">もう一度</button>
        <a class="button button--ghost" href="/">ツール一覧へ</a>
      </div>
      <p class="diag-copy-status" id="copy-status" role="status" aria-live="polite"></p>
    </div>
  `;
}

function render() {
  if (!$root) return;
  let html = "";
  if (phase === "intro") html = renderIntro();
  else if (phase === "quiz") html = renderQuiz();
  else html = renderResult();
  $root.innerHTML = html;
  bindEvents();
}

function bindEvents() {
  const start = $root.querySelector('[data-action="start"]');
  start?.addEventListener("click", startQuiz);

  $root.querySelector('[data-action="abort"]')?.addEventListener("click", () => {
    location.href = "/";
  });

  $root.querySelector('[data-action="retry"]')?.addEventListener("click", () => {
    sharedLinkView = false;
    history.replaceState(null, "", location.pathname);
    startQuiz();
  });

  const copyBtn = $root.querySelector('[data-action="copy"]');
  copyBtn?.addEventListener("click", async () => {
    const { primary, code, secondaryPole } = pickResult();
    const ok = await copyShare(primary, code, secondaryPole);
    const status = document.getElementById("copy-status");
    if (status) {
      status.textContent = ok ? "コピーしました。" : "コピーに失敗しました。手動で選択してください。";
    }
  });

  for (const btn of $root.querySelectorAll("[data-choice]")) {
    btn.addEventListener("click", () => {
      const q = QUESTIONS[index];
      const id = /** @type {HTMLButtonElement} */ (btn).dataset.choice;
      const choice = q.choices.find((c) => c.id === id);
      if (choice) answer(choice);
    });
  }
}

/** @type {boolean} */
let sharedLinkView = false;

function tryHashBootstrap() {
  const hash = location.hash.replace(/^#/, "").toLowerCase();
  if (!hash) return;
  const type = typeById(hash);
  if (!type) return;
  sharedLinkView = true;
  poleScores = emptyPoleScores();
  for (const ch of type.code.split("")) {
    poleScores[ch] = (poleScores[ch] ?? 0) + 4;
  }
  phase = "result";
}

tryHashBootstrap();
render();