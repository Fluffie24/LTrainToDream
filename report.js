(function initReportPage() {
  if (typeof CONFIG === 'undefined' || !CONFIG.report) return;
  const rep = CONFIG.report;
  const s = rep.summary;

  const extIcon = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
  const folderIcon = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>';
  const sheetIcon = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>';

  /* ---- 1. KPI Strip ---- */
  const kpiEl = document.getElementById('reportKpis');
  if (kpiEl) {
    const kpis = [
      { label: 'รวมยอดเงิน GE6 ที่นับได้', val: `${fmtBaht(s.totalGe6Baht, true)} บาท`, sub: `โดเนท ${fmtBaht(s.donateBaht, true)} + ทบ ${fmtBaht(s.cashBonusBaht, true)} + พรีบัตร ${fmtBaht(s.handshakePreorderBaht, true)}`, cls: '' },
      { label: 'ยอดเบิกจ่ายตามสเตทเมนต์ GE6', val: `${fmtBaht(rep.reconciliation.statementGe6Outflow, true)} บาท`, sub: 'ไม่รวมยอดโอนผิดงานรับปริญญา 370.00 บาท', cls: '' },
      { label: 'รวม Tokens ทั้งหมด (ยอดจริง)', val: `${fmtBaht(s.totalTokens, true)} Tokens`, sub: `ซื้อ ${fmtBaht(s.tokensPurchased)} + ทบ ${fmtBaht(s.tokensBonus)} + กองทุน ${fmtBaht(s.tokensFund)}`, cls: 'is-gold' },
      { label: 'ยอดคงเหลือสุทธิหลังปิดบัญชี', val: '0.00 บาท', sub: 'โอนคืนปิดบัญชีครบถ้วน ณ 28/11/2569', cls: 'is-ok' }
    ];
    kpiEl.innerHTML = kpis.map(k => `
      <div class="kpi-box ${k.cls}">
        <span>${escapeHTML(k.label)}</span>
        <b>${escapeHTML(k.val)}</b>
        <small>${escapeHTML(k.sub)}</small>
      </div>
    `).join('');
  }

  /* ---- 2. Account Ledger & Reconciliation ---- */
  const ledgerEl = document.getElementById('accountLedgerList');
  if (ledgerEl) {
    ledgerEl.innerHTML = rep.accountLedger.map(row => {
      const cls = row.highlight === 'subtotal' ? 'is-subtotal' : row.highlight === 'zero' ? 'is-zero' : row.highlight === 'strong' ? 'is-strong' : '';
      return `<div class="ledger-row ${cls}">
        <span>${escapeHTML(row.label)}</span>
        <b>${fmtBaht(row.amount, true)} บาท</b>
      </div>`;
    }).join('');
  }

  const reconListEl = document.getElementById('reconciliationList');
  const reconNoteEl = document.getElementById('reconciliationNoteBox');
  if (reconListEl) {
    const r = rep.reconciliation;
    reconListEl.innerHTML = `
      <div class="ledger-row"><span>ยอดเงินฝั่ง GE6 ตามสเตทเมนต์ (ไม่รวม 370 บาท)</span><b>${fmtBaht(r.statementGe6Outflow, true)} บาท</b></div>
      <div class="ledger-row"><span>หัก: รวมยอดเงิน GE6 ทั้งหมดที่นับได้</span><b>${fmtBaht(r.countedGe6Total, true)} บาท</b></div>
      <div class="ledger-row is-subtotal is-strong"><span>ส่วนต่างฝั่ง GE6 ที่เกินจากยอดที่นับได้</span><b>+${fmtBaht(r.excessAmount, true)} บาท</b></div>
    `;
  }
  if (reconNoteEl) {
    const r = rep.reconciliation;
    reconNoteEl.textContent = `ประกอบด้วยยอดยกมาตั้งต้น ${fmtBaht(r.openingBalancePart, true)} บาท และยอดฝากที่เกินจากยอดที่นับได้ ${fmtBaht(r.unloggedDepositPart, true)} บาท (กรณีโอนแล้วไม่ได้แปะสลิปหรือยอดหน้างาน) โดยเงินทั้งหมดถูกนำไปซื้อโทเค่นโหวตครบแล้ว`;
  }

  const tokenListEl = document.getElementById('tokenSummaryList');
  if (tokenListEl) {
    tokenListEl.innerHTML = `
      <div class="ledger-row"><span>Token ที่ซื้อ (Redeem ${fmt(s.tokensRedeemed)} + Receive ${fmt(s.tokensReceived)})</span><b>${fmtBaht(s.tokensPurchased, true)} Tokens</b></div>
      <div class="ledger-row"><span>Token ทบ (เฉพาะรายการทบเป็น Token)</span><b>${fmtBaht(s.tokensBonus, true)} Tokens</b></div>
      <div class="ledger-row"><span>กองทุน Just Fund For L</span><b>${fmtBaht(s.tokensFund, true)} Tokens</b></div>
      <div class="ledger-row is-subtotal is-strong"><span>รวม Tokens ทั้งหมด</span><b>${fmtBaht(s.totalTokens, true)} Tokens</b></div>
    `;
  }

  const notesEl = document.getElementById('officialNotesList');
  if (notesEl) {
    const chev = '<svg class="note-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
    notesEl.innerHTML = rep.notes.map(n => `
      <details class="note-item" open>
        <summary>${chev}<span>${escapeHTML(n.title)}</span></summary>
        <div class="note-body">${escapeHTML(n.body)}</div>
      </details>
    `).join('');
  }

  /* ---- 3. Monthly Statements & Post-Closing ---- */
  const mBody = document.getElementById('monthlyTableBody');
  const mFoot = document.getElementById('monthlyTableFoot');
  if (mBody && mFoot) {
    let totTx = 0, totW = 0, totD = 0;
    mBody.innerHTML = rep.monthlyStatements.map(m => {
      totTx += m.txCount;
      totW += m.withdrawals;
      totD += m.deposits;
      return `<tr>
        <th scope="row">${escapeHTML(m.month)}</th>
        <td class="num-col" data-label="จำนวนรายการ">${fmt(m.txCount)}</td>
        <td class="num-col" data-label="รายการถอน (บาท)">${fmtBaht(m.withdrawals, true)}</td>
        <td class="num-col" data-label="รายการฝาก (บาท)">${fmtBaht(m.deposits, true)}</td>
        <td class="num-col" data-label="คงเหลือสิ้นงวด (บาท)">${fmtBaht(m.endingBalance, true)}</td>
        <td data-label="ไฟล์ Statement"><a href="${escapeHTML(m.pdfUrl)}" target="_blank" rel="noopener noreferrer" class="pdf-btn">${escapeHTML(m.pdfLabel)} ${extIcon}</a></td>
      </tr>`;
    }).join('');
    const lastEndingBalance = rep.monthlyStatements.length
      ? rep.monthlyStatements[rep.monthlyStatements.length - 1].endingBalance
      : 0;
    mFoot.innerHTML = `<tr>
      <th scope="row">รวมทั้งหมด (ถึง 12 พ.ย.)</th>
      <td class="num-col" data-label="จำนวนรายการ">${fmt(totTx)}</td>
      <td class="num-col" data-label="รายการถอน (บาท)">${fmtBaht(totW, true)}</td>
      <td class="num-col" data-label="รายการฝาก (บาท)">${fmtBaht(totD, true)}</td>
      <td class="num-col" data-label="คงเหลือสิ้นงวด (บาท)">${fmtBaht(lastEndingBalance, true)}</td>
      <td data-label="ไฟล์ทั้งหมด"><a href="${escapeHTML(rep.driveFolders[1].url)}" target="_blank" rel="noopener noreferrer" class="pdf-btn">โฟลเดอร์ Statement ${extIcon}</a></td>
    </tr>`;
  }

  const pBody = document.getElementById('postTableBody');
  const pFoot = document.getElementById('postTableFoot');
  if (pBody && pFoot) {
    const postW = rep.postClosingTransactions.reduce((sum, tx) => sum + (tx.withdrawal || 0), 0);
    const postD = rep.postClosingTransactions.reduce((sum, tx) => sum + (tx.deposit || 0), 0);
    const postFinalBalance = rep.postClosingTransactions.length
      ? rep.postClosingTransactions[rep.postClosingTransactions.length - 1].balance
      : 0;
    pBody.innerHTML = rep.postClosingTransactions.map(tx => {
      const pillCls = tx.kind === 'wrong-transfer' ? 'warn' : 'ok';
      return `<tr>
        <th scope="row">${escapeHTML(tx.date)}</th>
        <td class="num-col" data-label="รายการถอน (บาท)">${tx.withdrawal !== null ? fmtBaht(tx.withdrawal, true) : '—'}</td>
        <td class="num-col" data-label="รายการฝาก (บาท)">${tx.deposit !== null ? fmtBaht(tx.deposit, true) : '—'}</td>
        <td class="num-col" data-label="ยอดคงเหลือ (บาท)">${fmtBaht(tx.balance, true)}</td>
        <td data-label="หมายเหตุ"><span class="tag-pill ${pillCls}">${escapeHTML(tx.note)}</span></td>
      </tr>`;
    }).join('');
    pFoot.innerHTML = `<tr>
      <th scope="row">รวมหลัง 12/11/2569</th>
      <td class="num-col" data-label="รายการถอน (บาท)">${fmtBaht(postW, true)}</td>
      <td class="num-col" data-label="รายการฝาก (บาท)">${fmtBaht(postD, true)}</td>
      <td class="num-col" data-label="ยอดคงเหลือ (บาท)">${fmtBaht(postFinalBalance, true)}</td>
      <td data-label="สถานะ"><span class="tag-pill ok">ปิดบัญชีสุทธิ ${fmtBaht(postFinalBalance, true)} บาท</span></td>
    </tr>`;
  }

  /* ---- 4. Voting Rounds ---- */
  const vBody = document.getElementById('votingTableBody');
  const vFoot = document.getElementById('votingTableFoot');
  if (vBody && vFoot) {
    const sumV = rep.votingRounds.reduce((a, b) => a + b.tokens, 0);
    vBody.innerHTML = rep.votingRounds.map(v => `<tr>
      <th scope="row">รอบที่ ${v.round}</th>
      <td data-label="วันที่และเวลา">${escapeHTML(v.datetime)}</td>
      <td class="num-col" data-label="จำนวน Tokens">${fmtBaht(v.tokens, true)} Tokens</td>
    </tr>`).join('');
    vFoot.innerHTML = `<tr>
      <th scope="row">รวมทั้งหมด</th>
      <td data-label="ช่วงเวลา">${rep.votingRounds.length} ครั้ง (11–12 พ.ย. 2569)</td>
      <td class="num-col" data-label="จำนวน Tokens">${fmtBaht(sumV, true)} Tokens</td>
    </tr>`;
  }

  /* ---- 5. Financial & Token Evidence Tables + Accessible Tabs ---- */
  const selBody = document.getElementById('sellerTableBody');
  const selFoot = document.getElementById('sellerTableFoot');
  if (selBody && selFoot) {
    const sumSel = rep.tokenReceipts.reduce((a, b) => a + b.tokens, 0);
    selBody.innerHTML = rep.tokenReceipts.map(r => `<tr>
      <th scope="row">${r.no}</th>
      <td data-label="วันที่และเวลา">${escapeHTML(r.datetime)}</td>
      <td class="num-col" data-label="จำนวน Tokens">${fmtBaht(r.tokens, true)} Tokens</td>
    </tr>`).join('');
    selFoot.innerHTML = `<tr>
      <th scope="row">รวม</th>
      <td data-label="รายการ">${rep.tokenReceipts.length} รายการ</td>
      <td class="num-col" data-label="จำนวน Tokens">${fmtBaht(sumSel, true)} Tokens</td>
    </tr>`;
  }

  const rmbBody = document.getElementById('reimburseTableBody');
  const rmbFoot = document.getElementById('reimburseTableFoot');
  if (rmbBody && rmbFoot) {
    const sumRmb = rep.reimbursements.reduce((a, b) => a + b.amount, 0);
    rmbBody.innerHTML = rep.reimbursements.map(r => `<tr>
      <th scope="row">${r.no}</th>
      <td data-label="วันที่และเวลา">${escapeHTML(r.datetime)}</td>
      <td data-label="บัญชีปลายทาง">${escapeHTML(r.bank)}</td>
      <td class="num-col" data-label="จำนวนเงิน">${fmtBaht(r.amount, true)} บาท</td>
      <td data-label="หมายเหตุ">${escapeHTML(r.note)}</td>
    </tr>`).join('');
    rmbFoot.innerHTML = `<tr>
      <th scope="row">รวม</th>
      <td data-label="รายการ">${rep.reimbursements.length} รายการ</td>
      <td data-label="บัญชี">—</td>
      <td class="num-col" data-label="จำนวนเงิน">${fmtBaht(sumRmb, true)} บาท</td>
      <td data-label="สถานะ">ยอดคงเหลือบัญชีเป็น 0.00 บาท</td>
    </tr>`;
  }

  const preBody = document.getElementById('preorderTableBody');
  const preFoot = document.getElementById('preorderTableFoot');
  if (preBody && preFoot) {
    const sumQty = rep.preorderOrders.reduce((a, b) => a + b.qty, 0);
    const sumAmt = rep.preorderOrders.reduce((a, b) => a + b.totalBaht, 0);
    preBody.innerHTML = rep.preorderOrders.map(p => `<tr>
      <th scope="row">${p.no}</th>
      <td data-label="รายการออเดอร์">${escapeHTML(p.label)}</td>
      <td class="num-col" data-label="จำนวนชิ้น">${fmt(p.qty)} ชิ้น</td>
      <td class="num-col" data-label="ยอดรวมออเดอร์">${fmtBaht(p.totalBaht, true)} บาท</td>
      <td data-label="หมายเหตุ">${escapeHTML(p.note)}</td>
    </tr>`).join('');
    preFoot.innerHTML = `<tr>
      <th scope="row">รวม</th>
      <td data-label="รายการ">6 ออเดอร์ (2 รูป)</td>
      <td class="num-col" data-label="จำนวนชิ้น">${fmt(sumQty)} ชิ้น</td>
      <td class="num-col" data-label="ยอดรวมออเดอร์">${fmtBaht(sumAmt, true)} บาท</td>
      <td data-label="สถานะ">Redeemed ครบทั้งหมด</td>
    </tr>`;
  }

  const txBody = document.getElementById('txTableBody');
  if (txBody) {
    txBody.innerHTML = rep.tokenTransactions.map(t => `<tr>
      <th scope="row">${t.no}</th>
      <td data-label="ช่วงเวลา">${escapeHTML(t.period)}</td>
      <td data-label="ประเภทรายการ">${escapeHTML(t.type)}</td>
      <td data-label="สรุปรายการ">${escapeHTML(t.detail)}</td>
    </tr>`).join('');
  }

  /* Accessible Evidence Tablist + hidden="until-found" sync */
  const tabPairs = [
    ['evTabSeller', 'evPanelSeller'],
    ['evTabReimburse', 'evPanelReimburse'],
    ['evTabPreorder', 'evPanelPreorder'],
    ['evTabTx', 'evPanelTx']
  ].map(([tId, pId]) => ({ tab: document.getElementById(tId), panel: document.getElementById(pId) }))
    .filter(x => x.tab && x.panel);

  function activateEvidenceTab(targetTab, moveFocus = false) {
    tabPairs.forEach(({ tab, panel }) => {
      const active = tab === targetTab;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) {
        panel.removeAttribute('hidden');
        panel.tabIndex = 0;
      } else {
        panel.setAttribute('hidden', 'until-found');
        panel.removeAttribute('tabindex');
      }
    });
    targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (moveFocus) targetTab.focus();
  }

  tabPairs.forEach(({ tab, panel }, idx) => {
    tab.addEventListener('click', () => activateEvidenceTab(tab, false));
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateEvidenceTab(tabPairs[(idx + 1) % tabPairs.length].tab, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateEvidenceTab(tabPairs[(idx - 1 + tabPairs.length) % tabPairs.length].tab, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateEvidenceTab(tabPairs[0].tab, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateEvidenceTab(tabPairs[tabPairs.length - 1].tab, true);
      }
    });
    panel.addEventListener('beforematch', () => activateEvidenceTab(tab, false));
  });

  /* ---- 6. Inline Boards, Bonus & Fund Explorer ---- */
  let repMode = 'boards';
  let repBonusFilter = 'all';
  const repTabs = [
    ['repTabBoards', 'boards'],
    ['repTabBonus', 'bonus'],
    ['repTabFund', 'fund']
  ].map(([id, key]) => ({ el: document.getElementById(id), key })).filter(x => x.el);
  const repSearchWrap = document.getElementById('repSearchWrap');
  const repBonusWrap = document.getElementById('repBonusFilterWrap');
  const repSearchInput = document.getElementById('repBoardSearch');
  const repContainer = document.getElementById('repBoardsContainer');

  function activateRepTab(key, moveFocus = false) {
    repMode = key;
    repTabs.forEach(({ el, key: tkey }) => {
      const active = tkey === key;
      el.classList.toggle('active', active);
      el.setAttribute('aria-selected', String(active));
      el.tabIndex = active ? 0 : -1;
      if (active && moveFocus) el.focus();
    });
    if (repSearchWrap) repSearchWrap.style.display = key === 'boards' ? 'flex' : 'none';
    if (repBonusWrap) repBonusWrap.style.display = key === 'bonus' ? 'block' : 'none';
    renderReportBoards();
  }

  function renderReportBoards() {
    if (!repContainer) return;
    if (repMode === 'boards') {
      const q = (repSearchInput?.value || '').trim().toLowerCase();
      const filtered = CONFIG.boardsList.filter(([, name]) => !q || name.toLowerCase().includes(q));
      const head = `<div class="board-row head"><span>#</span><span>ชื่อกระดาน</span><span style="text-align:right">ยอดโดเนท</span></div>`;
      if (!filtered.length) {
        repContainer.innerHTML = head + `<div style="padding:28px 16px;text-align:center;color:var(--muted);font-size:13.5px;">ไม่พบกระดานที่ค้นหา</div>`;
        return;
      }
      repContainer.innerHTML = head + filtered.map(([no, name, donate]) => `
        <div class="board-row">
          <span><span class="board-no">${no}</span></span>
          <span class="board-name">${escapeHTML(name)}</span>
          <span class="board-don">${fmtBaht(donate)} บาท</span>
        </div>
      `).join('');
    } else if (repMode === 'bonus') {
      const filtered = CONFIG.bonusList
        .map((item, idx) => ({ idx: idx + 1, type: item[0], amount: item[1] }))
        .filter(item => repBonusFilter === 'all' || item.type === repBonusFilter);
      const head = `<div class="board-row head"><span>#</span><span>ประเภทการทบ</span><span style="text-align:right">จำนวนยอดทบ</span></div>`;
      repContainer.innerHTML = head + filtered.map(item => {
        const isBaht = item.type === 'baht';
        const label = isBaht ? 'ทบเงินสด' : 'ทบ Tokens';
        const badge = isBaht
          ? `<span class="bon-badge baht">+${fmtBaht(item.amount)} บาท</span>`
          : `<span class="bon-badge token">+${fmtBaht(item.amount)} Tokens</span>`;
        return `<div class="board-row">
          <span><span class="board-no">${item.idx}</span></span>
          <span class="board-name">${label}</span>
          <span class="board-don">${badge}</span>
        </div>`;
      }).join('');
    } else {
      const funds = Array.isArray(CONFIG.specialFundsList) ? CONFIG.specialFundsList : [];
      const head = `<div class="board-row head"><span>#</span><span>รายการกองทุน</span><span style="text-align:right">จำนวน Tokens</span></div>`;
      repContainer.innerHTML = head + funds.map(([name, tokens], idx) => `
        <div class="board-row">
          <span><span class="board-no">${idx + 1}</span></span>
          <span class="board-name">${escapeHTML(name)}</span>
          <span class="board-don"><span class="bon-badge token">+${fmtBaht(tokens)} Tokens</span></span>
        </div>
      `).join('');
    }
  }

  repTabs.forEach(({ el, key }, idx) => {
    el.addEventListener('click', () => activateRepTab(key, false));
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activateRepTab(repTabs[(idx + 1) % repTabs.length].key, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activateRepTab(repTabs[(idx - 1 + repTabs.length) % repTabs.length].key, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateRepTab(repTabs[0].key, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateRepTab(repTabs[repTabs.length - 1].key, true);
      }
    });
  });

  if (repSearchInput) repSearchInput.addEventListener('input', renderReportBoards);
  document.querySelectorAll('#repBonusTabs .b-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      repBonusFilter = btn.dataset.filter || 'all';
      document.querySelectorAll('#repBonusTabs .b-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderReportBoards();
    });
  });
  renderReportBoards();

  /* ---- 7. Google Drive Folders + Sheet Grid ---- */
  const driveGrid = document.getElementById('driveGrid');
  if (driveGrid) {
    const cards = [
      ...rep.driveFolders.map(f => ({
        title: f.title,
        subtitle: f.subtitle,
        url: f.url,
        isSheet: false
      })),
      {
        title: 'Google Sheet ต้นฉบับ (ครบทุกแท็บ)',
        subtitle: 'ตารางสรุปยอดบัญชี สเตทเมนต์ รายชื่อผู้โดเนท และหลักฐานทั้งหมด',
        url: rep.sheetUrl,
        isSheet: true
      }
    ];
    driveGrid.innerHTML = cards.map(c => `
      <a href="${escapeHTML(c.url)}" target="_blank" rel="noopener noreferrer" class="drive-card ${c.isSheet ? 'is-sheet' : ''}">
        <div class="drive-card-top">
          <span class="drive-ic" aria-hidden="true">${c.isSheet ? sheetIcon : folderIcon}</span>
          <span style="color:var(--rose); font-size:14px;">${extIcon}</span>
        </div>
        <h3>${escapeHTML(c.title)}</h3>
        <p>${escapeHTML(c.subtitle)}</p>
      </a>
    `).join('');
  }

  /* ---- 8. Jump Bar Active State ---- */
  const jumpLinks = Array.from(document.querySelectorAll('.jump-bar a[href^="#"]'));
  const jumpSections = jumpLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (jumpLinks.length && jumpSections.length) {
    const updateJump = () => {
      const y = window.scrollY + 170;
      let activeId = jumpSections[0].id;
      jumpSections.forEach(sec => {
        if (y >= sec.offsetTop) activeId = sec.id;
      });
      jumpLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`));
    };
    window.addEventListener('scroll', updateJump, { passive: true });
    updateJump();
  }

  /* ---- 9. Horizontal Scroll Visual Affordance ---- */
  const chevLeft = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';
  const chevRight = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

  function attachScrollHints(el, variantClass) {
    if (!el || !el.parentNode) return;
    const shell = document.createElement('div');
    shell.className = `scroll-hint-shell ${variantClass}`;
    el.parentNode.insertBefore(shell, el);
    shell.appendChild(el);

    const leftEdge = document.createElement('span');
    leftEdge.className = 'scroll-hint-edge is-left';
    leftEdge.setAttribute('aria-hidden', 'true');
    leftEdge.innerHTML = `<span class="scroll-hint-ic">${chevLeft}</span>`;

    const rightEdge = document.createElement('span');
    rightEdge.className = 'scroll-hint-edge is-right';
    rightEdge.setAttribute('aria-hidden', 'true');
    rightEdge.innerHTML = `<span class="scroll-hint-ic">${chevRight}</span>`;

    shell.appendChild(leftEdge);
    shell.appendChild(rightEdge);

    const update = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      const canScroll = maxScroll > 4;
      shell.classList.toggle('can-left', canScroll && el.scrollLeft > 4);
      shell.classList.toggle('can-right', canScroll && el.scrollLeft < maxScroll - 4);
    };

    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(update).observe(el);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(update);
    }
    update();
  }

  attachScrollHints(document.querySelector('.jump-bar'), 'is-jump');
  attachScrollHints(document.querySelector('.ev-tablist'), 'is-tabs');
})();
