(function () {
  "use strict";

  const DATA = window.VG_DASHBOARD_DATA;
  if (!DATA) {
    document.body.innerHTML = "<p style='padding:24px;font-family:sans-serif'>Dataset failed to load. Ensure data/dashboard-data.js exists.</p>";
    return;
  }

  // Column index mapping from dashboard-data.js
  const COL = {
    RANK: 0,
    NAME: 1,
    PLATFORM: 2,
    YEAR: 3,
    GENRE: 4,
    PUBLISHER: 5,
    NA: 6,
    EU: 7,
    JP: 8,
    OTHER: 9,
    GLOBAL: 10,
    REGIONAL: 11,
    CATEGORY: 12,
    AGE: 13,
    DECADE: 14,
  };

  const state = {
    tab: "overview",
    search: "",
    decade: "ALL",
    genre: "ALL",
    platform: "ALL",
    category: "ALL",
    sortCol: COL.GLOBAL,
    sortAsc: false,
    page: 1,
    pageSize: 25,
    filtered: DATA.records,
  };

  const el = {
    searchInput: document.getElementById("searchInput"),
    decadeSelect: document.getElementById("decadeSelect"),
    genreSelect: document.getElementById("genreSelect"),
    platformSelect: document.getElementById("platformSelect"),
    categorySelect: document.getElementById("categorySelect"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    activeScopeBadge: document.getElementById("activeScopeBadge"),
    activeFilterChips: document.getElementById("activeFilterChips"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    themeToggle: document.getElementById("themeToggle"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    mobileFilterToggle: document.getElementById("mobileFilterToggle"),
    filterBar: document.getElementById("filterBar"),
    chartTooltip: document.getElementById("chartTooltip"),
    // KPIs
    kpiTitles: document.getElementById("kpiTitles"),
    kpiTitlesSub: document.getElementById("kpiTitlesSub"),
    kpiGlobalSales: document.getElementById("kpiGlobalSales"),
    kpiRegionalCheck: document.getElementById("kpiRegionalCheck"),
    kpiAvgSales: document.getElementById("kpiAvgSales"),
    kpiMedianSales: document.getElementById("kpiMedianSales"),
    kpiTopRegion: document.getElementById("kpiTopRegion"),
    kpiTopRegionSub: document.getElementById("kpiTopRegionSub"),
    kpiHighTier: document.getElementById("kpiHighTier"),
    kpiHighTierSub: document.getElementById("kpiHighTierSub"),
    kpiTopGame: document.getElementById("kpiTopGame"),
    kpiTopGameSub: document.getElementById("kpiTopGameSub"),
    insightText: document.getElementById("insightText"),
    yearRangeLabel: document.getElementById("yearRangeLabel"),
    yearTrendChart: document.getElementById("yearTrendChart"),
    regionDonutChart: document.getElementById("regionDonutChart"),
    regionBreakdown: document.getElementById("regionBreakdown"),
    genreChart: document.getElementById("genreChart"),
    platformChart: document.getElementById("platformChart"),
    publisherChart: document.getElementById("publisherChart"),
    salesTierBreakdown: document.getElementById("salesTierBreakdown"),
    decadeBreakdown: document.getElementById("decadeBreakdown"),
    gamesTableBody: document.getElementById("gamesTableBody"),
    pageInfo: document.getElementById("pageInfo"),
    prevPageBtn: document.getElementById("prevPageBtn"),
    nextPageBtn: document.getElementById("nextPageBtn"),
    auditTableBody: document.getElementById("auditTableBody"),
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtNum(n) {
    return Number(n).toLocaleString("en-US");
  }

  function fmtSales(n) {
    return Number(n).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + "M";
  }

  function initSelectOptions() {
    DATA.meta.decades.forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d;
      opt.textContent = d;
      el.decadeSelect.appendChild(opt);
    });
    DATA.meta.genres.forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g;
      opt.textContent = g;
      el.genreSelect.appendChild(opt);
    });
    DATA.meta.platforms.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      el.platformSelect.appendChild(opt);
    });
  }

  function applyFilters() {
    const q = state.search.trim().toLowerCase();
    state.filtered = DATA.records.filter((r) => {
      if (state.decade !== "ALL" && r[COL.DECADE] !== state.decade) return false;
      if (state.genre !== "ALL" && r[COL.GENRE] !== state.genre) return false;
      if (state.platform !== "ALL" && r[COL.PLATFORM] !== state.platform) return false;
      if (state.category !== "ALL" && r[COL.CATEGORY] !== state.category) return false;
      if (q) {
        const nameMatch = r[COL.NAME].toLowerCase().includes(q);
        const pubMatch = r[COL.PUBLISHER].toLowerCase().includes(q);
        if (!nameMatch && !pubMatch) return false;
      }
      return true;
    });
    state.page = 1;
    renderAll();
  }

  function renderFilterMeta() {
    const count = state.filtered.length;
    el.activeScopeBadge.innerHTML = `Showing <strong>${fmtNum(count)}</strong> of ${fmtNum(DATA.meta.totalRows)} titles`;

    const chips = [];
    if (state.search.trim()) chips.push({ key: "search", label: `Search: "${state.search.trim()}"` });
    if (state.decade !== "ALL") chips.push({ key: "decade", label: `Decade: ${state.decade}` });
    if (state.genre !== "ALL") chips.push({ key: "genre", label: `Genre: ${state.genre}` });
    if (state.platform !== "ALL") chips.push({ key: "platform", label: `Platform: ${state.platform}` });
    if (state.category !== "ALL") chips.push({ key: "category", label: `Tier: ${state.category}` });

    el.activeFilterChips.innerHTML = chips
      .map((c) => `<span class="filter-chip" data-clear="${c.key}">${esc(c.label)} ×</span>`)
      .join("");

    el.activeFilterChips.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.getAttribute("data-clear");
        if (key === "search") {
          state.search = "";
          el.searchInput.value = "";
        } else {
          state[key] = "ALL";
          if (key === "decade") el.decadeSelect.value = "ALL";
          if (key === "genre") el.genreSelect.value = "ALL";
          if (key === "platform") el.platformSelect.value = "ALL";
          if (key === "category") el.categorySelect.value = "ALL";
        }
        applyFilters();
      });
    });
  }

  function computeMetrics(rows) {
    const n = rows.length;
    if (n === 0) {
      return {
        n: 0,
        globalSum: 0,
        regionalSum: 0,
        avgSales: 0,
        medianSales: 0,
        regions: { NA: 0, EU: 0, JP: 0, Other: 0 },
        highCount: 0,
        medCount: 0,
        lowCount: 0,
        topGame: null,
        platformsCount: 0,
        genresCount: 0,
        byYear: new Map(),
        byGenre: new Map(),
        byPlatform: new Map(),
        byPublisher: new Map(),
        byDecade: new Map(),
      };
    }

    let globalSum = 0;
    let regionalSum = 0;
    let na = 0, eu = 0, jp = 0, other = 0;
    let highCount = 0, medCount = 0, lowCount = 0;
    let topGame = rows[0];
    const salesArr = new Array(n);
    const platformsSet = new Set();
    const genresSet = new Set();
    const byYear = new Map();
    const byGenre = new Map();
    const byPlatform = new Map();
    const byPublisher = new Map();
    const byDecade = new Map();

    for (let i = 0; i < n; i++) {
      const r = rows[i];
      const gs = r[COL.GLOBAL];
      salesArr[i] = gs;
      globalSum += gs;
      regionalSum += r[COL.REGIONAL];
      na += r[COL.NA];
      eu += r[COL.EU];
      jp += r[COL.JP];
      other += r[COL.OTHER];

      if (r[COL.CATEGORY] === "High") highCount++;
      else if (r[COL.CATEGORY] === "Medium") medCount++;
      else lowCount++;

      if (gs > topGame[COL.GLOBAL]) topGame = r;

      const plat = r[COL.PLATFORM];
      const gen = r[COL.GENRE];
      const pub = r[COL.PUBLISHER];
      const yr = r[COL.YEAR];
      const dec = r[COL.DECADE];

      platformsSet.add(plat);
      genresSet.add(gen);

      if (!byYear.has(yr)) byYear.set(yr, { year: yr, sales: 0, count: 0, topName: r[COL.NAME], topSales: gs });
      const yObj = byYear.get(yr);
      yObj.sales += gs;
      yObj.count += 1;
      if (gs > yObj.topSales) {
        yObj.topSales = gs;
        yObj.topName = r[COL.NAME];
      }

      if (!byGenre.has(gen)) byGenre.set(gen, { label: gen, sales: 0, count: 0 });
      const gObj = byGenre.get(gen);
      gObj.sales += gs;
      gObj.count += 1;

      if (!byPlatform.has(plat)) byPlatform.set(plat, { label: plat, sales: 0, count: 0 });
      const pObj = byPlatform.get(plat);
      pObj.sales += gs;
      pObj.count += 1;

      if (!byPublisher.has(pub)) byPublisher.set(pub, { label: pub, sales: 0, count: 0 });
      const pubObj = byPublisher.get(pub);
      pubObj.sales += gs;
      pubObj.count += 1;

      if (!byDecade.has(dec)) byDecade.set(dec, { label: dec, sales: 0, count: 0 });
      const dObj = byDecade.get(dec);
      dObj.sales += gs;
      dObj.count += 1;
    }

    salesArr.sort((a, b) => a - b);
    const mid = Math.floor(n / 2);
    const medianSales = n % 2 !== 0 ? salesArr[mid] : (salesArr[mid - 1] + salesArr[mid]) / 2;

    return {
      n,
      globalSum,
      regionalSum,
      avgSales: globalSum / n,
      medianSales,
      regions: { NA: na, EU: eu, JP: jp, Other: other },
      highCount,
      medCount,
      lowCount,
      topGame,
      platformsCount: platformsSet.size,
      genresCount: genresSet.size,
      byYear,
      byGenre,
      byPlatform,
      byPublisher,
      byDecade,
    };
  }

  function renderKPIs(m) {
    if (m.n === 0) {
      el.kpiTitles.textContent = "0";
      el.kpiTitlesSub.textContent = "No matching records";
      el.kpiGlobalSales.textContent = "0.00M";
      el.kpiRegionalCheck.textContent = "Regional sum: 0.00M";
      el.kpiAvgSales.textContent = "0.00M";
      el.kpiMedianSales.textContent = "Median: 0.00M";
      el.kpiTopRegion.textContent = "—";
      el.kpiTopRegionSub.textContent = "0% of global sales";
      el.kpiHighTier.textContent = "0";
      el.kpiHighTierSub.textContent = "0% of filtered catalog";
      el.kpiTopGame.textContent = "—";
      el.kpiTopGameSub.textContent = "Adjust filters to view titles";
      el.insightText.textContent = "No games match your active filter combination. Click Reset to restore all 9,999 records.";
      return;
    }

    el.kpiTitles.textContent = fmtNum(m.n);
    el.kpiTitlesSub.textContent = `Across ${m.platformsCount} platform${m.platformsCount === 1 ? "" : "s"} & ${m.genresCount} genre${m.genresCount === 1 ? "" : "s"}`;
    el.kpiGlobalSales.textContent = fmtSales(m.globalSum);
    el.kpiRegionalCheck.textContent = `Regional sum: ${fmtSales(m.regionalSum)}`;
    el.kpiAvgSales.textContent = fmtSales(m.avgSales);
    el.kpiMedianSales.textContent = `Median: ${fmtSales(m.medianSales)} units`;

    const regEntries = [
      ["North America", m.regions.NA],
      ["Europe", m.regions.EU],
      ["Japan", m.regions.JP],
      ["Other Markets", m.regions.Other],
    ].sort((a, b) => b[1] - a[1]);

    const topReg = regEntries[0];
    const regPct = m.regionalSum > 0 ? ((topReg[1] / m.regionalSum) * 100).toFixed(1) : "0.0";
    el.kpiTopRegion.textContent = topReg[0];
    el.kpiTopRegionSub.textContent = `${regPct}% of regional sales (${fmtSales(topReg[1])})`;

    const highPct = ((m.highCount / m.n) * 100).toFixed(1);
    el.kpiHighTier.textContent = fmtNum(m.highCount);
    el.kpiHighTierSub.textContent = `${highPct}% of filtered catalog`;

    el.kpiTopGame.textContent = m.topGame[COL.NAME];
    el.kpiTopGame.title = m.topGame[COL.NAME];
    el.kpiTopGameSub.textContent = `${fmtSales(m.topGame[COL.GLOBAL])} • ${m.topGame[COL.PLATFORM]} (${m.topGame[COL.YEAR]})`;

    const topGenre = Array.from(m.byGenre.values()).sort((a, b) => b.sales - a.sales)[0];
    const peakYear = Array.from(m.byYear.values()).sort((a, b) => b.sales - a.sales)[0];
    el.insightText.innerHTML = `<strong>Key Insight:</strong> <strong>${esc(topGenre.label)}</strong> leads all genres at <strong>${fmtSales(topGenre.sales)}</strong> (${((topGenre.sales / m.globalSum) * 100).toFixed(1)}% share), while peak sales occurred in <strong>${peakYear.year}</strong> (${fmtSales(peakYear.sales)} across ${fmtNum(peakYear.count)} titles).`;
  }

  function showTooltip(html, evt) {
    el.chartTooltip.innerHTML = html;
    el.chartTooltip.classList.remove("hidden");
    const pad = 14;
    let x = evt.clientX + pad;
    let y = evt.clientY - 12;
    const rect = el.chartTooltip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = window.innerHeight - rect.height - 10;
    if (y < 10) y = 10;
    el.chartTooltip.style.left = `${x}px`;
    el.chartTooltip.style.top = `${y}px`;
  }

  function hideTooltip() {
    el.chartTooltip.classList.add("hidden");
  }

  function renderYearTrendChart(m) {
    const years = Array.from(m.byYear.values()).sort((a, b) => a.year - b.year);
    if (years.length === 0) {
      el.yearRangeLabel.textContent = "—";
      el.yearTrendChart.innerHTML = `<div class="empty-state">No timeline data for current filters.</div>`;
      return;
    }

    const minY = years[0].year;
    const maxY = years[years.length - 1].year;
    el.yearRangeLabel.textContent = minY === maxY ? `${minY}` : `${minY}–${maxY}`;

    const W = 720;
    const H = 270;
    const pad = { top: 18, right: 20, bottom: 32, left: 52 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxSales = Math.max(...years.map((d) => d.sales), 1);
    const maxCount = Math.max(...years.map((d) => d.count), 1);

    const xFor = (i) => (years.length === 1 ? pad.left + plotW / 2 : pad.left + (i / (years.length - 1)) * plotW);
    const yFor = (val) => pad.top + plotH - (val / maxSales) * plotH;

    // Grid lines
    let gridSvg = "";
    for (let t = 0; t <= 4; t++) {
      const val = (maxSales * t) / 4;
      const y = yFor(val);
      gridSvg += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3" />`;
      gridSvg += `<text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${val >= 100 ? Math.round(val) : val.toFixed(1)}M</text>`;
    }

    // Release volume background bars
    const barW = Math.max(3, Math.min(18, plotW / Math.max(years.length, 1) - 2));
    let barsSvg = "";
    years.forEach((d, i) => {
      const bh = (d.count / maxCount) * (plotH * 0.45);
      const bx = xFor(i) - barW / 2;
      const by = pad.top + plotH - bh;
      barsSvg += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" rx="2" fill="var(--primary)" opacity="0.14" />`;
    });

    // Area & line path
    let linePts = years.map((d, i) => `${xFor(i).toFixed(1)},${yFor(d.sales).toFixed(1)}`);
    const linePath = "M " + linePts.join(" L ");
    const areaPath = years.length > 1
      ? `${linePath} L ${xFor(years.length - 1).toFixed(1)},${pad.top + plotH} L ${xFor(0).toFixed(1)},${pad.top + plotH} Z`
      : "";

    // X-axis labels (up to 7 evenly spaced)
    const step = Math.max(1, Math.ceil(years.length / 7));
    let xLabelsSvg = "";
    years.forEach((d, i) => {
      if (i % step === 0 || i === years.length - 1) {
        xLabelsSvg += `<text x="${xFor(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${d.year}</text>`;
      }
    });

    // Interactive points & hit targets
    let pointsSvg = "";
    years.forEach((d, i) => {
      const cx = xFor(i);
      const cy = yFor(d.sales);
      pointsSvg += `
        <circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--primary)" stroke="var(--surface)" stroke-width="1.5" />
        <rect class="year-hit" data-idx="${i}" x="${cx - Math.max(8, barW / 2)}" y="${pad.top}" width="${Math.max(16, barW)}" height="${plotH}" fill="transparent" style="cursor:crosshair" />
      `;
    });

    el.yearTrendChart.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Global sales by year">
        <defs>
          <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.32" />
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${gridSvg}
        ${barsSvg}
        ${areaPath ? `<path d="${areaPath}" fill="url(#salesAreaGrad)" />` : ""}
        ${years.length > 1 ? `<path d="${linePath}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" />` : ""}
        ${xLabelsSvg}
        ${pointsSvg}
      </svg>
    `;

    el.yearTrendChart.querySelectorAll(".year-hit").forEach((rect) => {
      rect.addEventListener("mousemove", (evt) => {
        const d = years[Number(rect.getAttribute("data-idx"))];
        showTooltip(
          `<strong>${d.year}</strong><br/>Global Sales: <strong>${fmtSales(d.sales)}</strong><br/>Titles Released: <strong>${fmtNum(d.count)}</strong><br/>Top: ${esc(d.topName)} (${fmtSales(d.topSales)})`,
          evt
        );
      });
      rect.addEventListener("mouseleave", hideTooltip);
    });
  }

  function renderRegionalChart(m) {
    const items = [
      { name: "North America", val: m.regions.NA, color: "#2563eb" },
      { name: "Europe", val: m.regions.EU, color: "#059669" },
      { name: "Japan", val: m.regions.JP, color: "#d97706" },
      { name: "Other Markets", val: m.regions.Other, color: "#7c3aed" },
    ];
    const total = items.reduce((s, x) => s + x.val, 0);

    if (total === 0) {
      el.regionDonutChart.innerHTML = `<div class="empty-state">No sales</div>`;
      el.regionBreakdown.innerHTML = "";
      return;
    }

    const size = 164;
    const r = 58;
    const c = 2 * Math.PI * r;
    let offset = 0;
    let arcs = "";

    items.forEach((it) => {
      const frac = it.val / total;
      const dash = frac * c;
      arcs += `<circle cx="82" cy="82" r="${r}" fill="none" stroke="${it.color}" stroke-width="22" stroke-dasharray="${dash} ${c}" stroke-dashoffset="${-offset}" transform="rotate(-90 82 82)" />`;
      offset += dash;
    });

    el.regionDonutChart.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 164 164" aria-label="Regional sales donut chart">
        ${arcs}
        <text x="82" y="78" text-anchor="middle" font-size="11" fill="var(--text-muted)">REGIONAL</text>
        <text x="82" y="96" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text)">${fmtSales(total)}</text>
      </svg>
    `;

    el.regionBreakdown.innerHTML = items
      .map((it) => {
        const pct = ((it.val / total) * 100).toFixed(1);
        return `
          <div class="region-row">
            <div class="region-row-top">
              <span>${it.name}</span>
              <span>${fmtSales(it.val)} (${pct}%)</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;background:${it.color}"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderHBarList(container, entries, activeKey, onClickKey) {
    if (entries.length === 0) {
      container.innerHTML = `<div class="empty-state">No records match current filters.</div>`;
      return;
    }
    const maxVal = entries[0].sales || 1;
    container.innerHTML = entries
      .map((item) => {
        const w = ((item.sales / maxVal) * 100).toFixed(1);
        const isSelected = activeKey && activeKey === item.label ? "selected" : "";
        const clickCls = onClickKey ? "clickable" : "";
        return `
          <div class="hbar-item ${clickCls} ${isSelected}" data-key="${esc(item.label)}" title="${esc(item.label)}: ${fmtSales(item.sales)} (${fmtNum(item.count)} titles)">
            <div class="hbar-label">${esc(item.label)}</div>
            <div class="hbar-track"><div class="hbar-fill" style="width:${w}%"></div></div>
            <div class="hbar-val">${fmtSales(item.sales)}</div>
          </div>
        `;
      })
      .join("");

    if (onClickKey) {
      container.querySelectorAll(".hbar-item").forEach((node) => {
        node.addEventListener("click", () => {
          const val = node.getAttribute("data-key");
          onClickKey(val);
        });
      });
    }
  }

  function renderTierAndDecade(m) {
    const n = m.n || 1;
    const tiers = [
      { name: "High (>1M)", count: m.highCount, cls: "color:var(--emerald)" },
      { name: "Medium (0.5–1M)", count: m.medCount, cls: "color:var(--amber)" },
      { name: "Low (≤0.5M)", count: m.lowCount, cls: "color:var(--text-muted)" },
    ];

    el.salesTierBreakdown.innerHTML = tiers
      .map((t) => {
        const pct = m.n ? ((t.count / n) * 100).toFixed(1) : "0.0";
        return `
          <div class="tier-box">
            <div class="tier-box-title" style="${t.cls}">${t.name}</div>
            <div class="tier-box-val">${fmtNum(t.count)}</div>
            <div class="tier-box-sub">${pct}% of titles</div>
          </div>
        `;
      })
      .join("");

    const decades = Array.from(m.byDecade.values()).sort((a, b) => a.label.localeCompare(b.label));
    if (decades.length === 0) {
      el.decadeBreakdown.innerHTML = "";
      return;
    }
    const maxDec = Math.max(...decades.map((d) => d.sales), 1);
    el.decadeBreakdown.innerHTML = decades
      .map((d) => {
        const w = ((d.sales / maxDec) * 100).toFixed(1);
        return `
          <div class="hbar-item clickable ${state.decade === d.label ? "selected" : ""}" data-decade="${esc(d.label)}">
            <div class="hbar-label">${esc(d.label)} (${fmtNum(d.count)})</div>
            <div class="hbar-track"><div class="hbar-fill" style="width:${w}%;background:linear-gradient(90deg,#7c3aed,#a78bfa)"></div></div>
            <div class="hbar-val">${fmtSales(d.sales)}</div>
          </div>
        `;
      })
      .join("");

    el.decadeBreakdown.querySelectorAll("[data-decade]").forEach((node) => {
      node.addEventListener("click", () => {
        const val = node.getAttribute("data-decade");
        state.decade = state.decade === val ? "ALL" : val;
        el.decadeSelect.value = state.decade;
        applyFilters();
      });
    });
  }

  function renderExplorerTable() {
    const sorted = [...state.filtered].sort((a, b) => {
      const av = a[state.sortCol];
      const bv = b[state.sortCol];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
      else cmp = String(av).localeCompare(String(bv));
      return state.sortAsc ? cmp : -cmp;
    });

    const totalPages = Math.max(1, Math.ceil(sorted.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * state.pageSize;
    const slice = sorted.slice(start, start + state.pageSize);

    el.pageInfo.textContent = sorted.length
      ? `Page ${state.page} of ${fmtNum(totalPages)} (${fmtNum(sorted.length)} rows)`
      : "0 rows";
    el.prevPageBtn.disabled = state.page <= 1;
    el.nextPageBtn.disabled = state.page >= totalPages;

    if (slice.length === 0) {
      el.gamesTableBody.innerHTML = `<tr><td colspan="13" class="empty-state">No games match your filter criteria.</td></tr>`;
      return;
    }

    el.gamesTableBody.innerHTML = slice
      .map(
        (r) => `
        <tr>
          <td class="num">${r[COL.RANK]}</td>
          <td class="wrap-cell"><strong>${esc(r[COL.NAME])}</strong></td>
          <td>${esc(r[COL.PLATFORM])}</td>
          <td class="num">${r[COL.YEAR]}</td>
          <td>${esc(r[COL.GENRE])}</td>
          <td class="wrap-cell">${esc(r[COL.PUBLISHER])}</td>
          <td class="num">${r[COL.NA].toFixed(2)}</td>
          <td class="num">${r[COL.EU].toFixed(2)}</td>
          <td class="num">${r[COL.JP].toFixed(2)}</td>
          <td class="num">${r[COL.OTHER].toFixed(2)}</td>
          <td class="num"><strong>${r[COL.GLOBAL].toFixed(2)}</strong></td>
          <td><span class="tier-pill tier-${esc(r[COL.CATEGORY])}">${esc(r[COL.CATEGORY])}</span></td>
          <td class="num">${r[COL.AGE]}y</td>
        </tr>
      `
      )
      .join("");
  }

  function renderAuditTable() {
    el.auditTableBody.innerHTML = DATA.cleaningSummary
      .map(
        (row) => `
        <tr>
          <td><strong>${esc(row.Step_Category)}</strong></td>
          <td>${esc(row.Metric)}</td>
          <td>${esc(row.Original_Value)}</td>
          <td><span class="badge badge-success">${esc(row.Cleaned_Value)}</span></td>
          <td class="wrap-cell">${esc(row.Details)}</td>
        </tr>
      `
      )
      .join("");
  }

  function renderAll() {
    renderFilterMeta();
    const metrics = computeMetrics(state.filtered);
    renderKPIs(metrics);
    renderYearTrendChart(metrics);
    renderRegionalChart(metrics);

    const topGenres = Array.from(metrics.byGenre.values()).sort((a, b) => b.sales - a.sales).slice(0, 10);
    renderHBarList(el.genreChart, topGenres, state.genre !== "ALL" ? state.genre : null, (val) => {
      state.genre = state.genre === val ? "ALL" : val;
      el.genreSelect.value = state.genre;
      applyFilters();
    });

    const topPlatforms = Array.from(metrics.byPlatform.values()).sort((a, b) => b.sales - a.sales).slice(0, 10);
    renderHBarList(el.platformChart, topPlatforms, state.platform !== "ALL" ? state.platform : null, (val) => {
      state.platform = state.platform === val ? "ALL" : val;
      el.platformSelect.value = state.platform;
      applyFilters();
    });

    const topPublishers = Array.from(metrics.byPublisher.values()).sort((a, b) => b.sales - a.sales).slice(0, 10);
    renderHBarList(el.publisherChart, topPublishers, null, null);

    renderTierAndDecade(metrics);
    renderExplorerTable();
  }

  function exportFilteredCsv() {
    const csvEscape = (v) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [DATA.columns.map(csvEscape).join(",")];
    state.filtered.forEach((r) => {
      lines.push(r.map(csvEscape).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Video_Game_Sales_Filtered.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    // Tabs
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        state.tab = target;
        document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
      });
    });

    // Filters
    let searchTimer = null;
    el.searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = el.searchInput.value;
        applyFilters();
      }, 150);
    });

    el.decadeSelect.addEventListener("change", () => {
      state.decade = el.decadeSelect.value;
      applyFilters();
    });
    el.genreSelect.addEventListener("change", () => {
      state.genre = el.genreSelect.value;
      applyFilters();
    });
    el.platformSelect.addEventListener("change", () => {
      state.platform = el.platformSelect.value;
      applyFilters();
    });
    el.categorySelect.addEventListener("change", () => {
      state.category = el.categorySelect.value;
      applyFilters();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      state.search = "";
      state.decade = "ALL";
      state.genre = "ALL";
      state.platform = "ALL";
      state.category = "ALL";
      el.searchInput.value = "";
      el.decadeSelect.value = "ALL";
      el.genreSelect.value = "ALL";
      el.platformSelect.value = "ALL";
      el.categorySelect.value = "ALL";
      applyFilters();
    });

    // Table sorting
    document.querySelectorAll("#gamesTable th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const col = Number(th.getAttribute("data-sort"));
        if (state.sortCol === col) {
          state.sortAsc = !state.sortAsc;
        } else {
          state.sortCol = col;
          state.sortAsc = col === COL.RANK || col === COL.NAME || col === COL.PLATFORM || col === COL.GENRE || col === COL.PUBLISHER;
        }
        document.querySelectorAll("#gamesTable th.sortable").forEach((h) => {
          const base = h.textContent.replace(/ [↑↓]$/, "");
          if (h === th) {
            h.classList.add("active-sort");
            h.textContent = `${base} ${state.sortAsc ? "↑" : "↓"}`;
          } else {
            h.classList.remove("active-sort");
            h.textContent = base;
          }
        });
        state.page = 1;
        renderExplorerTable();
      });
    });

    el.prevPageBtn.addEventListener("click", () => {
      if (state.page > 1) {
        state.page--;
        renderExplorerTable();
      }
    });
    el.nextPageBtn.addEventListener("click", () => {
      state.page++;
      renderExplorerTable();
    });

    el.exportCsvBtn.addEventListener("click", exportFilteredCsv);

    // Theme toggle
    el.themeToggle.addEventListener("click", () => {
      const root = document.documentElement;
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      el.themeIconSun.classList.toggle("hidden", next === "light");
      el.themeIconMoon.classList.toggle("hidden", next === "dark");
    });

    // Mobile filter drawer
    el.mobileFilterToggle.addEventListener("click", () => {
      const open = el.filterBar.classList.toggle("open");
      el.mobileFilterToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Boot
  initSelectOptions();
  renderAuditTable();
  bindEvents();
  renderAll();
})();
