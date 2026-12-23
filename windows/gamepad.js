(() => {
  const deadZone = 0.24;
  const labels = {
    hand: '← → 手札・ロード　／　決定で選択　／　メニューで一時停止',
    aim: 'スティック・十字キーで照準　／　決定で配置　／　戻るで取消',
  };
  const handHelp = () => G.practice ? '決定でカードを選択　／　メニューで一時停止' : labels.hand;
  let active = false;
  let padIndex = -1;
  let focused = null;
  let game = null;
  let handIndex = 0;
  let aiming = false;
  let changingSelect = false;
  let cursor = { x: W / 2, y: H * .73 };
  let held = [];
  let lastDirection = '';
  let nextRepeat = 0;
  let lastFrame = 0;

  function focus(control, scroll = false) {
    if (focused === control) return;
    focused?.removeAttribute('data-gamepad-focus');
    focused = control;
    if (!control) return;
    control.setAttribute('data-gamepad-focus', '');
    control.focus({ preventScroll: true });
    if (scroll) control.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function menuControls(scope) {
    return [...scope.querySelectorAll('button, select, input, summary, a[href]')]
      .filter(control => !control.matches(':disabled, [type=hidden]') &&
        !control.closest('[hidden], [inert]') && control.getClientRects().length &&
        getComputedStyle(control).visibility === 'visible');
  }

  function nextControl(controls, current, dx, dy) {
    const bounds = current.getBoundingClientRect();
    const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
    let best = current;
    let bestScore = Infinity;
    for (const candidate of controls) {
      if (candidate === current) continue;
      const rect = candidate.getBoundingClientRect();
      const x = rect.x + rect.width / 2 - center.x;
      const y = rect.y + rect.height / 2 - center.y;
      const along = x * dx + y * dy;
      const across = Math.abs(x * dy - y * dx);
      const score = along + across * 2.5;
      if (along > 4 && score < bestScore) {
        best = candidate;
        bestScore = score;
      }
    }
    return best;
  }

  function menu(dialog, dx, dy, confirm, back, moved) {
    const scope = dialog || $('overlay');
    const controls = menuControls(scope);
    if (!dialog) controls.push(...menuControls($('menuDock')));
    if (!controls.includes(focused)) {
      changingSelect = false;
      const primary = !dialog && (scope.querySelector('.homeBattle') || $('startMatch'));
      const initial = controls.includes(document.activeElement) ? document.activeElement : primary || controls[0];
      focus(initial, true);
    }
    if (back) {
      if (changingSelect) changingSelect = false;
      else if (dialog) dialog.close();
      else if (menuTab !== 'home' || G?.over) {
        showMenu('home');
        window.scrollTo(0, 0);
      }
      return;
    }
    if (!focused) return;
    if (confirm && focused instanceof HTMLSelectElement) {
      changingSelect = !changingSelect;
      return;
    }
    if (changingSelect && moved) {
      const select = focused;
      const index = clamp(select.selectedIndex + (dy || dx), 0, select.options.length - 1);
      if (index !== select.selectedIndex && !select.options[index].disabled) {
        select.selectedIndex = index;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        if (!select.isConnected) focus(document.getElementById(select.id), true);
      }
      return;
    }
    if (moved) focus(nextControl(controls, focused, dx, dy), true);
    if (confirm) focused.click();
  }

  function battle(dx, dy, moved, confirm, back, pause, x, y, dt) {
    if (game !== G) {
      game = G;
      handIndex = 0;
      aiming = false;
      cursor = { x: W / 2, y: H * .73 };
      setText('info', handHelp());
    }
    if (handDrag || boardAim) return;
    if (aiming && !G.selected) aiming = false;
    if (pause || (back && !aiming)) {
      $('pauseMatch').click();
      return;
    }
    const hand = [...$('hand').children];
    if (!$('lordBtn').disabled) hand.push($('lordBtn'));
    handIndex = Math.min(handIndex, hand.length - 1);
    if (!aiming) {
      if (moved && dx) handIndex = (handIndex + dx + hand.length) % hand.length;
      const card = hand[handIndex];
      focus(card);
      if (confirm) {
        G.selected = card.dataset.key || 'lord';
        G.hover = cursor;
        aiming = true;
        infoTimer = 0;
        setText('info', labels.aim);
        updateUI();
      }
      return;
    }
    if (back) {
      aiming = false;
      G.selected = null;
      G.hover = null;
      infoTimer = 0;
      setText('info', handHelp());
      updateUI();
      return;
    }
    const magnitude = Math.max(1, Math.hypot(x, y));
    cursor = {
      x: clamp(cursor.x + x / magnitude * 285 * dt, 0, W),
      y: clamp(cursor.y + y / magnitude * 285 * dt, 0, H),
    };
    G.hover = cursor;
    if (!confirm || !G.selected) return;
    if (G.selected === 'lord') castLord(0, cursor.x, cursor.y);
    else tryDeploy(0, G.selected, cursor.x, cursor.y);
    if (!G.selected) {
      aiming = false;
      G.hover = null;
      infoTimer = 0;
      setText('info', handHelp());
      focus($('hand').children[handIndex] || $('lordBtn'));
    }
    updateUI();
  }

  function setActive(value) {
    if (active === value) return;
    active = value;
    document.documentElement.classList.toggle('gamepad-active', value);
    if (!value) {
      if (aiming && game === G && G) {
        G.selected = null;
        G.hover = null;
        updateUI();
      }
      if (game === G && G && !G.over) setText('info', DEFAULT_INFO);
      aiming = false;
      game = null;
      changingSelect = false;
      focus(null);
    }
  }

  document.addEventListener('pointerdown', () => setActive(false), true);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const pads = Array.from(navigator.getGamepads?.() ?? []);
    const pad = pads[padIndex] || pads.find(entry => entry?.mapping === 'standard');
    if (!pad || !document.hasFocus()) {
      if (!pad) setActive(false);
      return;
    }
    if (padIndex !== pad.index) {
      held = [];
      lastDirection = '';
      padIndex = pad.index;
    }
    const pressed = pad.buttons.map(button => button.pressed);
    const just = index => pressed[index] && !held[index];
    const confirm = just(0);
    const back = just(1);
    const pause = just(9);
    held = pressed;
    const axis = index => Math.abs(pad.axes[index] || 0) > deadZone ? pad.axes[index] : 0;
    const x = Number(!!pressed[15]) - Number(!!pressed[14]) || axis(0);
    const y = Number(!!pressed[13]) - Number(!!pressed[12]) || axis(1);
    const dx = Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 0;
    const dy = dx ? 0 : Math.sign(y);
    const direction = dx || dy ? `${dx},${dy}` : '';
    const moved = Boolean(direction && (direction !== lastDirection || now >= nextRepeat));
    if (moved) nextRepeat = now + (direction === lastDirection ? 105 : 260);
    lastDirection = direction;
    if (confirm || back || pause || moved) setActive(true);
    if (!active || G?.ending) return;

    const dialog = document.querySelector('dialog[open]');
    if (G && !G.over && !G.paused && !dialog && !$('battleHud').inert) {
      battle(dx, dy, moved, confirm, back, pause, x, y, dt);
    } else {
      if (!dialog && !$('overlay').querySelector('.gamepad-help')) {
        const help = document.createElement('p');
        help.className = 'gamepad-help';
        help.textContent = '十字キー・スティックで移動　／　決定・戻る';
        $('overlay').querySelector('.menuHead')?.after(help);
      }
      menu(dialog, dx, dy, confirm, back || (pause && dialog?.id === 'pauseDialog'), moved);
    }
  }
  requestAnimationFrame(frame);
})();
