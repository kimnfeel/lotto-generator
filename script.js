const drawBtn = document.getElementById("drawBtn");
const ballsEl = document.getElementById("balls");
const historyList = document.getElementById("historyList");

const STORAGE_KEY = "lotto-history";

// 저장된 기록을 불러와 화면에 표시 (없으면 안내 문구)
let history = loadHistory();
renderHistory();
showPlaceholder();

drawBtn.addEventListener("click", drawNumbers);

function drawNumbers() {
  const numbers = pickSix();
  renderBalls(numbers);

  // 기록에 추가하고 저장
  const record = {
    id: Date.now(),
    numbers,
    time: new Date().toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
  history.unshift(record);
  if (history.length > 20) history = history.slice(0, 20); // 최근 20개 유지
  saveHistory();
  renderHistory();
}

// 1~45 중 중복 없이 6개를 뽑아 오름차순 정렬
function pickSix() {
  const pool = [];
  for (let i = 1; i <= 45; i++) pool.push(i);

  const picked = [];
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return picked.sort((a, b) => a - b);
}

function renderBalls(numbers) {
  ballsEl.innerHTML = "";
  numbers.forEach((n, i) => {
    const ball = document.createElement("div");
    ball.className = `ball ${rangeClass(n)}`;
    ball.textContent = n;
    ball.style.animationDelay = `${i * 0.1}s`; // 하나씩 차례로 등장
    ballsEl.appendChild(ball);
  });
}

// 번호대별 색상 클래스
function rangeClass(n) {
  if (n <= 10) return "range-1";
  if (n <= 20) return "range-2";
  if (n <= 30) return "range-3";
  if (n <= 40) return "range-4";
  return "range-5";
}

// 기록 전체를 다시 그림
function renderHistory() {
  historyList.innerHTML = "";

  if (history.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "아직 기록이 없어요";
    historyList.appendChild(li);
    return;
  }

  history.forEach((record) => {
    const li = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = `${record.time}  →  ${record.numbers.join(", ")}`;

    const delBtn = document.createElement("button");
    delBtn.className = "del-btn";
    delBtn.textContent = "✕";
    delBtn.title = "이 기록 삭제";
    delBtn.addEventListener("click", () => deleteRecord(record.id));

    li.appendChild(text);
    li.appendChild(delBtn);
    historyList.appendChild(li);
  });
}

// 선택한 기록 하나 삭제
function deleteRecord(id) {
  history = history.filter((record) => record.id !== id);
  saveHistory();
  renderHistory();
}

// localStorage 저장/불러오기
function saveHistory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function showPlaceholder() {
  ballsEl.innerHTML = '<span class="placeholder">아래 버튼을 눌러주세요</span>';
}
