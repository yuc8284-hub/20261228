// 海洋大冒險 Ocean Adventure - p5.js sketch.js 版本

let mode = 'story'; // story | setup | lobby | quiz | fail | win
let levelName = '陽光沙灘';
let difficulty = 'easy';
let stage = 1;
let questionIndex = 0;
let coins = 0;
let gems = 0;
let correct = 0;
let wrong = 0;

let gender = null;
let maskStyle = null;
let clothes = null;

let player = { x: 400, y: 360, r: 22, speed: 4.5 };
let ball = { x: 520, y: 260, vx: 0, vy: 0, active: false, hits: 0 };
let dialog = null; // { title, text, options }
let toast = { text: '', timer: 0 };

const difficultyNames = { easy: '簡單模式', medium: '普通模式', hard: '困難模式' };
const levelNames = { easy: '可愛珊瑚礁海域', medium: '海底古文明遺跡', hard: '神祕深海' };
const rewards = { easy: { coin: 2, gem: 1 }, medium: { coin: 3, gem: 2 }, hard: { coin: 4, gem: 3 } };

const questionBank = {
  easy: [
    ['小丑魚最常和哪種生物生活在一起？', ['海葵', '鯊魚', '水母'], 0],
    ['海豚屬於哪一類動物？', ['魚類', '哺乳類', '爬蟲類'], 1],
    ['海龜用什麼呼吸？', ['鰓', '皮膚', '肺'], 2],
    ['海洋中最大的動物是？', ['海豚', '藍鯨', '海龜'], 1],
    ['珊瑚礁主要由什麼生物形成？', ['珊瑚蟲', '海草', '沙子'], 0]
  ],
  medium: [
    ['珊瑚主要屬於哪一類生物？', ['腔腸動物', '魚類', '植物'], 0],
    ['海草床的重要功能是？', ['提供生物棲地', '增加垃圾', '讓海水變熱'], 0],
    ['食物鏈中的生產者通常是？', ['浮游植物', '海豚', '鯊魚'], 0],
    ['海龜回到沙灘通常是為了？', ['產卵', '冬眠', '捕魚'], 0],
    ['塑膠垃圾可能造成什麼問題？', ['傷害海洋生物', '改善水質', '增加珊瑚'], 0]
  ],
  hard: [
    ['海洋酸化主要與哪種氣體增加有關？', ['氧氣', '二氧化碳', '氮氣'], 1],
    ['珊瑚白化常與什麼有關？', ['海水溫度升高', '月光變亮', '海水沒有鹽'], 0],
    ['深海生物發光可能具有什麼功能？', ['溝通或吸引獵物', '製造氧氣', '降低鹽度'], 0],
    ['紅樹林的重要功能之一是？', ['保護海岸', '增加垃圾', '加熱海水'], 0],
    ['海洋保護區的目的為何？', ['保護生態', '增加捕撈', '禁止生物移動'], 0]
  ]
};

function setup() {
  createCanvas(800, 520);
  textFont('Noto Sans TC, Microsoft JhengHei, sans-serif');
}

function showToast(msg) {
  toast.text = msg;
  toast.timer = 140;
}

function equipReady() {
  return Boolean(gender && maskStyle && clothes);
}

function draw() {
  drawBackground();

  if (mode === 'story') {
    drawStoryScreen();
    return;
  }

  if (mode === 'setup') {
    drawSetupScreen();
    return;
  }

  updatePlayer();
  updateVolleyball();

  drawEntities();
  drawPlayer();
  drawHUD();

  if (dialog) drawDialog();
  if (toast.timer > 0) {
    toast.timer--;
    push();
    fill(255, 255, 255, 235);
    noStroke();
    rectMode(CENTER);
    rect(width / 2, 82, textWidth(toast.text) + 36, 34, 999);
    fill(7, 90, 120);
    textAlign(CENTER, CENTER);
    textSize(14);
    text(toast.text, width / 2, 82);
    pop();
  }

  if (mode === 'fail') drawEndOverlay(true);
  if (mode === 'win') drawEndOverlay(false);
}

function drawBackground() {
  if (mode === 'lobby' || mode === 'setup' || mode === 'story') {
    background(142, 220, 255);
    noStroke();
    fill(38, 155, 208);
    rect(0, 0, width, 160);
    fill(241, 212, 154);
    rect(0, 160, width, height - 160);
    // 排球場
    fill(216, 141, 80);
    rect(220, 250, 360, 180, 12);
    stroke(255);
    strokeWeight(3);
    line(400, 250, 400, 430);
  } else if (difficulty === 'easy') {
    background(8, 127, 169);
  } else if (difficulty === 'medium') {
    background(18, 75, 120);
  } else {
    background(7, 27, 66);
  }
}

function drawStoryScreen() {
  drawOverlayCard(
    '🌊 海洋大冒險：失落的海洋之心',
    '先完成裝備選擇，再前往海灘打排球或下海答題。\n每關最多可答錯 2 題，答錯 3 題（含）以上會變暗並失敗！',
    [{ label: '前往裝備設定', x: width / 2, y: 340, action: () => (mode = 'setup') }]
  );
}

function drawSetupScreen() {
  drawOverlayCard(
    '🏖️ 沙灘裝備設定',
    `性別：${gender || '未選'}｜蛙鏡：${maskStyle || '未選'}｜泳衣：${clothes || '未選'}`,
    [
      { label: '男生', x: 260, y: 265, action: () => (gender = '男生') },
      { label: '女生', x: 540, y: 265, action: () => (gender = '女生') },
      { label: '普通蛙鏡', x: 260, y: 315, action: () => (maskStyle = '普通') },
      { label: '閃亮蛙鏡', x: 540, y: 315, action: () => (maskStyle = '閃亮') },
      { label: '潛水衣', x: 220, y: 365, action: () => (clothes = '潛水衣') },
      { label: '泳褲', x: 400, y: 365, action: () => (clothes = '泳褲') },
      { label: '泳裝', x: 580, y: 365, action: () => (clothes = '泳裝') },
      {
        label: equipReady() ? '完成設定，開始探索' : '請先選齊三項',
        x: width / 2,
        y: 430,
        action: () => {
          if (!equipReady()) return showToast('請先選好性別、蛙鏡與泳衣！');
          mode = 'lobby';
          levelName = '陽光沙灘';
          showToast('裝備完成！可用 WASD/方向鍵移動，空白鍵互動');
        }
      }
    ]
  );
}

function updatePlayer() {
  if (dialog || mode === 'fail' || mode === 'win') return;
  if (mode === 'lobby' && !equipReady()) return;

  let dx = 0;
  let dy = 0;
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) dx -= 1;
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) dx += 1;
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) dy -= 1;
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) dy += 1;

  const len = hypot(dx, dy);
  if (len > 0) {
    player.x += (dx / len) * player.speed;
    player.y += (dy / len) * player.speed;
  }
  player.x = constrain(player.x, 30, width - 30);
  player.y = constrain(player.y, 120, height - 30);
}

function updateVolleyball() {
  if (!ball.active) return;
  ball.x += ball.vx;
  ball.y += ball.vy;
  if (ball.x < 240 || ball.x > 560) ball.vx *= -1;
  if (ball.y < 260) ball.vy = abs(ball.vy);
  if (ball.y > 420) {
    ball.active = false;
    ball.hits = 0;
    dialog = {
      title: '排球漏接！',
      text: '這次沒有接到球，再試一次吧！',
      options: [
        { label: '重新發球', action: startBall },
        { label: '關閉', action: () => (dialog = null) }
      ]
    };
  }
}

function startBall() {
  dialog = null;
  ball.active = true;
  ball.x = 520;
  ball.y = 280;
  ball.vx = random(-3.5, -1.5);
  ball.vy = random(1.8, 3.2);
  showToast('球飛過來了！靠近後按空白鍵接球');
}

function drawEntities() {
  if (mode === 'lobby') {
    // 教練
    fill(255, 164, 58);
    circle(540, 310, 42);
    fill(255);
    textAlign(CENTER);
    textSize(12);
    text('排球教練', 540, 280);
    // 下海入口
    fill(22, 125, 167);
    rect(240, 145, 320, 26, 8);
    fill(255);
    text('▲ 往上方海邊按空白鍵：開始海底問答', 400, 163);
  } else if (mode === 'quiz') {
    fill(54, 166, 173);
    circle(400, 240, 46);
    fill(255);
    textAlign(CENTER);
    textSize(13);
    text('海洋研究員（按空白鍵答題）', 400, 205);
  }

  if (ball.active) {
    fill(255);
    circle(ball.x, ball.y, 26);
  }
}

function drawPlayer() {
  const colorMap = { 潛水衣: color(22, 143, 156), 泳褲: color(38, 137, 189), 泳裝: color(231, 122, 168) };
  fill(colorMap[clothes] || color(120));
  circle(player.x, player.y, player.r * 2);
  fill(maskStyle === '閃亮' ? color(140, 108, 255) : color(34));
  rect(player.x - 14, player.y - 8, 28, 8, 3);
}

function drawHUD() {
  push();
  fill(255, 255, 255, 235);
  noStroke();
  rect(12, 12, width - 24, 42, 12);
  fill(20, 83, 107);
  textAlign(LEFT, CENTER);
  textSize(14);
  text(
    `金幣:${coins}  寶石:${gems}  區域:${levelName}  關卡:${stage}/5  答對:${correct}/5  答錯:${wrong}/3`,
    24,
    33
  );
  pop();
}

function drawDialog() {
  push();
  fill(255, 255, 255, 248);
  stroke(255);
  rectMode(CENTER);
  rect(width / 2, height / 2, 460, 290, 20);
  fill(8, 123, 155);
  textAlign(CENTER, TOP);
  textSize(22);
  text(dialog.title, width / 2, height / 2 - 120);
  fill(49, 89, 107);
  textSize(15);
  text(dialog.text, width / 2, height / 2 - 75);

  dialog.options.forEach((opt, i) => {
    const by = height / 2 + i * 44;
    fill(32, 169, 197);
    noStroke();
    rect(width / 2, by, 320, 36, 10);
    fill(255);
    textAlign(CENTER, CENTER);
    text(opt.label, width / 2, by);
  });
  pop();
}

function drawEndOverlay(isFail) {
  push();
  fill(isFail ? color(3, 12, 24, 235) : color(255, 255, 255, 225));
  rect(0, 0, width, height);
  fill(isFail ? color(255, 123, 137) : color(8, 123, 155));
  textAlign(CENTER, CENTER);
  textSize(36);
  text(isFail ? '💔 挑戰失敗！' : '🏆 恭喜完成海洋大冒險！', width / 2, 180);
  fill(isFail ? 240 : 49, isFail ? 248 : 89, isFail ? 255 : 107);
  textSize(18);
  text(
    isFail ? `本關已答錯 ${wrong} 題（達 3 題上限）` : `金幣：${coins} 寶石：${gems}`,
    width / 2,
    240
  );
  drawButton('重新挑戰本關', width / 2 - 110, 330);
  drawButton('返回沙灘', width / 2 + 110, 330);
  pop();
}

function drawButton(label, x, y) {
  push();
  rectMode(CENTER);
  fill(32, 169, 197);
  noStroke();
  rect(x, y, 180, 44, 12);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(15);
  text(label, x, y);
  pop();
}

function drawOverlayCard(title, body, buttons) {
  push();
  fill(255, 255, 255, 245);
  rectMode(CENTER);
  rect(width / 2, height / 2, 620, 400, 24);
  fill(8, 123, 155);
  textAlign(CENTER, TOP);
  textSize(28);
  text(title, width / 2, 95);
  fill(49, 89, 107);
  textSize(16);
  text(body, width / 2, 155);
  buttons.forEach(b => drawButton(b.label, b.x, b.y));
  pop();
}

function keyPressed() {
  if (key !== ' ' && key !== 'e' && key !== 'E') return;
  if (dialog) return;

  if (ball.active && dist(player.x, player.y, ball.x, ball.y) < 60) {
    ball.hits++;
    ball.vy = -abs(ball.vy) * 1.05;
    if (ball.hits >= 3) {
      ball.active = false;
      ball.hits = 0;
      coins += 10;
      showToast('🏐 排球挑戰完成！獲得 10 金幣');
    } else {
      showToast(`接球成功 ${ball.hits}/3`);
    }
    return;
  }

  if (mode === 'lobby') {
    if (dist(player.x, player.y, 540, 310) < 75) {
      dialog = {
        title: '🏐 排球教練',
        text: '來回接球 3 次可獲得 10 金幣！',
        options: [
          { label: '開始發球', action: startBall },
          { label: '先不要', action: () => (dialog = null) }
        ]
      };
    } else if (player.y < 195) {
      dialog = {
        title: '選擇挑戰難度',
        text: '答錯 3 題（含）以上會立即失敗',
        options: ['easy', 'medium', 'hard'].map(lv => ({
          label: difficultyNames[lv],
          action: () => startQuiz(lv)
        }))
      };
    }
  } else if (mode === 'quiz') {
    openQuestion();
  }
}

function startQuiz(lv) {
  difficulty = lv;
  stage = 1;
  questionIndex = 0;
  correct = 0;
  wrong = 0;
  mode = 'quiz';
  levelName = levelNames[lv];
  dialog = null;
  openQuestion();
}

function openQuestion() {
  const q = questionBank[difficulty][stage - 1][questionIndex];
  if (!q) {
    finishStage();
    return;
  }
  dialog = {
    title: `第 ${stage} 關｜第 ${questionIndex + 1} 題`,
    text: q[0],
    options: q[1].map((opt, idx) => ({
      label: opt,
      action: () => answerQuestion(idx, q)
    }))
  };
}

function answerQuestion(choice, q) {
  dialog = null;
  if (choice === q[2]) {
    correct++;
    coins += 5;
    showToast('答對了！+5 金幣');
  } else {
    wrong++;
    showToast(`答錯了（${wrong}/3）`);
  }

  if (wrong >= 3) {
    mode = 'fail';
    return;
  }

  questionIndex++;
  if (questionIndex >= 5) finishStage();
  else openQuestion();
}

function finishStage() {
  const r = rewards[difficulty];
  coins += r.coin;
  gems += r.gem;
  if (stage < 5) {
    stage++;
    questionIndex = 0;
    correct = 0;
    wrong = 0;
    showToast(`🎉 第 ${stage - 1} 關完成！進入第 ${stage} 關`);
  } else if (difficulty !== 'hard') {
    const order = ['easy', 'medium', 'hard'];
    startQuiz(order[order.indexOf(difficulty) + 1]);
  } else {
    mode = 'win';
  }
}

function mousePressed() {
  if (mode === 'story') {
    if (hitBtn(width / 2, 340, 180, 44)) mode = 'setup';
    return;
  }
  if (mode === 'setup') {
    const defs = [
      [260, 265, () => (gender = '男生')],
      [540, 265, () => (gender = '女生')],
      [260, 315, () => (maskStyle = '普通')],
      [540, 315, () => (maskStyle = '閃亮')],
      [220, 365, () => (clothes = '潛水衣')],
      [400, 365, () => (clothes = '泳褲')],
      [580, 365, () => (clothes = '泳裝')],
      [width / 2, 430, () => {
        if (!equipReady()) return showToast('請先選好性別、蛙鏡與泳衣！');
        mode = 'lobby';
        levelName = '陽光沙灘';
      }]
    ];
    for (const [x, y, fn] of defs) {
      if (hitBtn(x, y, 180, 44)) return fn();
    }
    return;
  }
  if (mode === 'fail' || mode === 'win') {
    if (hitBtn(width / 2 - 110, 330, 180, 44)) {
      questionIndex = 0;
      correct = 0;
      wrong = 0;
      mode = 'quiz';
    } else if (hitBtn(width / 2 + 110, 330, 180, 44)) {
      questionIndex = 0;
      correct = 0;
      wrong = 0;
      mode = 'lobby';
      levelName = '陽光沙灘';
    }
    return;
  }
  if (dialog) {
    dialog.options.forEach((opt, i) => {
      const by = height / 2 + i * 44;
      if (hitBtn(width / 2, by, 320, 36)) opt.action();
    });
  }
}

function hitBtn(x, y, w, h) {
  return abs(mouseX - x) <= w / 2 && abs(mouseY - y) <= h / 2;
}