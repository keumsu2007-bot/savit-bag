(() => {
  'use strict';

  const formatKRW = (n) => `₩${Number(n).toLocaleString('ko-KR')}`;

  // =========================================================
  // 1. TOP BROWSER-TAB SWITCHER (PRODUCT vs BLANK PPT)
  // =========================================================
  const tabButtons = document.querySelectorAll('.browser-tab');
  const panelProduct = document.getElementById('panelProduct');
  const panelPresentation = document.getElementById('panelPresentation');
  const productSubNav = document.getElementById('productSubNav');

  function switchMainTab(target) {
    const isProduct = target === 'product';
    tabButtons.forEach((btn) => {
      const active = btn.dataset.maintab === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (panelProduct) panelProduct.hidden = !isProduct;
    if (productSubNav) productSubNav.hidden = !isProduct;
    if (panelPresentation) panelPresentation.hidden = isProduct;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchMainTab(btn.dataset.maintab));
  });

  // =========================================================
  // 2. HERO BASE IMAGE ANGLE SWITCHER (3 VIEWS: 정면, 측면, 에디션)
  // =========================================================
  const heroBaseImg = document.getElementById('heroBaseImg');
  const heroStageTag = document.getElementById('heroStageTag');
  const heroViewBtns = document.querySelectorAll('.hero-view-btn');

  heroViewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      heroViewBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (heroStageTag && btn.dataset.tag) {
        heroStageTag.textContent = btn.dataset.tag;
      }
      if (heroBaseImg && btn.dataset.src) {
        heroBaseImg.style.opacity = '0.25';
        setTimeout(() => {
          heroBaseImg.src = btn.dataset.src;
          if (btn.dataset.alt) heroBaseImg.alt = btn.dataset.alt;
          heroBaseImg.style.opacity = '1';
        }, 140);
      }
    });
  });

  // =========================================================
  // 2B. HARDWARE TRIO LIGHTBOX MODAL
  // =========================================================
  const HARDWARE_ZOOM_PHOTOS = [
    { src: 'assets/img/bag-display-front-on.png', caption: '정면 장착 — 가방 상단 정면 클립 결합 모습' },
    { src: 'assets/img/bag-display-side-on.png', caption: '클립 결합 — 측면에서 본 탄탄한 클립 고정 구조' },
    { src: 'assets/img/bag-display-pocket-on.png', caption: '사이드 장착 — 사이드 포켓 상단에 디스플레이 장착' }
  ];
  const lightboxModal = document.getElementById('imageLightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  let lightboxIndex = 0;

  function renderLightbox() {
    const item = HARDWARE_ZOOM_PHOTOS[lightboxIndex];
    if (!item || !lightboxImg) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
    if (lightboxCounter) lightboxCounter.textContent = `${lightboxIndex + 1} / ${HARDWARE_ZOOM_PHOTOS.length}`;
  }

  function openLightbox(idx) {
    lightboxIndex = (idx + HARDWARE_ZOOM_PHOTOS.length) % HARDWARE_ZOOM_PHOTOS.length;
    renderLightbox();
    if (lightboxModal) {
      lightboxModal.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    if (lightboxModal) {
      lightboxModal.hidden = true;
      document.body.style.overflow = '';
    }
  }

  document.querySelectorAll('.hw-trio-item[data-zoom-index]').forEach((el) => {
    const idx = Number(el.dataset.zoomIndex);
    el.addEventListener('click', () => openLightbox(idx));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => openLightbox(lightboxIndex - 1));
  if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => openLightbox(lightboxIndex + 1));

  // =========================================================
  // 3. INITIALIZE 3D VIEWERS (SINGLE COLORWAY BAG + DISPLAY)
  // =========================================================
  const bag3D = window.MUNE3D ? window.MUNE3D.initBagViewer() : null;
  const display3D = window.MUNE3D ? window.MUNE3D.initDisplayViewer() : null;

  document.querySelectorAll('[data-bag-angle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-bag-angle]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (bag3D) bag3D.setAngle(btn.dataset.bagAngle);
    });
  });

  const bagAutoSpinBtn = document.getElementById('bagAutoSpinBtn');
  let isBagSpinning = false;
  if (bagAutoSpinBtn) {
    bagAutoSpinBtn.addEventListener('click', () => {
      isBagSpinning = !isBagSpinning;
      bagAutoSpinBtn.classList.toggle('active', isBagSpinning);
      bagAutoSpinBtn.textContent = isBagSpinning ? '360° 자동 회전 끄기' : '360° 자동 회전 켜기';
      if (bag3D) bag3D.setAutoSpin(isBagSpinning);
    });
  }

  const bagResetViewBtn = document.getElementById('bagResetViewBtn');
  if (bagResetViewBtn) {
    bagResetViewBtn.addEventListener('click', () => {
      isBagSpinning = false;
      if (bagAutoSpinBtn) {
        bagAutoSpinBtn.classList.remove('active');
        bagAutoSpinBtn.textContent = '360° 자동 회전 켜기';
      }
      document.querySelectorAll('[data-bag-angle]').forEach((b) => {
        b.classList.toggle('active', b.dataset.bagAngle === 'front');
      });
      if (bag3D) bag3D.setAngle('front');
    });
  }

  // =========================================================
  // 4. INTERACTIVE SIMULATOR + CLIP DISPLAY (LIVE & 3D)
  // =========================================================
  const MART_ITEMS = [
    { id: 'milk', name: '저지방 우유 900ml', category: '유제품', price: 1980, originalPrice: 2480, saleLabel: '홈플러스 세일', checklist: true },
    { id: 'tomato', name: '완숙 토마토 1kg', category: '신선식품', price: 3980, originalPrice: 5980, saleLabel: '이마트 세일', checklist: true },
    { id: 'lettuce', name: '국내산 양상추 1입', category: '신선식품', price: 2480, originalPrice: 2990, saleLabel: '롯데마트 세일', checklist: true },
    { id: 'apple', name: '고당도 사과 4입', category: '신선식품', price: 3980, originalPrice: 5400, saleLabel: '이마트 세일', checklist: false },
    { id: 'olive', name: '엑스트라버진 올리브유', category: '식료품', price: 14900, originalPrice: 17500, saleLabel: '15% 할인', checklist: false },
    { id: 'detergent', name: '친환경 세탁세제 1.5L', category: '생활용품', price: 11500, originalPrice: 11500, saleLabel: '', checklist: true }
  ];

  let budgetLimit = 35000;
  let cart = [
    { ...MART_ITEMS[0], uid: 1 },
    { ...MART_ITEMS[1], uid: 2 },
    { ...MART_ITEMS[2], uid: 3 }
  ];
  let uidSeq = 4;
  let activeScreenTab = 'budget';
  let activeAlerts = [];
  let extraChecklistItems = [];

  const martGrid = document.getElementById('martItemsGrid');
  const receiptList = document.getElementById('receiptList');
  const totalCountText = document.getElementById('totalCountText');
  const totalSavedText = document.getElementById('totalSavedText');
  const totalSpentText = document.getElementById('totalSpentText');
  const budgetRange = document.getElementById('budgetLimitRange');
  const budgetLimitText = document.getElementById('budgetLimitText');
  const scannerFlashBar = document.getElementById('scannerFlashBar');
  const scannerLogText = document.getElementById('scannerLogText');
  const scrStatusTag = document.getElementById('scrStatusTag');
  const scrBody = document.getElementById('scrBody');
  const alertCountBadge = document.getElementById('alertCountBadge');
  const liveAlertBox = document.getElementById('liveAlertBox');
  const alertTitle = document.getElementById('alertTitle');
  const alertMessage = document.getElementById('alertMessage');

  function recomputeAlerts() {
    activeAlerts = [];
    if (cart.length === 0) return;

    const total = cart.reduce((s, i) => s + i.price, 0);
    const counts = {};
    cart.forEach((item) => {
      counts[item.id] = (counts[item.id] || 0) + 1;
    });
    Object.entries(counts).forEach(([id, qty]) => {
      if (qty > 1) {
        const ref = MART_ITEMS.find((m) => m.id === id);
        if (ref) {
          activeAlerts.push({
            type: 'warn',
            title: '중복 구매 경고',
            msg: `${ref.name} 상품이 ${qty}개 담겼습니다. 필요한 수량인지 확인해 주세요.`
          });
        }
      }
    });

    if (total > budgetLimit) {
      activeAlerts.push({
        type: 'danger',
        title: '목표 예산 초과 경고',
        msg: `목표 예산 ${formatKRW(budgetLimit)}보다 ${formatKRW(total - budgetLimit)} 초과했습니다.`
      });
    } else if (total >= budgetLimit * 0.85) {
      activeAlerts.push({
        type: 'warn',
        title: '예산 85% 도달 안내',
        msg: `남은 예산은 ${formatKRW(budgetLimit - total)}입니다.`
      });
    }
  }

  function renderMartGrid() {
    if (!martGrid) return;
    martGrid.innerHTML = MART_ITEMS.map((item) => `
      <button type="button" class="mart-item-btn" data-add-item="${item.id}">
        <div class="mi-top">
          <span>${item.category}</span>
          ${item.saleLabel ? `<span class="mi-sale">${item.saleLabel}</span>` : ''}
        </div>
        <span class="mi-name">${item.name}</span>
        <span class="mi-price">${formatKRW(item.price)}</span>
      </button>
    `).join('');

    martGrid.querySelectorAll('[data-add-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = MART_ITEMS.find((m) => m.id === btn.dataset.addItem);
        if (found) addItemToCart(found);
      });
    });
  }

  function addItemToCart(item) {
    cart.push({ ...item, uid: uidSeq++ });
    if (scannerFlashBar && scannerLogText) {
      scannerFlashBar.classList.add('flash');
      scannerLogText.textContent = `스캔 완료: ${item.name} (${formatKRW(item.price)})`;
      setTimeout(() => scannerFlashBar.classList.remove('flash'), 700);
    }
    if (bag3D) bag3D.pulseScanner();
    updateSimulator(item.name);
  }

  function renderDisplayScreen(lastName) {
    const total = cart.reduce((s, i) => s + i.price, 0);
    const ratio = budgetLimit > 0 ? Math.min(100, Math.round((total / budgetLimit) * 100)) : 0;
    const isOver = total > budgetLimit;
    const remain = budgetLimit - total;

    if (alertCountBadge) alertCountBadge.textContent = String(activeAlerts.length);
    if (scrStatusTag) {
      scrStatusTag.textContent = isOver ? '예산 초과!' : (activeAlerts.length > 0 ? '알림 확인' : '실시간 스캔');
    }

    const screenPayload = {
      spent: total,
      budget: budgetLimit,
      itemCount: cart.length,
      lastName: lastName || (cart.length ? cart[cart.length - 1].name : ''),
      isOver
    };
    if (display3D) display3D.updateScreen(screenPayload);
    if (bag3D) bag3D.updateAttachedScreen(screenPayload);

    if (!scrBody) return;
    if (activeScreenTab === 'budget') {
      scrBody.innerHTML = `
        <div class="lcd-main-price">${formatKRW(total)}</div>
        <div class="lcd-sub-item">${cart.length > 0 ? `최근 스캔: ${cart[cart.length - 1].name}` : '가방에 상품을 넣어 스캔해 보세요'}</div>
        <div class="lcd-progress">
          <div class="lcd-progress-fill ${isOver ? 'over' : ''}" style="width:${ratio}%"></div>
        </div>
        <div class="lcd-remain ${isOver ? 'over' : ''}">
          <span>${isOver ? '초과 금액' : '남은 예산'}</span>
          <span>${isOver ? '+' + formatKRW(Math.abs(remain)) : formatKRW(remain)}</span>
        </div>
      `;
    } else if (activeScreenTab === 'checklist') {
      const checklistItems = [
        ...MART_ITEMS.filter((i) => i.checklist),
        ...extraChecklistItems.map((name) => ({ id: name, name }))
      ];
      scrBody.innerHTML = `
        <div class="lcd-check-list">
          ${checklistItems.map((item) => {
            const done = cart.some((c) => c.id === item.id || c.name === item.name);
            return `<div class="lcd-check-row ${done ? 'done' : ''}">
              <span>${done ? '☑' : '☐'} ${item.name}</span>
              <span>${done ? '담음' : '미구매'}</span>
            </div>`;
          }).join('')}
        </div>
      `;
    } else {
      scrBody.innerHTML = activeAlerts.length === 0
        ? `<div class="lcd-sub-item">현재 경고 알림이 없습니다. 계획적인 소비 중입니다!</div>`
        : `<div class="lcd-alert-list">
            ${activeAlerts.map((a) => `
              <div class="lcd-alert-card ${a.type === 'danger' ? 'danger' : ''}">
                <strong>${a.title}</strong><br />${a.msg}
              </div>
            `).join('')}
          </div>`;
    }
  }

  function renderReceipt() {
    if (!receiptList) return;
    if (cart.length === 0) {
      receiptList.innerHTML = `<div class="sim-helper" style="padding:20px; text-align:center;">아직 스캔한 상품이 없습니다.</div>`;
    } else {
      receiptList.innerHTML = cart.map((item) => `
        <div class="receipt-row">
          <div class="r-info">
            <strong>${item.name}</strong>
            <span>${item.category}${item.saleLabel ? ' · ' + item.saleLabel : ''}</span>
          </div>
          <div class="r-right">
            <strong>${formatKRW(item.price)}</strong>
            <button type="button" class="r-remove-btn" data-remove-uid="${item.uid}" aria-label="${item.name} 삭제">×</button>
          </div>
        </div>
      `).join('');

      receiptList.querySelectorAll('[data-remove-uid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const uid = Number(btn.dataset.removeUid);
          cart = cart.filter((c) => c.uid !== uid);
          updateSimulator();
        });
      });
    }

    const total = cart.reduce((s, i) => s + i.price, 0);
    const saved = cart.reduce((s, i) => s + Math.max(0, (i.originalPrice || i.price) - i.price), 0);
    if (totalCountText) totalCountText.textContent = `${cart.length}개`;
    if (totalSavedText) totalSavedText.textContent = `-${formatKRW(saved)}`;
    if (totalSpentText) totalSpentText.textContent = formatKRW(total);
  }

  function renderLiveAlertBanner() {
    if (!liveAlertBox || !alertTitle || !alertMessage) return;
    if (activeAlerts.length === 0) {
      liveAlertBox.hidden = true;
      liveAlertBox.style.display = 'none';
      liveAlertBox.classList.remove('danger');
      alertTitle.textContent = '';
      alertMessage.textContent = '';
      return;
    }
    const topAlert = activeAlerts[activeAlerts.length - 1];
    liveAlertBox.hidden = false;
    liveAlertBox.style.display = 'flex';
    liveAlertBox.classList.toggle('danger', topAlert.type === 'danger');
    alertTitle.textContent = topAlert.title;
    alertMessage.textContent = topAlert.msg;
  }

  function updateSimulator(lastName) {
    recomputeAlerts();
    renderDisplayScreen(lastName);
    renderReceipt();
    renderLiveAlertBanner();
    if (typeof activeAppTab !== 'undefined' && (activeAppTab === 'history' || activeAppTab === 'home')) {
      renderPhoneScreen(activeAppTab);
    }
  }

  document.querySelectorAll('.lcd-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lcd-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeScreenTab = btn.dataset.scrtab;
      renderDisplayScreen();
    });
  });

  if (budgetRange && budgetLimitText) {
    budgetRange.addEventListener('input', () => {
      budgetLimit = Number(budgetRange.value);
      budgetLimitText.textContent = formatKRW(budgetLimit);
      updateSimulator();
    });
  }

  const simResetBtn = document.getElementById('simResetBtn');
  if (simResetBtn) {
    simResetBtn.addEventListener('click', () => {
      cart = [];
      extraChecklistItems = [];
      activeAlerts = [];
      if (scannerLogText) scannerLogText.textContent = '장바구니가 초기화되었습니다. 상품을 클릭해 스캔하세요.';
      updateSimulator();
    });
  }

  const dModeBtns = document.querySelectorAll('[data-dmode]');
  const displayLivePanel = document.getElementById('displayLivePanel');
  const display3dPanel = document.getElementById('display3dPanel');

  dModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      dModeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const is3D = btn.dataset.dmode === '3d';
      if (displayLivePanel) displayLivePanel.hidden = is3D;
      if (display3dPanel) display3dPanel.hidden = !is3D;
      if (is3D && display3D) {
        setTimeout(() => display3D.resize(), 20);
      }
    });
  });

  document.querySelectorAll('[data-disp-angle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-disp-angle]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (display3D) display3D.setAngle(btn.dataset.dispAngle);
    });
  });

  // =========================================================
  // 5. KEYRING STUDIO (15 Final Keyrings, Toggle on Re-click, Enlarged 4 Ribbons)
  // =========================================================
  const KEYRING_CATALOG = [
    // Pastel Sky (5)
    { id: 'pastel-01', cat: 'pastel', name: '빈티지 스카이 리본', img: 'assets/img/keyrings/pastel-01.png', widthPct: 17.2, shiftPct: 0.6 },
    { id: 'pastel-02', cat: 'pastel', name: '파스텔 비즈 나비', img: 'assets/img/keyrings/pastel-02.png', widthPct: 14.3, shiftPct: 10.1 },
    { id: 'pastel-03', cat: 'pastel', name: '천사 날개 크리스탈', img: 'assets/img/keyrings/pastel-03.png', widthPct: 17.0, shiftPct: 0.3 },
    { id: 'pastel-04', cat: 'pastel', name: '오로라 레진 나비', img: 'assets/img/keyrings/pastel-04.png', widthPct: 11.2, shiftPct: 0.5 },
    { id: 'pastel-05', cat: 'pastel', name: '흰색 레이스 리본', img: 'assets/img/keyrings/pastel-05.png', widthPct: 19.2, shiftPct: -3.4 },
    // Vivid Color (5)
    { id: 'vivid-01', cat: 'vivid', name: '스트라이프 리본', img: 'assets/img/keyrings/vivid-01.png', widthPct: 18.2, shiftPct: 7.7 },
    { id: 'vivid-02', cat: 'vivid', name: '딥 코발트 마카롱 태슬', img: 'assets/img/keyrings/vivid-02.png', widthPct: 14.2, shiftPct: 16.1 },
    { id: 'vivid-03', cat: 'vivid', name: '빈티지 버건디 리본', img: 'assets/img/keyrings/vivid-03.png', widthPct: 23.2, shiftPct: 0.2 },
    { id: 'vivid-04', cat: 'vivid', name: '앰버 레진 체리 체인', img: 'assets/img/keyrings/vivid-04.png', widthPct: 16.5, shiftPct: 6.7 },
    { id: 'vivid-05', cat: 'vivid', name: '비비드 핑크 쿠션', img: 'assets/img/keyrings/vivid-05.png', widthPct: 14.7, shiftPct: -4.4 },
    // Chic Metal & Leather (5)
    { id: 'chic-01', cat: 'chic', name: '크롬 하트 & 스타', img: 'assets/img/keyrings/chic-01.png', widthPct: 15.6, shiftPct: -0.3 },
    { id: 'chic-02', cat: 'chic', name: '메탈 헤드폰 & LP', img: 'assets/img/keyrings/chic-02.png', widthPct: 18.8, shiftPct: 2.1 },
    { id: 'chic-03', cat: 'chic', name: '실버 리본 & 진주 핀', img: 'assets/img/keyrings/chic-03.png', widthPct: 9.8, shiftPct: -2.9 },
    { id: 'chic-04', cat: 'chic', name: '리퀴드 크롬 스타', img: 'assets/img/keyrings/chic-04.png', widthPct: 16.5, shiftPct: 1.2 },
    { id: 'chic-05', cat: 'chic', name: '필름 카메라 & 레더택', img: 'assets/img/keyrings/chic-05.png', widthPct: 18.4, shiftPct: 11.8 }
  ];

  let activeSlot = 'left';
  let activeKrCat = 'all';
  let mountedKeyrings = {
    left: KEYRING_CATALOG.find((k) => k.id === 'vivid-01'),
    right: KEYRING_CATALOG.find((k) => k.id === 'pastel-05')
  };

  const krSlotLeft = document.getElementById('krSlotLeft');
  const krSlotRight = document.getElementById('krSlotRight');
  const krImgLeft = document.getElementById('krImgLeft');
  const krImgRight = document.getElementById('krImgRight');
  const krLeftName = document.getElementById('krLeftName');
  const krRightName = document.getElementById('krRightName');
  const krLeftChip = document.getElementById('krLeftChip');
  const krRightChip = document.getElementById('krRightChip');
  const krPickGuide = document.getElementById('krPickGuide');
  const keyringGrid = document.getElementById('keyringGrid');

  function setSlot(slot) {
    activeSlot = slot === 'right' ? 'right' : 'left';
    document.querySelectorAll('.slot-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.slot === activeSlot);
    });
    document.querySelectorAll('.oring-hotspot').forEach((h) => {
      h.classList.toggle('active', h.dataset.slotClick === activeSlot);
    });
    if (krLeftChip) krLeftChip.classList.toggle('active', activeSlot === 'left');
    if (krRightChip) krRightChip.classList.toggle('active', activeSlot === 'right');
    if (krPickGuide) {
      const label = activeSlot === 'left' ? '왼쪽 O링' : '오른쪽 O링';
      krPickGuide.innerHTML = `현재 <strong>${label}</strong>을 선택 중입니다. 키링을 누르면 장착되고, 다시 누르면 해제됩니다.`;
    }
    renderKeyringGrid();
  }

  function applySlotMedia(slotEl, imgEl, nameEl, item, centerX) {
    if (!imgEl || !nameEl) return;
    if (item) {
      const wPct = item.widthPct || 15.5;
      if (slotEl) {
        slotEl.style.width = `${wPct}%`;
        slotEl.style.left = `${(centerX - wPct / 2).toFixed(2)}%`;
      }
      imgEl.src = item.img;
      imgEl.alt = item.name;
      imgEl.style.transform = item.shiftPct ? `translateX(${item.shiftPct}%)` : '';
      imgEl.hidden = false;
      imgEl.style.display = 'block';
      nameEl.textContent = item.name;
    } else {
      imgEl.hidden = true;
      imgEl.style.display = 'none';
      imgEl.style.transform = '';
      imgEl.removeAttribute('src');
      nameEl.textContent = '선택 안 됨';
    }
  }

  function syncBagKeyrings() {
    applySlotMedia(krSlotLeft, krImgLeft, krLeftName, mountedKeyrings.left, 30.8);
    applySlotMedia(krSlotRight, krImgRight, krRightName, mountedKeyrings.right, 69.2);
    renderKeyringGrid();
  }

  function renderKeyringGrid() {
    if (!keyringGrid) return;
    const list = activeKrCat === 'all'
      ? KEYRING_CATALOG
      : KEYRING_CATALOG.filter((k) => k.cat === activeKrCat);

    const currentForSlot = mountedKeyrings[activeSlot];
    keyringGrid.innerHTML = list.map((item) => {
      const isSel = currentForSlot && currentForSlot.id === item.id;
      return `
        <button type="button" class="kr-option-card ${isSel ? 'selected' : ''}" data-kr-id="${item.id}" aria-pressed="${isSel}">
          <img src="${item.img}" alt="${item.name}" loading="lazy" />
          <span>${item.name}</span>
        </button>
      `;
    }).join('');

    keyringGrid.querySelectorAll('[data-kr-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = KEYRING_CATALOG.find((k) => k.id === btn.dataset.krId);
        if (chosen) {
          // 1st click attaches; 2nd click on the same keyring removes it
          if (mountedKeyrings[activeSlot] && mountedKeyrings[activeSlot].id === chosen.id) {
            mountedKeyrings[activeSlot] = null;
          } else {
            mountedKeyrings[activeSlot] = chosen;
          }
          syncBagKeyrings();
        }
      });
    });
  }

  document.querySelectorAll('.slot-btn').forEach((btn) => {
    btn.addEventListener('click', () => setSlot(btn.dataset.slot));
  });

  document.querySelectorAll('[data-slot-click]').forEach((el) => {
    el.addEventListener('click', () => setSlot(el.dataset.slotClick));
  });

  document.querySelectorAll('.kr-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.kr-cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeKrCat = btn.dataset.krcat;
      renderKeyringGrid();
    });
  });

  const krClearBtn = document.getElementById('krClearBtn');
  if (krClearBtn) {
    krClearBtn.addEventListener('click', () => {
      mountedKeyrings.left = null;
      mountedKeyrings.right = null;
      syncBagKeyrings();
    });
  }

  // =========================================================
  // 6. SMARTPHONE APP LIVE DEMO (Exact match to fffff.png)
  // =========================================================
  let activeAppTab = 'home';
  let historyFilter = 'all';
  let selectedMart = '이마트';
  const phoneScreenBody = document.getElementById('phoneScreenBody');

  const MART_SALE_SCREEN = {
    '이마트': [
      { id: 'tomato', emoji: '🍅', name: '토마토', oldPrice: 5980, price: 3980 },
      { id: 'milk', emoji: '🥛', name: '우유', oldPrice: 2480, price: 1980 }
    ],
    '홈플러스': [
      { id: 'milk', emoji: '🥛', name: '우유', oldPrice: 2480, price: 1980 },
      { id: 'apple', emoji: '🍎', name: '사과', oldPrice: 5400, price: 3980 }
    ],
    '롯데마트': [
      { id: 'lettuce', emoji: '🥬', name: '양상추', oldPrice: 2990, price: 2480 },
      { id: 'tomato', emoji: '🍅', name: '토마토', oldPrice: 5980, price: 3980 }
    ]
  };

  const FREQUENT_PRODUCTS = [
    { emoji: '🥛', name: '우유', date: '12. 12 (금)' },
    { emoji: '🍌', name: '바나나', date: '12. 14 (일)' },
    { emoji: '🥚', name: '계란', date: '12. 15 (월)' }
  ];

  function renderPhoneScreen(tab) {
    activeAppTab = tab;
    document.querySelectorAll('.app-feat-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.apptab === tab);
    });
    // Bottom 4-tab nav visual highlight only (non-interactive)
    const navMatch = (tab === 'sale') ? 'home' : tab;
    document.querySelectorAll('.pnav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.pnav === navMatch);
    });

    if (!phoneScreenBody) return;
    const baseMonth = 124800;
    const monthBudget = 300000;
    const monthPct = Math.round((baseMonth / monthBudget) * 100);

    if (tab === 'home') {
      phoneScreenBody.innerHTML = `
        <div class="mune-app-top">
          <span class="mune-app-wordmark">MUNE</span>
          <span class="mune-icon-btn">⚙</span>
        </div>

        <div class="mune-card">
          <div class="mune-card-row">
            <span>이번 달 소비 금액</span>
            <span class="mune-budget-chip">예산 300,000 ›</span>
          </div>
          <div class="mune-amount">${formatKRW(baseMonth)}</div>
          <div class="mune-progress-row">
            <div class="mune-bar-track"><div class="mune-bar-fill" style="width:${monthPct}%"></div></div>
            <strong style="font-size:0.75rem; color:#5f6882;">${monthPct}%</strong>
          </div>
        </div>

        <div class="mune-quick-two">
          <button type="button" class="mune-quick-btn" data-jump-app="history">
            <span>🛒 장보기 내역</span><span>›</span>
          </button>
          <button type="button" class="mune-quick-btn" data-jump-app="category">
            <span>📊 카테고리별 분석</span><span>›</span>
          </button>
        </div>

        <div class="mune-card">
          <div class="mune-card-row">
            <strong style="color:#252b3b; font-size:0.82rem;">🏷 오늘의 세일 상품</strong>
            <button type="button" class="mune-icon-btn" style="font-size:0.72rem;" data-jump-app="sale">더보기 ›</button>
          </div>
          <div class="mune-3col-mart">
            <div class="mune-mart-card">
              <span class="mune-mart-pill emart">이마트</span>
              <span class="mune-sale-pill">SALE</span>
              <div class="mune-item-emoji">🍎</div>
              <div style="font-weight:700;">사과</div>
              <div style="color:#e24e68; font-weight:800;">₩ 3,980</div>
            </div>
            <div class="mune-mart-card">
              <span class="mune-mart-pill homeplus">홈플러스</span>
              <span class="mune-sale-pill">SALE</span>
              <div class="mune-item-emoji">🥛</div>
              <div style="font-weight:700;">우유</div>
              <div style="color:#e24e68; font-weight:800;">₩ 1,980</div>
            </div>
            <div class="mune-mart-card">
              <span class="mune-mart-pill lotte">롯데마트</span>
              <span class="mune-sale-pill">SALE</span>
              <div class="mune-item-emoji">🥬</div>
              <div style="font-weight:700;">양상추</div>
              <div style="color:#e24e68; font-weight:800;">₩ 2,480</div>
            </div>
          </div>
        </div>

        <div class="mune-card" style="cursor:pointer;" data-jump-app="recommend">
          <div class="mune-card-row">
            <strong style="color:#252b3b; font-size:0.8rem;">★ 이번 주 추천 제품</strong>
            <span style="font-size:0.68rem; color:#6979e6;">🔔 다음 구매 알림</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-top:8px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-size:1.35rem;">🍌</span>
              <div>
                <strong style="display:block; font-size:0.78rem;">바나나</strong>
                <span style="font-size:0.66rem; color:#6b738c;">약 1주 후 구매를 추천드려요!</span>
              </div>
            </div>
            <span class="mune-budget-chip">12월 15일</span>
          </div>
        </div>
      `;
    } else if (tab === 'history') {
      const items = [
        { emoji: '🥛', name: '우유', price: 2480 },
        { emoji: '🍎', name: '사과', price: 3900 },
        { emoji: '🥬', name: '양상추', price: 2990 }
      ];
      phoneScreenBody.innerHTML = `
        <div class="mune-app-top">
          <button type="button" class="mune-icon-btn" data-jump-app="home">‹</button>
          <span class="mune-app-title">장보기 내역</span>
          <span class="mune-icon-btn">⚙</span>
        </div>

        <div class="mune-filter-row">
          <button type="button" class="mune-pill-tab ${historyFilter === 'all' ? 'active' : ''}" data-hfilter="all">전체</button>
          <button type="button" class="mune-pill-tab ${historyFilter === 'month' ? 'active' : ''}" data-hfilter="month">이번 달</button>
          <button type="button" class="mune-pill-tab ${historyFilter === 'last' ? 'active' : ''}" data-hfilter="last">지난 달</button>
        </div>

        <div class="mune-card-row" style="padding:4px 2px;">
          <strong style="color:#252b3b; font-size:0.8rem;">2025년 12월 5일 (금)</strong>
          <strong style="color:#252b3b; font-size:0.88rem;">₩ 62,350</strong>
        </div>

        ${items.map((it) => `
          <div class="mune-history-item">
            <div class="mune-history-left">
              <span style="font-size:1.55rem;">${it.emoji}</span>
              <div>
                <strong style="display:block; font-size:0.84rem; color:#252b3b;">${it.name}</strong>
                <span style="font-size:0.78rem; color:#5f6882;">${formatKRW(it.price)}</span>
              </div>
            </div>
            <span style="color:#8c94aa; font-weight:700;">›</span>
          </div>
        `).join('')}

        ${cart.length > 0 && historyFilter !== 'last' ? `
          <div class="mune-card-row" style="padding:6px 2px 2px;">
            <strong style="color:#6979e6; font-size:0.78rem;">오늘 실시간 스캔 내역</strong>
            <strong style="color:#6979e6; font-size:0.82rem;">${formatKRW(cart.reduce((s, i) => s + i.price, 0))}</strong>
          </div>
          ${cart.map((c) => `
            <div class="mune-history-item">
              <div class="mune-history-left">
                <span style="font-size:1.1rem;">🛍️</span>
                <div>
                  <strong style="display:block; font-size:0.8rem; color:#252b3b;">${c.name}</strong>
                  <span style="font-size:0.74rem; color:#5f6882;">${formatKRW(c.price)}</span>
                </div>
              </div>
              <span style="color:#8c94aa; font-weight:700;">›</span>
            </div>
          `).join('')}
        ` : ''}
      `;
    } else if (tab === 'category') {
      phoneScreenBody.innerHTML = `
        <div class="mune-app-top">
          <button type="button" class="mune-icon-btn" data-jump-app="home">‹</button>
          <span class="mune-app-title">카테고리별 지출</span>
          <span class="mune-icon-btn">⚙</span>
        </div>

        <div style="text-align:center;">
          <span class="mune-budget-chip" style="padding:5px 14px; font-size:0.76rem;">이번 달 ⌄</span>
        </div>

        <div class="mune-card mune-donut-box">
          <div class="mune-donut-ring">
            <div class="mune-donut-center">
              <span style="font-size:0.6rem; color:#6b738c;">총 지출</span>
              <span>₩ 124,800</span>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:0.72rem; flex:1;">
            <div class="mune-card-row"><span><strong style="color:#f5b041;">●</strong> 식료품</span><strong>₩ 52,300</strong></div>
            <div class="mune-card-row"><span><strong style="color:#6979e6;">●</strong> 음료/간식</span><strong>₩ 28,000</strong></div>
            <div class="mune-card-row"><span><strong style="color:#a79cf0;">●</strong> 생활용품</span><strong>₩ 22,500</strong></div>
            <div class="mune-card-row"><span><strong style="color:#7ec394;">●</strong> 기타</span><strong>₩ 21,000</strong></div>
          </div>
        </div>

        <div class="mune-card">
          <div class="mune-card-row" style="margin-bottom:10px;">
            <strong style="color:#252b3b; font-size:0.82rem;">카테고리별 상세 내역</strong>
            <span style="font-size:0.7rem; color:#8c94aa;">전체보기 ›</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px; font-size:0.76rem;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:66px;">🛒 식료품</span>
              <div class="mune-bar-track"><div class="mune-bar-fill" style="width:42%"></div></div>
              <strong>42%</strong>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:66px;">🥤 음료/간식</span>
              <div class="mune-bar-track"><div class="mune-bar-fill" style="width:22%; background:#c2baf6;"></div></div>
              <strong>22%</strong>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="width:66px;">🏠 생활용품</span>
              <div class="mune-bar-track"><div class="mune-bar-fill" style="width:18%; background:#b2e2c7;"></div></div>
              <strong>18%</strong>
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'sale') {
      const items = MART_SALE_SCREEN[selectedMart] || MART_SALE_SCREEN['이마트'];
      const storeBrand = selectedMart === '이마트' ? 'emart' : (selectedMart === '홈플러스' ? 'Homeplus' : 'Lotte Mart');
      const storeColor = selectedMart === '이마트' ? '#e59b25' : (selectedMart === '홈플러스' ? '#4669d1' : '#e03f58');
      phoneScreenBody.innerHTML = `
        <div class="mune-app-top">
          <button type="button" class="mune-icon-btn" data-jump-app="home">‹</button>
          <span class="mune-app-title">오늘의 세일 상품</span>
          <span class="mune-icon-btn">⚙</span>
        </div>

        <div class="mune-card-row" style="padding:2px 2px;">
          <div style="display:flex; gap:4px;">
            ${Object.keys(MART_SALE_SCREEN).map((m) => `
              <button type="button" class="mune-pill-tab ${selectedMart === m ? 'active' : ''}" style="padding:4px 9px; font-size:0.7rem;" data-mart-select="${m}">${m}</button>
            `).join('')}
          </div>
          <strong style="font-family:'Plus Jakarta Sans', sans-serif; color:${storeColor}; font-size:0.95rem;">${storeBrand}</strong>
        </div>

        <div class="mune-sale-two">
          ${items.map((item) => `
            <div class="mune-sale-card">
              <span class="mune-sale-pill">SALE</span>
              <div style="font-size:2.4rem; margin:12px 0 6px;">${item.emoji}</div>
              <div style="font-weight:800; font-size:0.86rem; color:#252b3b; margin-bottom:2px;">${item.name}</div>
              <div style="font-size:0.72rem; color:#99a3b8; text-decoration:line-through;">${formatKRW(item.oldPrice)}</div>
              <div style="font-weight:800; color:#e54865; font-size:1rem;">${formatKRW(item.price)}</div>
            </div>
          `).join('')}
        </div>

        <div class="mune-card" style="background:#fff6eb; border:1px solid #ffe4bd; display:flex; align-items:center; justify-content:space-between;">
          <div style="font-size:0.76rem; color:#5a4326;">
            📣 지금 <strong>${selectedMart}</strong>에서<br /><strong>최대 50% 할인 중이에요!</strong>
          </div>
          <span style="color:#8c7455; font-weight:700;">›</span>
        </div>
      `;
    } else if (tab === 'recommend') {
      phoneScreenBody.innerHTML = `
        <div class="mune-app-top">
          <button type="button" class="mune-icon-btn" data-jump-app="home">‹</button>
          <span class="mune-app-title">추천 리스트</span>
          <span class="mune-icon-btn">⚙</span>
        </div>

        <div class="mune-rec-banner">
          <div>
            <strong style="display:block; font-size:0.82rem; color:#384274;">🔔 이번 주에도 우유가 필요해요!</strong>
            <span style="font-size:0.68rem; color:#6b738c;">주기마다 살 제품을 알려드려요</span>
          </div>
          <span style="font-size:1.85rem;">🥛</span>
        </div>

        <div class="mune-card-row" style="padding:4px 2px 0;">
          <strong style="color:#252b3b; font-size:0.84rem;">자주 사는 제품</strong>
          <span style="font-size:0.72rem; color:#8c94aa;">전체보기 ›</span>
        </div>

        ${FREQUENT_PRODUCTS.map((f) => {
          const added = extraChecklistItems.includes(f.name);
          return `
            <div class="mune-history-item">
              <div class="mune-history-left">
                <span style="font-size:1.55rem;">${f.emoji}</span>
                <div>
                  <strong style="display:block; font-size:0.84rem; color:#252b3b;">${f.name}</strong>
                  <span style="font-size:0.7rem; color:#6b738c;">다음 구매 추천: ${f.date}</span>
                </div>
              </div>
              <button type="button" class="mune-plus-btn" data-add-check="${f.name}">${added ? '✓' : '+'}</button>
            </div>
          `;
        }).join('')}
      `;
    }

    phoneScreenBody.querySelectorAll('[data-jump-app]').forEach((el) => {
      el.addEventListener('click', () => renderPhoneScreen(el.dataset.jumpApp));
    });
    phoneScreenBody.querySelectorAll('[data-hfilter]').forEach((el) => {
      el.addEventListener('click', () => {
        historyFilter = el.dataset.hfilter;
        renderPhoneScreen('history');
      });
    });
    phoneScreenBody.querySelectorAll('[data-mart-select]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedMart = el.dataset.martSelect;
        renderPhoneScreen('sale');
      });
    });
    phoneScreenBody.querySelectorAll('[data-add-check]').forEach((el) => {
      el.addEventListener('click', () => {
        const name = el.dataset.addCheck;
        if (!extraChecklistItems.includes(name)) extraChecklistItems.push(name);
        renderDisplayScreen();
        renderPhoneScreen('recommend');
      });
    });
  }

  document.querySelectorAll('.app-feat-btn[data-apptab]').forEach((btn) => {
    btn.addEventListener('click', () => renderPhoneScreen(btn.dataset.apptab));
  });

  // =========================================================
  // 7. PRESENTATION (PPT) ORDERED SLIDE DECK VIEWER
  // =========================================================
  const PPT_SLIDES = [
    { num: '01', title: 'MUNE SAVIT-BAG 표지', src: 'assets/img/ppt/1.png' },
    { num: '02', title: '브랜드 슬로건 · Spend Smart, Live Better', src: 'assets/img/ppt/2.png' },
    { num: '03', title: '브랜드 소개 · Brand Introduction', src: 'assets/img/ppt/3.png' },
    { num: '04', title: '기획 배경 · 과소비 문제 인식', src: 'assets/img/ppt/4.png' }
  ];

  let pptIndex = 0;
  let pptViewMode = 'single'; // 'single' | 'list'
  const pptMainImg = document.getElementById('pptMainImg');
  const pptSlideTitle = document.getElementById('pptSlideTitle');
  const pptCounterText = document.getElementById('pptCounterText');
  const pptPrevBtn = document.getElementById('pptPrevBtn');
  const pptNextBtn = document.getElementById('pptNextBtn');
  const pptStagePrevBtn = document.getElementById('pptStagePrevBtn');
  const pptStageNextBtn = document.getElementById('pptStageNextBtn');
  const pptThumbStrip = document.getElementById('pptThumbStrip');
  const pptSingleView = document.getElementById('pptSingleView');
  const pptListView = document.getElementById('pptListView');
  const pptPagerControls = document.getElementById('pptPagerControls');
  const pptModeSingleBtn = document.getElementById('pptModeSingleBtn');
  const pptModeListBtn = document.getElementById('pptModeListBtn');

  function renderPptViewer() {
    const slide = PPT_SLIDES[pptIndex];
    if (!slide) return;
    if (pptMainImg) {
      pptMainImg.src = slide.src;
      pptMainImg.alt = `PPT 슬라이드 ${slide.num} - ${slide.title}`;
    }
    if (pptSlideTitle) pptSlideTitle.textContent = `${slide.num} · ${slide.title}`;
    if (pptCounterText) pptCounterText.textContent = `${pptIndex + 1} / ${PPT_SLIDES.length}`;

    const isFirst = pptIndex === 0;
    const isLast = pptIndex === PPT_SLIDES.length - 1;
    if (pptPrevBtn) pptPrevBtn.disabled = isFirst;
    if (pptStagePrevBtn) pptStagePrevBtn.disabled = isFirst;
    if (pptNextBtn) pptNextBtn.disabled = isLast;
    if (pptStageNextBtn) pptStageNextBtn.disabled = isLast;

    if (pptThumbStrip) {
      pptThumbStrip.innerHTML = PPT_SLIDES.map((s, idx) => `
        <button type="button" class="ppt-thumb-btn ${idx === pptIndex ? 'active' : ''}" data-ppt-idx="${idx}">
          <img src="${s.src}" alt="슬라이드 ${s.num}: ${s.title}" />
          <div class="ppt-thumb-label">
            <span class="ppt-thumb-num">${s.num}</span>
            <span>${s.title}</span>
          </div>
        </button>
      `).join('');

      pptThumbStrip.querySelectorAll('[data-ppt-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          pptIndex = Number(btn.dataset.pptIdx);
          renderPptViewer();
        });
      });
    }
  }

  function renderPptList() {
    if (!pptListView) return;
    pptListView.innerHTML = PPT_SLIDES.map((s, idx) => `
      <article class="ppt-list-card">
        <div class="ppt-list-card-head">
          <strong>${s.num} · ${s.title}</strong>
          <button type="button" class="btn-text-reset" data-open-slide="${idx}">슬라이드 뷰로 보기</button>
        </div>
        <img src="${s.src}" alt="PPT 슬라이드 ${s.num} - ${s.title}" loading="lazy" />
      </article>
    `).join('');

    pptListView.querySelectorAll('[data-open-slide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pptIndex = Number(btn.dataset.openSlide);
        setPptMode('single');
        renderPptViewer();
      });
    });
  }

  function setPptMode(mode) {
    pptViewMode = mode === 'list' ? 'list' : 'single';
    const isSingle = pptViewMode === 'single';
    if (pptSingleView) pptSingleView.hidden = !isSingle;
    if (pptListView) pptListView.hidden = isSingle;
    if (pptPagerControls) pptPagerControls.hidden = !isSingle;
    if (pptModeSingleBtn) pptModeSingleBtn.classList.toggle('active', isSingle);
    if (pptModeListBtn) pptModeListBtn.classList.toggle('active', !isSingle);
  }

  if (pptModeSingleBtn) pptModeSingleBtn.addEventListener('click', () => setPptMode('single'));
  if (pptModeListBtn) pptModeListBtn.addEventListener('click', () => setPptMode('list'));

  function goPptDelta(delta) {
    const next = Math.max(0, Math.min(PPT_SLIDES.length - 1, pptIndex + delta));
    if (next !== pptIndex) {
      pptIndex = next;
      renderPptViewer();
    }
  }

  if (pptPrevBtn) pptPrevBtn.addEventListener('click', () => goPptDelta(-1));
  if (pptStagePrevBtn) pptStagePrevBtn.addEventListener('click', () => goPptDelta(-1));
  if (pptNextBtn) pptNextBtn.addEventListener('click', () => goPptDelta(1));
  if (pptStageNextBtn) pptStageNextBtn.addEventListener('click', () => goPptDelta(1));

  document.addEventListener('keydown', (e) => {
    if (lightboxModal && !lightboxModal.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') openLightbox(lightboxIndex - 1);
      else if (e.key === 'ArrowRight') openLightbox(lightboxIndex + 1);
      return;
    }
    if (panelPresentation && !panelPresentation.hidden && pptViewMode === 'single') {
      if (e.key === 'ArrowLeft') goPptDelta(-1);
      else if (e.key === 'ArrowRight') goPptDelta(1);
    }
  });

  // Initial render
  renderMartGrid();
  updateSimulator();
  setSlot('left');
  syncBagKeyrings();
  renderPhoneScreen('home');
  renderPptViewer();
  renderPptList();
})();
