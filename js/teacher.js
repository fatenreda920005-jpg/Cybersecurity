/**
 * CyberSafe Platform - Teacher & Academic Supervisor Dashboard
 */

const CyberTeacher = (function() {
  let cohort = [...DEFAULT_COHORT];

  function init() {
    renderCohortTable('all');
    renderDifficultyMatrix();
    renderCustomQuestions();
    setupHandlers();
  }

  function setupHandlers() {
    const filterSelect = document.getElementById("teacherStudentFilter");
    if (filterSelect) {
      filterSelect.addEventListener("change", function(e) {
        renderCohortTable(e.target.value);
      });
    }

    const form = document.getElementById("teacherNewQuestionForm");
    if (form) {
      form.addEventListener("submit", function(e) {
        e.preventDefault();
        saveNewQuestion();
      });
    }

    const exportBtn = document.getElementById("teacherExportBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", exportCohortJSON);
    }
  }

  function renderCohortTable(filterStatus) {
    const tbody = document.getElementById("teacherStudentsTbody");
    if (!tbody) return;

    let filtered = cohort;
    if (filterStatus && filterStatus !== 'all') {
      filtered = cohort.filter(s => s.status === filterStatus);
    }

    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td style="font-weight:700; color:#0f172a;">${s.name}</td>
        <td>
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <div style="flex:1; height:6px; background:#e2e8f0; border-radius:3px; overflow:hidden;">
              <div style="height:100%; width:${s.progress}%; background:#2563eb;"></div>
            </div>
            <span style="font-size:0.8rem; font-weight:700; font-family:var(--font-mono);">${s.progress}%</span>
          </div>
        </td>
        <td style="font-weight:800; color:#0284c7; font-family:var(--font-mono);">${s.xp} XP</td>
        <td style="font-weight:700; color:#059669; font-family:var(--font-mono);">${s.avgScore}%</td>
        <td>
          <span class="badge ${s.status === 'مكتمل' ? 'badge-success' : (s.status === 'نشط' ? 'badge-info' : 'badge-warning')}">
            ${s.status}
          </span>
        </td>
        <td style="color:#64748b; font-size:0.85rem;">${s.lastActive}</td>
        <td style="font-size:0.82rem; color:#475569;">${s.rank}</td>
      </tr>
    `).join('');
  }

  function renderDifficultyMatrix() {
    const container = document.getElementById("teacherDifficultyContainer");
    if (!container) return;

    const diffData = [
      { unit: "الوحدة 1: حماية البيانات وكلمات المرور", errorRate: 18, color: "#10b981", desc: "استيعاب ممتاز لمعايير كلمات المرور والمصادقة الثنائية." },
      { unit: "الوحدة 2: كشف الاختراقات والرصد (SOC)", errorRate: 34, color: "#f59e0b", desc: "صعوبة متوسطة في التمييز بين مؤشرات الاختراق IOC ومؤشرات الهجوم IOA." },
      { unit: "الوحدة 3: اكتشاف التصيد والهندسة الاجتماعية", errorRate: 46, color: "#ef4444", desc: "الوحدة الأكثر خطأً؛ يواجه الطلاب تحدياً في فحص النطاقات المتشابهة (Typosquatting)." },
      { unit: "الوحدة 4: الاستجابة للتهديدات والسلامة", errorRate: 28, color: "#0ea5e9", desc: "تطبيق متوازن لمراحل الاستجابة وقاعدة 3-2-1 للنسخ الاحتياطي." }
    ];

    container.innerHTML = diffData.map(d => `
      <div style="margin-bottom:1.25rem;">
        <div style="display:flex; justify-content:space-between; font-size:0.9rem; font-weight:700; margin-bottom:0.35rem;">
          <span style="color:#0f172a;">${d.unit}</span>
          <span style="color:${d.color}; font-family:var(--font-mono);">معدل الخطأ: ${d.errorRate}%</span>
        </div>
        <div style="height:8px; background:#e2e8f0; border-radius:4px; overflow:hidden; margin-bottom:0.25rem;">
          <div style="height:100%; width:${d.errorRate}%; background:${d.color};"></div>
        </div>
        <div style="font-size:0.8rem; color:#64748b;">${d.desc}</div>
      </div>
    `).join('');
  }

  function saveNewQuestion() {
    const unitSelect = document.getElementById("tqUnitSelect");
    const correctIdx = document.getElementById("tqCorrectIdx");
    const qText = document.getElementById("tqQuestionText");
    const opt0 = document.getElementById("tqOpt0");
    const opt1 = document.getElementById("tqOpt1");
    const opt2 = document.getElementById("tqOpt2");
    const opt3 = document.getElementById("tqOpt3");
    const explanation = document.getElementById("tqExplanation");

    if (!qText.value.trim() || !opt0.value.trim() || !opt1.value.trim()) {
      if (window.CyberApp && CyberApp.showToast) {
        CyberApp.showToast("يرجى ملء جميع حقول السؤال والخيارات الأساسية", "warning");
      }
      return;
    }

    const questionObj = {
      id: `custom-q-${Date.now()}`,
      unitId: unitSelect.value,
      question: qText.value.trim(),
      options: [opt0.value.trim(), opt1.value.trim(), opt2.value.trim(), opt3.value.trim()],
      correct: parseInt(correctIdx.value, 10),
      explanation: explanation.value.trim() || "سؤال مخصص تمت إضافته بواسطة المعلم المشرف."
    };

    CyberState.addCustomQuestion(questionObj);

    if (window.CyberApp && CyberApp.showToast) {
      CyberApp.showToast("🚀 تم نشر السؤال بنجاح في البيئة التعليمية!", "success");
    }
    if (window.CyberAudio) CyberAudio.correct();

    // Reset Form
    qText.value = "";
    opt0.value = "";
    opt1.value = "";
    opt2.value = "";
    opt3.value = "";
    explanation.value = "";

    renderCustomQuestions();
  }

  function renderCustomQuestions() {
    const container = document.getElementById("teacherCustomQuestionsList");
    if (!container) return;

    const list = CyberState.getCustomQuestions();
    if (list.length === 0) {
      container.innerHTML = `<p style="font-size:0.88rem; color:#94a3b8;">لم تتم إضافة أسئلة مخصصة بعد. استخدم النموذج أعلاه لنشر أسئلة جديدة.</p>`;
      return;
    }

    container.innerHTML = list.map((q, idx) => `
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:0.75rem 1rem; margin-bottom:0.75rem;">
        <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:#64748b; margin-bottom:0.25rem;">
          <span style="font-weight:700; color:#2563eb;">السؤال #${idx + 1} (${q.unitId})</span>
          <span>الإجابة الصحيحة: ${['A', 'B', 'C', 'D'][q.correct]}</span>
        </div>
        <div style="font-weight:700; color:#0f172a; margin-bottom:0.25rem;">${q.question}</div>
        <div style="font-size:0.82rem; color:#475569;">${q.explanation}</div>
      </div>
    `).join('');
  }

  function exportCohortJSON() {
    const report = {
      title: APP_METADATA.title,
      course: APP_METADATA.course,
      team: APP_METADATA.team,
      supervisors: APP_METADATA.supervisors,
      exportedAt: new Date().toISOString(),
      studentsCohort: cohort,
      customQuestionsCount: CyberState.getCustomQuestions().length
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `cybersafe_cohort_report_${Date.now()}.json`);
    dlAnchor.click();

    if (window.CyberApp && CyberApp.showToast) {
      CyberApp.showToast("تم تنزيل تقرير الشعبة بصيغة JSON بنجاح 📥", "success");
    }
  }

  return {
    init: init
  };
})();
