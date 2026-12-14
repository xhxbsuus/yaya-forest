;(() => {
  'use strict';
  let dialog, livePicture = '';
  // 合影只使用临时对象 URL，拼图退出即恢复原画。
  window.openSnapshotPuzzle = (blob) => {
    if(!blob || dialog?.open) return;
    if(!dialog) createPuzzle();
    const url = URL.createObjectURL(blob);
    livePicture = url;
    const title = dialog.querySelector('h2'), image = dialog.querySelector('.pz-photo');
    const original = dialog.style.getPropertyValue('--pz-image');
    const label = image.getAttribute('aria-label');
    const restore = () => {
      if(livePicture !== url) return;
      URL.revokeObjectURL(url);
      livePicture = '';
      dialog.style.setProperty('--pz-image', original);
      image.setAttribute('aria-label',label);
      title.textContent = '找回合影';
      dialog.querySelector('.pz-reset').click();
      window.removeEventListener('pagehide', leave);
    };
    const leave=()=>{if (dialog.open) dialog.close(); restore()};
    window.addEventListener('pagehide',leave,{once:true});
    dialog.addEventListener('close',restore,{once:true});
    title.textContent = '拼回我的森林合影';
    image.setAttribute('aria-label','微笑照相馆的合影');
    dialog.style.setProperty('--pz-image','url("'+url+'")');
    dialog.querySelector('.pz-reset').click();
    dialog.showModal();
  };
  window.openPuzzle = () => {
    if (!dialog) createPuzzle();
    if (!dialog.open) dialog.showModal();
  };

  function createPuzzle() {
    dialog = document.createElement('dialog');
    dialog.id = 'puzzle';
    dialog.setAttribute('aria-labelledby', 'puzzle-title');
    dialog.setAttribute('aria-describedby', 'puzzle-hint');
    dialog.innerHTML = `
      <button type="button" class="x" aria-label="关闭拼图">×</button>
      <h2 id="puzzle-title">找回合影</h2>
      <p id="puzzle-hint">点两块拼图交换位置，也可以直接拖动。</p>
      <div class="pz-frame">
        <div class="pz-board" role="group" aria-label="九宫格拼图"></div>
        <div class="pz-photo" role="img" aria-label="五位牙牙精灵在城堡前的合影" hidden></div>
      </div>
      <div class="pz-tools">
        <button type="button" class="pz-preview" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12-4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
          <span>看原图</span>
        </button>
        <output aria-live="polite"></output>
        <button type="button" class="pz-reset">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/></svg>
          <span>重新打乱</span>
        </button>
      </div>`;
    dialog.style.setProperty('--pz-image', 'url("' + new URL(window.pic('art2'),document.baseURI).href + '")');
    document.body.append(dialog);
    const get = selector => dialog.querySelector(selector);
    const board = get('.pz-board'), photo = get('.pz-photo');
    const preview = get('.pz-preview'), reset = get('.pz-reset');
    const tiles = Array.from({length:9}, (_, index) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'pz-tile';
      tile.dataset.slot = index;
      tile.innerHTML = '<span></span>';
      board.append(tile);
      return tile;
    });
    let order, moves, won, drag, skipClick = false, selected = -1;

    function paint() {
      const correct = order.filter((piece,i) => piece === i).length;
      won = correct === 9;
      tiles.forEach((tile,i) => {
        const piece = order[i];
        tile.dataset.piece = piece;
        tile.setAttribute('aria-label', `第${i+1}格，原图第${piece+1}块`);
        tile.setAttribute('aria-pressed', i === selected);
        tile.firstChild.style.backgroundPosition = `${piece%3*50}% ${Math.floor(piece/3)*50}%`;
      });
      dialog.classList.toggle('pz-won', won);
      photo.hidden = !won && !previewing();
      board.inert = !photo.hidden;
      preview.hidden = won;
      reset.querySelector('span').textContent = won ? '再玩一次' : '重新打乱';
      get('#puzzle-hint').textContent = won ? (livePicture ? '拼好啦！回照相馆可以保存这张合影。' : '五位精灵都到齐啦，笑一个！') :
        previewing() ? '记住合影里的位置，再回去拼拼看。' :
        selected < 0 ? '点两块拼图交换位置，也可以直接拖动。' : '再点一块，和选中的拼图交换位置。';
      get('output').textContent = won ? `合影完成！共用 ${moves} 步` : `拼对 ${correct}/9 块`;
    }

    function previewing() {
      return preview.getAttribute('aria-pressed') === 'true';
    }
    function showPhoto(show) {
      preview.setAttribute('aria-pressed',show);
      preview.querySelector('span').textContent = show ? '继续拼' : '看原图';
      selected = -1;
      paint();
    }
    function shuffle() {
      stopDrag();
      const previous = order;
      do {
        order = tiles.map((_,i) => i);
        for (let i = 8; i > 0; i--) {
          const j = Math.floor(Math.random() * (i+1));
          [order[i], order[j]] = [order[j], order[i]];
        }
      } while (order.filter((piece,i) => piece === i).length > 2 ||
        order.every((piece,i) => piece === previous?.[i]));
      moves = 0;
      showPhoto(false);
    }
    function swap(a,b) {
      [order[a], order[b]] = [order[b], order[a]];
      selected = -1;
      moves++;
      paint();
      if (won) {
        reset.focus({preventScroll:true});
        if (typeof window.chord === 'function') window.chord([7,12,16]);
      } else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const i of [a,b]) {
          tiles[i].firstChild.animate([{scale:.92},{scale:1}],{duration:230,easing:'ease-out'});
        }
      }
    }
    board.onclick = e => {
      const tile = e.target.closest('.pz-tile');
      if (!tile || won || !photo.hidden || (skipClick && e.detail)) return;
      const i = Number(tile.dataset.slot);
      if (selected >= 0 && i !== selected) swap(selected,i);
      else {
        selected = selected === i ? -1 : i;
        paint();
      }
    };
    board.onpointerdown = e => {
      const tile = e.target.closest('.pz-tile');
      if (!tile || e.button || !e.isPrimary || drag || !photo.hidden) return;
      skipClick = false;
      drag = {tile, id:e.pointerId, x:e.clientX, y:e.clientY};
      tile.setPointerCapture(e.pointerId);
    };
    const hit = e => document.elementFromPoint(e.clientX,e.clientY)?.closest('#puzzle .pz-tile');
    board.onpointermove = e => {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!skipClick && Math.hypot(dx,dy) < 6) return;
      skipClick = true;
      drag.tile.classList.add('pz-lift');
      drag.tile.firstChild.style.transform = `translate(${dx}px,${dy}px) scale(.94)`;
      const target = hit(e);
      tiles.forEach(tile => tile.classList.toggle('pz-drop', tile === target && tile !== drag.tile));
    };
    function stopDrag() {
      if (!drag) return;
      drag.tile.classList.remove('pz-lift');
      drag.tile.firstChild.style.transform = '';
      get('.pz-drop')?.classList.remove('pz-drop');
      drag = null;
    }
    board.onpointerup = e => {
      if (e.pointerId !== drag?.id) return;
      const from = drag.tile, to = hit(e);
      stopDrag();
      if (skipClick && to && from !== to) swap(+from.dataset.slot,+to.dataset.slot);
    };
    board.onpointercancel = board.onlostpointercapture = e => {
      if (e.pointerId === drag?.id) stopDrag();
    };
    preview.onclick = () => { stopDrag(); showPhoto(!previewing()); };
    reset.onclick = shuffle;
    get('.x').onclick = () => dialog.close();
    dialog.onclick = e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    };
    dialog.onclose = () => { stopDrag(); showPhoto(false); };
    shuffle();
  }
})();
