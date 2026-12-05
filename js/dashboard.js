/**
 * CyberSafe Platform - Student Dashboard & Certificate Generator
 */

const CyberDashboard = (function() {
  function init() {
    CyberState.subscribe(renderDashboard);
    setupCertificateHandlers();
  }

  function renderDashboard(state) {
    // 1. Header & Top strip
    const topRank = document.getElementById("topSocRank");
    const topXP = document.getElementById("topSocXP");
    const hName = document.getElementById("headerUserName");
    const hRank = document.getElementById("headerUserRank");
    const hAvatar = document.getElementById("headerUserAvatar");

    if (topRank) topRank.innerText = state.rank;
    if (topXP) topXP.innerText = `${state.xp} XP`;
    if (hName) hName.innerText = state.name;
    if (hRank) hRank.innerText = state.rank;
    if (hAvatar) hAvatar.innerText = state.avatar || "👨‍💻";

    // 2. Home view stats
    const homeXP = document.getElementById("homeXPDisplay");
    const homeMods = document.getElementById("homeCompletedModulesCount");
    const homeChalls = document.getElementById("homeCompletedChallengesCount");
    const homePct = document.getElementById("homeOverallProgressPct");
    const homeBar = document.getElementById("homeOverallProgressBar");

    const totalItems = 4 + 5; // 4 modules + 5 challenges
    const completedItems = state.completedModules.length + state.completedChallenges.length;
    const progressPct = Math.round((completedItems / totalItems) * 100);

    if (homeXP) homeXP.innerText = state.xp;
    if (homeMods) homeMods.innerText = `${state.completedModules.length}/4`;
    if (homeChalls) homeChalls.innerText = `${state.completedChallenges.length}/5`;
    if (homePct) homePct.innerText = `${progressPct}%`;
    if (homeBar) homeBar.style.width = `${progressPct}%`;

    // 3. Dashboard View stats
    const dAvatar = document.getElementById("dashAvatar");
    const dNameInput = document.getElementById("studentNameInput");
    const dRank = document.getElementById("dashRankBadge");
    const dXP = document.getElementById("dashXPValue");
    const dMods = document.getElementById("dashStatMods");
    const dChalls = document.getElementById("dashStatChalls");
    const dBadges = document.getElementById("dashStatBadges");

    if (dAvatar) dAvatar.innerText = state.avatar || "👨‍💻";
    if (dNameInput && document.activeElement !== dNameInput) {
      dNameInput.value = state.name;
    }
    if (dRank) dRank.innerText = state.rank;
    if (dXP) dXP.innerText = `${state.xp} XP`;
    if (dMods) dMods.innerText = `${state.completedModules.length} / 4`;
    if (dChalls) dChalls.innerText = `${state.completedChallenges.length} / 5`;
    if (dBadges) dBadges.innerText = `${state.earnedBadges.length} / ${BADGES_DATA.length}`;

    // 4. Badges Grid
    renderBadges(state);

    // 5. Skills Bars
    renderSkills(state);

    // 6. History Table
    renderHistory(state);
  }

  function renderBadges(state) {
    const container = document.getElementById("dashBadgesContainer");
    if (!container) return;

    container.innerHTML = BADGES_DATA.map(b => {
      const isEarned = state.earnedBadges.includes(b.id);
      return `
        <div class="badge-item-card ${isEarned ? 'unlocked' : 'locked'}">
          <div class="badge-icon-wrap">${b.icon}</div>
          <div class="badge-name">${b.title}</div>
          <div class="badge-desc">${b.desc}</div>
          <div class="badge-tag">${isEarned ? '✓ مكتسب ومحقق' : '🔒 قيد الإنجاز'}</div>
        </div>
      `;
    }).join('');
  }

  function renderSkills(state) {
    const container = document.getElementById("dashSkillBarsContainer");
    if (!container) return;

    const m1Done = state.completedModules.includes("m1");
    const m2Done = state.completedModules.includes("m2");
    const m3Done = state.completedModules.includes("m3");
    const m4Done = state.completedModules.includes("m4");

    const skills = [
      { name: "حماية البيانات وكلمات المرور (Data Protection)", pct: m1Done ? 100 : 25, color: "#2563eb" },
      { name: "كشف التسلل والـ SOC (Intrusion Detection)", pct: m2Done ? 100 : 15, color: "#0d9488" },
      { name: "صيد التصيد والهندسة الاجتماعية (Phishing Defense)", pct: m3Done ? 100 : 30, color: "#d97706" },
      { name: "الاستجابة للحوادث والنسخ 3-2-1 (Incident Response)", pct: m4Done ? 100 : 20, color: "#dc2626" }
    ];

    container.innerHTML = skills.map(s => `
      <div class="skill-bar-row">
        <div class="skill-label-wrap">
          <span class="skill-name">${s.name}</span>
          <span class="skill-val" style="color:${s.color}; font-weight:800; font-family:var(--font-mono);">${s.pct}%</span>
        </div>
        <div class="skill-progress-bg">
          <div class="skill-progress-fill" style="width:${s.pct}%; background:${s.color};"></div>
        </div>
      </div>
    `).join('');
  }

  function renderHistory(state) {
    const tbody = document.getElementById("dashHistoryTbody");
    if (!tbody) return;

    if (!state.quizHistory || state.quizHistory.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center; color:#94a3b8; padding:1.5rem;">
            لا توجد سجلات اختبارات حتى الآن. خض الاختبار القبلي أو التحديات للبدء!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = state.quizHistory.map(item => `
      <tr>
        <td style="font-weight:700; color:#0f172a;">${item.title}</td>
        <td><span class="badge badge-info">${item.type}</span></td>
        <td style="font-weight:800; font-family:var(--font-mono); color:#0284c7;">${item.score}</td>
        <td style="color:#64748b; font-size:0.85rem;">${item.date}</td>
      </tr>
    `).join('');
  }

  function setupCertificateHandlers() {
    const openCertBtn = document.getElementById("openCertBtn");
    const closeCertModal = document.getElementById("closeCertModal");
    const certModal = document.getElementById("certModal");
    const printCertBtn = document.getElementById("printCertBtn");
    const nameInput = document.getElementById("studentNameInput");

    if (nameInput) {
      nameInput.addEventListener("change", function(e) {
        CyberState.setName(e.target.value);
        if (window.CyberApp && CyberApp.showToast) {
          CyberApp.showToast("تم تحديث اسم الطالب بنجاح", "success");
        }
      });
    }

    if (openCertBtn && certModal) {
      openCertBtn.addEventListener("click", function() {
        populateCertificate();
        certModal.classList.add("active");
        if (window.CyberAudio) CyberAudio.badge();
      });
    }

    if (closeCertModal && certModal) {
      closeCertModal.addEventListener("click", function() {
        certModal.classList.remove("active");
      });
    }

    if (printCertBtn) {
      printCertBtn.addEventListener("click", function() {
        window.print();
      });
    }
  }

  function populateCertificate() {
    const state = CyberState.get();
    const nameEl = document.getElementById("certModalStudentName");
    const dateEl = document.getElementById("certModalDate");
    const serialEl = document.getElementById("certModalSerial");

    if (nameEl) nameEl.innerText = state.name;
    if (dateEl) dateEl.innerText = new Date().toLocaleDateString('ar-EG');
    if (serialEl) {
      const hash = Math.floor(100000 + Math.random() * 900000);
      serialEl.innerText = `CS-CERT-${hash}-2026`;
    }
  }

  return {
    init: init,
    openCertificate: function() {
      populateCertificate();
      const modal = document.getElementById("certModal");
      if (modal) modal.classList.add("active");
    }
  };
})();
