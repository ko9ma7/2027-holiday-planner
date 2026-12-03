// 2027년 우주항공청 월력요항 기준 대한민국 공식 공휴일 및 대체공휴일 (노동절·제헌절 포함)
const HOLIDAYS_2027 = {
  "2027-01-01": "신정",
  "2027-02-06": "설날 연휴",
  "2027-02-07": "설날",
  "2027-02-08": "설날 연휴",
  "2027-02-09": "설날 대체",
  "2027-03-01": "삼일절",
  "2027-05-01": "노동절",
  "2027-05-03": "노동절 대체",
  "2027-05-05": "어린이날",
  "2027-05-13": "부처님오신날",
  "2027-06-06": "현충일",
  "2027-07-17": "제헌절",
  "2027-07-19": "제헌절 대체",
  "2027-08-15": "광복절",
  "2027-08-16": "광복절 대체",
  "2027-09-14": "추석 연휴",
  "2027-09-15": "추석",
  "2027-09-16": "추석 연휴",
  "2027-10-03": "개천절",
  "2027-10-04": "개천절 대체",
  "2027-10-09": "한글날",
  "2027-10-11": "한글날 대체",
  "2027-12-25": "성탄절",
  "2027-12-27": "성탄절 대체"
};

const PRESETS = {
  may: ["2027-05-04"],
  buddha: ["2027-05-14"],
  chuseok: ["2027-09-13", "2027-09-17"],
  yearEnd: ["2027-12-28", "2027-12-29", "2027-12-30", "2027-12-31"]
};

const STORAGE_KEY = "ko9ma_2027_calendar_v1";
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

let state = {
  theme: "navy",
  leaves: [],
  memos: {}
};

let activeMemoDate = null;

function pad(n) {
  return String(n).padStart(2, "0");
}

function fmtDate(m, d) {
  return `2027-${pad(m)}-${pad(d)}`;
}

function loadState() {
  if (window.location.hash && window.location.hash.startsWith("#plan=")) {
    try {
      const encoded = window.location.hash.slice(6);
      const json = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(json);
      if (parsed && Array.isArray(parsed.leaves)) {
        state = {
          theme: parsed.theme || "navy",
          leaves: parsed.leaves,
          memos: parsed.memos || {}
        };
        return;
      }
    } catch (_) {
      // ignore invalid hash
    }
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = {
        theme: parsed.theme || "navy",
        leaves: Array.isArray(parsed.leaves) ? parsed.leaves : [],
        memos: parsed.memos && typeof parsed.memos === "object" ? parsed.memos : {}
      };
    }
  } catch (_) {}
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function isRestDay(dateStr) {
  const dt = new Date(dateStr + "T00:00:00");
  const dow = dt.getDay();
  if (dow === 0 || dow === 6) return true;
  if (HOLIDAYS_2027[dateStr]) return true;
  if (state.leaves.includes(dateStr)) return true;
  return false;
}

function calculateStats() {
  let maxStreak = 0;
  let maxStart = "";
  let maxEnd = "";
  let curStreak = 0;
  let curStart = "";

  const monthsWithGolden = new Set();

  for (let m = 1; m <= 12; m++) {
    const daysInMonth = new Date(2027, m, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = fmtDate(m, d);
      if (isRestDay(ds)) {
        if (curStreak === 0) curStart = ds;
        curStreak++;
        if (curStreak > maxStreak) {
          maxStreak = curStreak;
          maxStart = curStart;
          maxEnd = ds;
        }
        if (curStreak >= 3) {
          monthsWithGolden.add(m);
        }
      } else {
        curStreak = 0;
      }
    }
  }

  document.getElementById("usedLeaveCount").textContent = `${state.leaves.length}일`;
  document.getElementById("longestStreak").textContent = `${maxStreak}일`;
  document.getElementById("streakDetail").textContent = maxStart
    ? `최장 구간: ${maxStart.slice(5).replace("-", "/")} ~ ${maxEnd.slice(5).replace("-", "/")}`
    : "기본 최장: 설날 2/6~2/9";
  const memoCount = Object.keys(state.memos).length;
  document.getElementById("memoCount").textContent = `${memoCount}건`;

  const printSum = document.getElementById("printSummary");
  if (printSum) {
    printSum.textContent = `연차 ${state.leaves.length}일 반영 · 최장 연속 휴식 ${maxStreak}일 (${maxStart.slice(5)}~${maxEnd.slice(5)}) · 개인 일정 ${memoCount}건`;
  }

  return monthsWithGolden;
}

function render() {
  document.body.setAttribute("data-theme", state.theme);
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.setTheme === state.theme);
  });

  const onlyGolden = document.getElementById("onlyGoldenToggle").checked;
  const goldenMonths = calculateStats();
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  for (let m = 1; m <= 12; m++) {
    const card = document.createElement("article");
    const isGolden = goldenMonths.has(m);
    card.className = "month-card" + (isGolden ? " golden-month" : "") + (onlyGolden && !isGolden ? " dimmed" : "");

    const header = document.createElement("div");
    header.className = "month-header";
    const h3 = document.createElement("h3");
    h3.className = "month-title";
    h3.textContent = `${m}월`;
    header.appendChild(h3);

    if (isGolden) {
      const badge = document.createElement("span");
      badge.className = "month-badge";
      badge.textContent = "연휴 있음";
      header.appendChild(badge);
    }
    card.appendChild(header);

    const wk = document.createElement("div");
    wk.className = "weekdays";
    WEEKDAYS.forEach((w) => {
      const s = document.createElement("span");
      s.textContent = w;
      wk.appendChild(s);
    });
    card.appendChild(wk);

    const daysEl = document.createElement("div");
    daysEl.className = "days";

    const firstDow = new Date(2027, m - 1, 1).getDay();
    const totalDays = new Date(2027, m, 0).getDate();

    for (let i = 0; i < firstDow; i++) {
      const empty = document.createElement("div");
      empty.className = "day-cell empty";
      daysEl.appendChild(empty);
    }

    for (let d = 1; d <= totalDays; d++) {
      const ds = fmtDate(m, d);
      const dow = (firstDow + d - 1) % 7;
      const holidayName = HOLIDAYS_2027[ds];
      const isLeave = state.leaves.includes(ds);
      const memoText = state.memos[ds];

      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "day-cell";
      if (dow === 0) cell.classList.add("sun");
      if (dow === 6) cell.classList.add("sat");
      if (holidayName) cell.classList.add("holiday");
      if (isLeave) cell.classList.add("leave");
      if (memoText) cell.classList.add("has-memo");

      const num = document.createElement("span");
      num.className = "day-num";
      num.textContent = d;
      cell.appendChild(num);

      if (memoText) {
        const tag = document.createElement("span");
        tag.className = "day-tag memo-tag";
        tag.textContent = memoText;
        cell.appendChild(tag);
      } else if (isLeave) {
        const tag = document.createElement("span");
        tag.className = "day-tag";
        tag.textContent = "연차";
        cell.appendChild(tag);
      } else if (holidayName) {
        const tag = document.createElement("span");
        tag.className = "day-tag";
        tag.textContent = holidayName;
        cell.appendChild(tag);
      }

      cell.title = `${ds} (${WEEKDAYS[dow]})${holidayName ? " · " + holidayName : ""}${memoText ? " · " + memoText : ""}\n클릭: 연차 토글 / 우클릭: 일정 메모`;

      cell.addEventListener("click", () => toggleLeave(ds));
      cell.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openMemoDialog(ds);
      });
      cell.addEventListener("dblclick", () => openMemoDialog(ds));

      daysEl.appendChild(cell);
    }

    card.appendChild(daysEl);
    grid.appendChild(card);
  }

  // update preset chips active state
  document.querySelectorAll(".chip").forEach((chip) => {
    const key = chip.dataset.preset;
    const dates = PRESETS[key] || [];
    const active = dates.length > 0 && dates.every((dt) => state.leaves.includes(dt));
    chip.classList.toggle("active", active);
  });
}

function toggleLeave(dateStr) {
  if (HOLIDAYS_2027[dateStr]) {
    showToast(`${dateStr}은(는) 이미 공식 공휴일(${HOLIDAYS_2027[dateStr]})입니다.`);
    return;
  }
  const idx = state.leaves.indexOf(dateStr);
  if (idx >= 0) {
    state.leaves.splice(idx, 1);
  } else {
    state.leaves.push(dateStr);
  }
  saveState();
  render();
}

function openMemoDialog(dateStr) {
  activeMemoDate = dateStr;
  const dt = new Date(dateStr + "T00:00:00");
  const dow = WEEKDAYS[dt.getDay()];
  document.getElementById("memoDateLabel").textContent = `${dateStr} (${dow})`;
  document.getElementById("memoInput").value = state.memos[dateStr] || "";
  document.getElementById("memoLeaveCheck").checked = state.leaves.includes(dateStr);
  document.getElementById("memoDialog").showModal();
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  render();

  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme = btn.dataset.setTheme;
      saveState();
      render();
    });
  });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const dates = PRESETS[chip.dataset.preset] || [];
      const allSelected = dates.every((dt) => state.leaves.includes(dt));
      if (allSelected) {
        state.leaves = state.leaves.filter((dt) => !dates.includes(dt));
      } else {
        dates.forEach((dt) => {
          if (!state.leaves.includes(dt)) state.leaves.push(dt);
        });
      }
      saveState();
      render();
    });
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    state.leaves = [];
    state.memos = {};
    window.history.replaceState(null, "", window.location.pathname);
    saveState();
    render();
    showToast("선택한 연차와 일정을 모두 초기화했습니다.");
  });

  document.getElementById("onlyGoldenToggle").addEventListener("change", render);

  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("shareBtn").addEventListener("click", async () => {
    const json = JSON.stringify(state);
    const encoded = btoa(unescape(encodeURIComponent(json)));
    const url = `${window.location.origin}${window.location.pathname}#plan=${encoded}`;
    window.history.replaceState(null, "", `#plan=${encoded}`);
    try {
      await navigator.clipboard.writeText(url);
      showToast("내 연휴 계획이 담긴 공유 링크를 복사했습니다!");
    } catch (_) {
      showToast("주소창의 URL을 복사해 공유해 주세요.");
    }
  });

  document.getElementById("memoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!activeMemoDate) return;
    const text = document.getElementById("memoInput").value.trim();
    const isLeave = document.getElementById("memoLeaveCheck").checked;
    if (text) {
      state.memos[activeMemoDate] = text;
    } else {
      delete state.memos[activeMemoDate];
    }
    const idx = state.leaves.indexOf(activeMemoDate);
    if (isLeave && idx === -1 && !HOLIDAYS_2027[activeMemoDate]) {
      state.leaves.push(activeMemoDate);
    } else if (!isLeave && idx >= 0) {
      state.leaves.splice(idx, 1);
    }
    saveState();
    render();
    document.getElementById("memoDialog").close();
  });

  document.getElementById("deleteMemoBtn").addEventListener("click", () => {
    if (!activeMemoDate) return;
    delete state.memos[activeMemoDate];
    state.leaves = state.leaves.filter((d) => d !== activeMemoDate);
    saveState();
    render();
    document.getElementById("memoDialog").close();
  });

  document.getElementById("cancelMemoBtn").addEventListener("click", () => {
    document.getElementById("memoDialog").close();
  });
});
