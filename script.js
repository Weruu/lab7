document.addEventListener("DOMContentLoaded", () => {
  const playBtn = document.getElementById("playBtn");
  const work = document.getElementById("work");
  const closeBtn = document.getElementById("closeBtn");
  const startBtn = document.getElementById("startBtn");
  const reloadBtn = document.getElementById("reloadBtn");
  const messagesDiv = document.getElementById("messages");
  const anim = document.getElementById("anim");
  const eventsTableContainer = document.getElementById("eventsTableContainer");

  let eventCounter = 0;
  let animating = false;
  let timerId = null;
  let squares = [];

  async function clearServerEvents() {
    try {
      await fetch("get_events.php?clear=1");
    } catch (_) {}
  }

  function disableStartButton() {
    startBtn.disabled = true;
    startBtn.setAttribute("aria-disabled", "true");
  }

  function enableStartButton() {
    startBtn.disabled = false;
    startBtn.removeAttribute("aria-disabled");
  }

  function recordEvent(message) {
    eventCounter += 1;
    const now = new Date();
    const localTime = now.toLocaleString("uk-UA");
    const div = document.createElement("div");
    div.textContent = message;
    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    const eventObj = {
      number: eventCounter,
      message: message,
      localTime: localTime,
    };
    let arr;
    try {
      arr = JSON.parse(localStorage.getItem("events_local")) || [];
    } catch (e) {
      arr = [];
    }
    arr.push(eventObj);
    localStorage.setItem("events_local", JSON.stringify(arr));
    fetch("store_event.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventObj),
    }).catch(() => {});
  }

  function showWork() {
    work.classList.remove("hidden");
    messagesDiv.innerHTML = "";
    enableStartButton();
    startBtn.classList.remove("hidden");
    reloadBtn.classList.add("hidden");
    eventCounter = 0;
    eventsTableContainer.classList.add("hidden");
    eventsTableContainer.innerHTML = "";
  }

  function hideWork() {
    work.classList.add("hidden");
  }

  function createSquare(colorClass, x, y, vx, vy) {
    const el = document.createElement("div");
    el.classList.add("square", colorClass);
    anim.appendChild(el);
    return { el, x, y, vx, vy };
  }

  function initSquares() {
    squares.forEach((sq) => sq.el.remove());
    squares = [];
    const width = anim.clientWidth;
    const height = anim.clientHeight;
    const maxX = width - 15;
    const x1 = Math.random() * maxX;
    const y1 = 5;
    const speed = 2;
    let angle1 = Math.random() * Math.PI;
    let vx1 = speed * Math.cos(angle1);
    let vy1 = speed * Math.sin(angle1);
    if (vy1 < 0) vy1 = -vy1;
    const x2 = Math.random() * maxX;
    const y2 = height - 15 - 5;
    let angle2 = Math.random() * Math.PI;
    let vx2 = speed * Math.cos(angle2);
    let vy2 = speed * Math.sin(angle2);
    if (vy2 > 0) vy2 = -vy2;
    const sq1 = createSquare("green", x1, y1, vx1, vy1);
    const sq2 = createSquare("orange", x2, y2, vx2, vy2);
    squares.push(sq1, sq2);
    updateDomPositions();
  }

  function updateDomPositions() {
    squares.forEach((sq) => {
      sq.el.style.transform = `translate(${sq.x}px, ${sq.y}px)`;
    });
  }

  function stepAnimation() {
    const width = anim.clientWidth;
    const height = anim.clientHeight;
    const halfHeight = height / 2;
    squares.forEach((sq) => {
      sq.x += sq.vx;
      sq.y += sq.vy;
      if (sq.x <= 0) {
        sq.x = 0;
        sq.vx = -sq.vx;
        recordEvent("Дотик до лівої стінки");
      } else if (sq.x >= width - 15) {
        sq.x = width - 15;
        sq.vx = -sq.vx;
        recordEvent("Дотик до правої стінки");
      }
      if (sq.y <= 0) {
        sq.y = 0;
        sq.vy = -sq.vy;
        recordEvent("Дотик до верхньої стінки");
      } else if (sq.y >= height - 15) {
        sq.y = height - 15;
        sq.vy = -sq.vy;
        recordEvent("Дотик до нижньої стінки");
      }
    });
    const a = squares[0];
    const b = squares[1];
    if (a.x < b.x + 15 && a.x + 15 > b.x && a.y < b.y + 15 && a.y + 15 > b.y) {
      a.vx = -a.vx;
      a.vy = -a.vy;
      b.vx = -b.vx;
      b.vy = -b.vy;
      recordEvent("Зіткнення квадратів");
    }
    updateDomPositions();
    recordEvent("Крок анімації");
    const inTop = squares.every((sq) => sq.y + 15 <= halfHeight);
    const inBottom = squares.every((sq) => sq.y >= halfHeight);
    if (inTop || inBottom) {
      recordEvent("Квадрати повністю в одній половині – анімація зупинена");
      stopAnimation();
      startBtn.disabled = true;
      startBtn.classList.add("hidden");
      reloadBtn.classList.remove("hidden");
    }
  }

  function startAnimation() {
    initSquares();
    animating = true;
    timerId = setInterval(stepAnimation, 20);
  }

  function stopAnimation() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    animating = false;
  }

  async function sendBatchToServer() {
    let arr;
    try {
      arr = JSON.parse(localStorage.getItem("events_local")) || [];
    } catch (e) {
      arr = [];
    }
    if (arr.length === 0) return;
    await fetch("store_batch.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(arr),
    });
    localStorage.removeItem("events_local");
  }

  async function showEventsTable() {
    const response = await fetch("get_events.php");
    const data = await response.json();
    const table = document.createElement("table");
    const headerRow = document.createElement("tr");
    const th1 = document.createElement("th");
    th1.textContent = "Події (серверний час)";
    const th2 = document.createElement("th");
    th2.textContent = "Події (локальний час)";
    headerRow.appendChild(th1);
    headerRow.appendChild(th2);
    table.appendChild(headerRow);
    const maxRows = Math.max(data.immediate.length, data.batch.length);
    for (let i = 0; i < maxRows; i++) {
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      const td2 = document.createElement("td");
      const ev1 = data.immediate[i];
      const ev2 = data.batch[i];
      if (ev1) {
        td1.innerHTML = `<strong>${ev1.number}.</strong> ${ev1.message}<br>${ev1.serverTime}`;
      }
      if (ev2) {
        td2.innerHTML = `<strong>${ev2.number}.</strong> ${ev2.message}<br>${ev2.localTime}`;
      }
      tr.appendChild(td1);
      tr.appendChild(td2);
      table.appendChild(tr);
    }
    eventsTableContainer.innerHTML = "";
    eventsTableContainer.appendChild(table);
    eventsTableContainer.classList.remove("hidden");
  }

  playBtn.addEventListener("click", async () => {
    await clearServerEvents();
    showWork();
    recordEvent("Натиснуто кнопку play");
  });

  closeBtn.addEventListener("click", async () => {
    recordEvent("Натиснуто кнопку close");
    stopAnimation();
    try {
      await sendBatchToServer();
      await showEventsTable();
    } catch (err) {
      console.error("Помилка під час відправки або отримання даних:", err);
    }
    hideWork();
  });

  startBtn.addEventListener("click", () => {
    if (animating) return;

    disableStartButton();
    recordEvent("Натиснуто кнопку start");
    reloadBtn.classList.add("hidden");
    startAnimation();
  });

  reloadBtn.addEventListener("click", async () => {
    await clearServerEvents();
    recordEvent("Натиснуто кнопку reload");
    stopAnimation();
    enableStartButton();
    startBtn.classList.remove("hidden");
    reloadBtn.classList.add("hidden");
    messagesDiv.innerHTML = "";
    initSquares();
  });
});
