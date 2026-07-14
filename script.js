(() => {
  const CHOICES = ['rock', 'scissors', 'paper'];
  const EMOJI = { rock: '✊', paper: '✋', scissors: '✌️' };
  const LABEL = { rock: '바위', paper: '보', scissors: '가위' };

  const ROUND_TIME_MS = 5000;
  const REVEAL_PAUSE_MS = 1400;
  const DRAW_PAUSE_MS = 1200;
  const WIN_SCORE = 3;
  const MAX_ROUNDS = 5;

  const myScoreEl = document.getElementById('my-score');
  const oppScoreEl = document.getElementById('opp-score');
  const statusBar = document.getElementById('status-bar');
  const statusText = document.getElementById('status-text');
  const roundCounter = document.getElementById('round-counter');
  const timerFill = document.getElementById('timer-fill');
  const myEmoji = document.getElementById('my-emoji');
  const oppEmoji = document.getElementById('opp-emoji');
  const buttons = Array.from(document.querySelectorAll('.choice-btn'));
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');
  const restartBtn = document.getElementById('restart-btn');

  let myScore = 0;
  let oppScore = 0;
  let roundsPlayed = 0;
  let phase = 'countdown'; // countdown | reveal | gameover
  let opponentChoice = null;
  let deadline = 0;
  let rafId = null;
  let phaseTimeoutId = null;

  function beats(a, b) {
    return (
      (a === 'rock' && b === 'scissors') ||
      (a === 'scissors' && b === 'paper') ||
      (a === 'paper' && b === 'rock')
    );
  }

  function setButtonsEnabled(enabled) {
    buttons.forEach(b => (b.disabled = !enabled));
  }

  function setCardsHidden() {
    myEmoji.textContent = '❓';
    oppEmoji.textContent = '❓';
    myEmoji.classList.remove('reveal');
    oppEmoji.classList.remove('reveal');
  }

  function revealCards(playerChoice) {
    myEmoji.textContent = playerChoice ? EMOJI[playerChoice] : '⏰';
    oppEmoji.textContent = EMOJI[opponentChoice];
    myEmoji.classList.add('reveal');
    oppEmoji.classList.add('reveal');
  }

  function setStatus(cls, text) {
    statusBar.className = cls;
    statusText.textContent = text;
  }

  function updateScoreUI() {
    myScoreEl.textContent = String(myScore);
    oppScoreEl.textContent = String(oppScore);
  }

  function updateRoundUI() {
    const current = Math.min(roundsPlayed + 1, MAX_ROUNDS);
    roundCounter.textContent = `라운드 ${current} / ${MAX_ROUNDS}`;
  }

  function startRound() {
    phase = 'countdown';
    opponentChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
    deadline = Date.now() + ROUND_TIME_MS;
    setCardsHidden();
    setButtonsEnabled(true);
    updateRoundUI();
    setStatus('playing', '선택하세요!');
    timerFill.style.width = '100%';
    timerFill.classList.remove('urgent', 'critical');
  }

  function handlePick(choice) {
    if (phase !== 'countdown') return;
    phase = 'reveal';
    setButtonsEnabled(false);
    revealCards(choice);

    let outcome;
    if (choice === null) {
      outcome = 'timeout';
    } else if (choice === opponentChoice) {
      outcome = 'draw';
    } else if (beats(choice, opponentChoice)) {
      outcome = 'win';
    } else {
      outcome = 'lose';
    }

    if (outcome === 'draw') {
      setStatus('draw', '무승부! 다시 대결');
      phaseTimeoutId = setTimeout(startRound, DRAW_PAUSE_MS);
      return;
    }

    roundsPlayed++;
    if (outcome === 'win') {
      myScore++;
      setStatus('win', '이번 판 승리!');
    } else if (outcome === 'lose') {
      oppScore++;
      setStatus('lose', '이번 판 패배...');
    } else {
      oppScore++;
      setStatus('lose', '시간 초과! 패배');
    }
    updateScoreUI();

    if (myScore >= WIN_SCORE || oppScore >= WIN_SCORE) {
      phaseTimeoutId = setTimeout(() => gameOver(myScore > oppScore), REVEAL_PAUSE_MS);
    } else {
      phaseTimeoutId = setTimeout(startRound, REVEAL_PAUSE_MS);
    }
  }

  function gameOver(playerWon) {
    phase = 'gameover';
    setButtonsEnabled(false);
    setStatus(playerWon ? 'win' : 'lose', playerWon ? '최종 승리!' : '최종 패배...');
    overlay.classList.remove('hidden', 'win-final', 'lose-final');
    overlay.classList.add(playerWon ? 'win-final' : 'lose-final');
    overlayTitle.textContent = playerWon ? '승리!' : '패배';
    overlayDesc.textContent = `최종 스코어 ${myScore} : ${oppScore}`;
  }

  function restart() {
    if (phaseTimeoutId) clearTimeout(phaseTimeoutId);
    myScore = 0;
    oppScore = 0;
    roundsPlayed = 0;
    updateScoreUI();
    overlay.classList.add('hidden');
    startRound();
  }

  function loop() {
    if (phase === 'countdown') {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        handlePick(null);
      } else {
        const pct = Math.max(0, (remaining / ROUND_TIME_MS) * 100);
        timerFill.style.width = `${pct}%`;
        const sec = Math.ceil(remaining / 1000);
        timerFill.classList.remove('urgent', 'critical');
        if (remaining <= 1000) {
          timerFill.classList.add('critical');
          setStatus('urgent', `서둘러요! (${sec}초)`);
        } else if (remaining <= 2500) {
          timerFill.classList.add('urgent');
          setStatus('urgent', `선택하세요! (${sec}초)`);
        } else {
          setStatus('playing', `선택하세요! (${sec}초)`);
        }
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  buttons.forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      handlePick(btn.dataset.choice);
    });
  });

  restartBtn.addEventListener('click', restart);

  startRound();
  rafId = requestAnimationFrame(loop);
})();
