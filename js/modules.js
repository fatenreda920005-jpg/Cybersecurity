/**
 * CyberSafe Platform - Modules Controller
 * Handles vertical module lists, rich educational content, embedded video lessons,
 * and embedded interactive student activities.
 */

const CyberModules = (function() {
  let activeModuleId = "m1";

  function init() {
    renderModuleNav();
    renderModuleDetail(activeModuleId);
  }

  function setActiveModule(modId) {
    activeModuleId = modId;
    renderModuleNav();
    renderModuleDetail(activeModuleId);
    if (window.CyberAudio) CyberAudio.click();
  }

  function renderModuleNav() {
    const container = document.getElementById("moduleTabsContainer");
    if (!container) return;

    const state = CyberState.get();

    container.innerHTML = `
      <div class="vertical-modules-list" aria-label="قائمة الوحدات التعليمية">
        ${MODULES_DATA.map(m => {
          const isDone = state.completedModules.includes(m.id);
          const isActive = m.id === activeModuleId;
          return `
            <button class="vertical-module-btn ${isActive ? 'active' : ''} ${isDone ? 'is-completed' : ''}"
                    onclick="CyberModules.setActiveModule('${m.id}')"
                    type="button">
              <div class="vm-badge-number">${m.number}</div>
              <div class="vm-info">
                <div class="vm-title-row">
                  <span class="vm-icon">${m.icon}</span>
                  <span class="vm-title">${m.title}</span>
                </div>
                <div class="vm-meta">
                  <span class="vm-level">${m.level}</span>
                  <span class="vm-xp">⭐ +${m.xpReward} XP</span>
                </div>
              </div>
              <div class="vm-status-indicator">
                ${isDone ? '<span class="status-check">✓ مكتملة</span>' : '<span class="status-pending">ابدأ الآن ⬅️</span>'}
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderModuleDetail(modId) {
    const container = document.getElementById("moduleDetailContainer");
    if (!container) return;

    const mod = MODULES_DATA.find(m => m.id === modId) || MODULES_DATA[0];
    const state = CyberState.get();
    const isCompleted = state.completedModules.includes(mod.id);
    const video = EDUCATIONAL_VIDEOS.find(v => v.id === mod.videoId) || EDUCATIONAL_VIDEOS[0];

    container.innerHTML = `
      <div class="module-detail-card" style="border-top: 4px solid ${mod.color};">
        
        <!-- Module Top Banner -->
        <div class="module-header-box" style="background: ${mod.bgColor};">
          <div class="module-header-text">
            <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.5rem;">
              <span class="badge" style="background:${mod.color}; color:#fff;">الوحدة ${mod.number}</span>
              <span class="badge" style="background:#ffffff; color:#334155; border:1px solid #cbd5e1;">⏱️ ${mod.estimatedMinutes} دقيقة</span>
              <span class="badge" style="background:#ffffff; color:#d97706; border:1px solid #fde68a;">⭐ +${mod.xpReward} XP</span>
              ${isCompleted ? '<span class="badge badge-success">✓ تم إنجاز الوحدة</span>' : ''}
            </div>
            <h2 class="module-main-title">${mod.icon} ${mod.title}</h2>
            <p class="module-main-sub">${mod.subtitle}</p>
          </div>
        </div>

        <!-- Learning Objectives Box -->
        <div class="objectives-pill-box">
          <h4 style="font-size:1.05rem; font-weight:800; color:#1e293b; margin-bottom:0.75rem; display:flex; align-items:center; gap:0.5rem;">
            <span>🎯</span> نواتج ومخرجات التعلم المستهدفة للوحدة:
          </h4>
          <ul class="objectives-checklist">
            ${mod.objectives.map(obj => `<li><span class="check-bullet">✔</span> ${obj}</li>`).join('')}
          </ul>
        </div>

        <!-- Embedded Educational Video Section -->
        <div class="educational-video-panel">
          <div class="video-panel-header">
            <div style="display:flex; align-items:center; gap:0.6rem;">
              <span style="font-size:1.4rem;">🎬</span>
              <div>
                <h4 style="margin:0; font-weight:800; font-size:1.15rem; color:#0f172a;">فيديو الشرح التفاعلي: ${video.title}</h4>
                <span style="font-size:0.8rem; color:#64748b;">مدة المشاهدة المقترحة: ${video.duration} • جودة عالية HD</span>
              </div>
            </div>
          </div>

          <div class="video-embed-wrapper">
            <iframe 
              src="${video.embedUrl}" 
              title="${video.title}" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              allowfullscreen>
            </iframe>
          </div>

          <div class="video-summary-box">
            <h5 style="color:#0f172a; font-weight:800; margin-bottom:0.4rem;">💡 أهم النقاط المستفادة من الفيديو:</h5>
            <ul style="margin:0; padding-right:1.25rem; color:#334155; font-size:0.92rem; line-height:1.7;">
              ${video.keyPoints.map(kp => `<li>${kp}</li>`).join('')}
            </ul>

            <!-- Interactive Video Quiz -->
            <div class="video-quick-quiz" id="vquiz-${video.id}">
              <h5 style="font-weight:800; color:#1e40af; margin-bottom:0.5rem; display:flex; align-items:center; gap:0.4rem;">
                <span>❓</span> سؤال قياس الاستيعاب الفوري من الفيديو:
              </h5>
              <p style="font-weight:700; color:#0f172a; margin-bottom:0.75rem;">${video.quiz.question}</p>
              <div class="vquiz-options">
                ${video.quiz.options.map((opt, idx) => `
                  <button type="button" class="btn-vquiz-opt" onclick="CyberModules.answerVideoQuiz('${video.id}', ${idx}, ${video.quiz.correct})">
                    ${opt}
                  </button>
                `).join('')}
              </div>
              <div class="vquiz-feedback" id="vquiz-fb-${video.id}" style="display:none;"></div>
            </div>
          </div>
        </div>

        <!-- Academic Content Sections -->
        <div class="module-sections-flow">
          ${mod.sections.map(sec => `
            <div class="content-section-card">
              <h3 class="content-section-title">${sec.title}</h3>
              <div class="content-section-body">${sec.content}</div>
            </div>
          `).join('')}
        </div>

        <!-- Interactive Student Activity Embed -->
        <div class="module-activity-container">
          ${renderUnitActivity(mod.id)}
        </div>

        <!-- Module Summary & Completion Banner -->
        <div class="module-footer-action-box">
          <div>
            <h4 style="font-weight:800; margin-bottom:0.25rem; color:#0f172a;">ملخص الوحدة والاعتماد الأكاديمي</h4>
            <p style="margin:0; color:#475569; font-size:0.9rem;">${mod.summary}</p>
          </div>
          <button class="btn btn-primary" onclick="CyberModules.completeCurrentModule('${mod.id}', ${mod.xpReward})" ${isCompleted ? 'disabled' : ''}>
            ${isCompleted ? '✓ تم إكمال الوحدة بنجاح' : `🎖️ اعتماد إتمام الوحدة (+${mod.xpReward} XP)`}
          </button>
        </div>

      </div>
    `;

    // Initialize custom activities handlers if needed
    attachActivityHandlers(mod.id);
  }

  function renderUnitActivity(modId) {
    if (modId === "m1") {
      return `
        <div class="interactive-activity-box">
          <div class="act-header">
            <span class="act-badge">نشاط تطبيقي تفاعلي</span>
            <h4>🔑 مختبر قياس قوة كلمات المرور والإنتروبيا (Password Entropy Lab)</h4>
            <p>اكتب كلمة مرور أو عبارة سرية في المربع أدناه؛ ليقوم المحاكي بحساب الإنتروبيا الرياضية، والزمن المقدر لكسرها، وتحديد الثغرات ونقاط القوة فورياً.</p>
          </div>
          <div class="act-body">
            <div class="form-group" style="position:relative;">
              <input type="text" id="pwdLabInput" class="form-control" placeholder="جرب كتابة كلمة سر مثل: Tiger#Sun$Coffee99..." autocomplete="off">
            </div>
            <div class="pwd-meter-wrap">
              <div class="pwd-meter-bar" id="pwdMeterBar" style="width:0%; background:#ef4444;"></div>
            </div>
            <div class="pwd-metrics-row">
              <div class="pwd-metric">
                <span class="lbl">درجة القوة:</span>
                <strong id="pwdStrengthLbl">ضعيفة جداً</strong>
              </div>
              <div class="pwd-metric">
                <span class="lbl">الزمن المقدر لكسرها:</span>
                <strong id="pwdCrackTime" style="color:#0284c7;">لحظات بسيطة</strong>
              </div>
              <div class="pwd-metric">
                <span class="lbl">الإنتروبيا التقديرية:</span>
                <strong id="pwdEntropy">0 Bits</strong>
              </div>
            </div>
            <div class="pwd-feedback-box" id="pwdFeedbackBox">
              💡 اكتب على الأقل 12 حرفاً، واجمع بين الحروف الكبيرة والصغيرة والأرقام والرموز الخاصة للحصول على عبارة فولاذية.
            </div>
          </div>
        </div>
      `;
    } else if (modId === "m2") {
      return `
        <div class="interactive-activity-box">
          <div class="act-header">
            <span class="act-badge">نشاط محاكاة لغرفة العمليات</span>
            <h4>🚨 محاكي فرز التنبيهات الأمنية (SOC Alert Triage Simulator)</h4>
            <p>أمامك تنبيه أمني حقيقي تم التقاطه في سجلات جدار الحماية، ما هو التوصيف الصحيح والتصرف العاجل المناسب؟</p>
          </div>
          <div class="act-body">
            <div class="soc-terminal-mock">
              <div class="term-line"><span>[SIEM-ALERT-4091]</span> Timestamp: 2026-11-22 21:05:14 UTC+3</div>
              <div class="term-line"><span>Source IP:</span> 198.51.100.44 (External / Untrusted Origin)</div>
              <div class="term-line"><span>Destination:</span> 10.0.4.12 (Internal Database Server / Port 3306 MySQL)</div>
              <div class="term-line"><span>Event Details:</span> 1,200 SYN Packets per second detected - Multiple unauthorized auth queries</div>
            </div>
            <div class="soc-action-question">
              <p style="font-weight:800; margin-bottom:0.75rem; color:#0f172a;">ما هو تصنيفك الفوري لهذا التنبيه وما هو الإجراء الدفاعي؟</p>
              <div class="soc-choices-grid">
                <button type="button" class="btn-soc-choice" onclick="CyberModules.evalSocChoice(false)">
                  نشاط طبيعي لتحديث البيانات • تجاهل التنبيه
                </button>
                <button type="button" class="btn-soc-choice" onclick="CyberModules.evalSocChoice(true)">
                  هجوم استهداف لقاعدة البيانات (SYN Flood / Brute-Force) • حظر عنوان الـ IP فوراً وإشعار فريق الاستجابة
                </button>
                <button type="button" class="btn-soc-choice" onclick="CyberModules.evalSocChoice(false)">
                  عطل في كابل الشبكة • إعادة تشغيل الموجه
                </button>
              </div>
              <div id="socActFeedback" class="act-feedback-card" style="display:none;"></div>
            </div>
          </div>
        </div>
      `;
    } else if (modId === "m3") {
      return `
        <div class="interactive-activity-box">
          <div class="act-header">
            <span class="act-badge">نشاط فحص جنائي</span>
            <h4>🎣 صائد التصيد: فحص بريد إلكتروني مشبوه (Forensic Email Inspector)</h4>
            <p>انقر على العناصر المشبوهة داخل البريد أدناه لكشف الأدلة الجنائية للاحتيال.</p>
          </div>
          <div class="act-body">
            <div class="phish-mail-mock">
              <div class="mail-header-row">
                <span class="m-lbl">من:</span>
                <span class="m-val phish-inspectable" onclick="CyberModules.inspectElement('from')" title="انقر للفحص">
                  مركز الأمان البنكي &lt;security@bank-verify-account99.xyz&gt; 🔍
                </span>
              </div>
              <div class="mail-header-row">
                <span class="m-lbl">الموضوع:</span>
                <span class="m-val" style="color:#b91c1c; font-weight:800;">عاجل: تجميد بطاقتك الائتمانية خلال 30 دقيقة!</span>
              </div>
              <div class="mail-body-content">
                <p>عميلنا العزيز، تم رصد نشاط غير مصرح به على حسابك. يجب عليك الضغط فوراً على الرابط أدناه لتحديث هويتك قبل إلغاء الحساب نهائياً.</p>
                <div style="text-align:center; margin:1.25rem 0;">
                  <span class="phish-inspectable btn-phish-fake" onclick="CyberModules.inspectElement('btn')" title="انقر للفحص">
                    🔗 اضغط هنا لتأكيد هويتك الآن 🔍
                  </span>
                </div>
                <p style="font-size:0.8rem; color:#64748b;">إذا لم تقم بالتأكيد، سيتم مصادرة كافة الأرصدة وإحالة الملف للشؤون القانونية.</p>
              </div>
            </div>
            <div id="phishInspectFb" class="act-feedback-card" style="display:none;"></div>
          </div>
        </div>
      `;
    } else if (modId === "m4") {
      return `
        <div class="interactive-activity-box">
          <div class="act-header">
            <span class="act-badge">نشاط تطبيقي للطوارئ</span>
            <h4>🛡️ قائمة التدقيق التفاعلية للاستجابة لحوادث الفدية (Ransomware Protocol)</h4>
            <p>حدد الخطوات بالترتيب الصحيح لاحتواء هجوم الفدية وحماية بيانات المؤسسة:</p>
          </div>
          <div class="act-body">
            <div class="checklist-interactive">
              <label class="check-item">
                <input type="checkbox" onchange="CyberModules.checkProtocol()">
                <span>1. فصل الأجهزة المصابة فوراً عن كابلات الإيثرنت والـ Wi-Fi لاحتواء انتشار البرمجية الخبيثة.</span>
              </label>
              <label class="check-item">
                <input type="checkbox" onchange="CyberModules.checkProtocol()">
                <span>2. إشعار فريق الأمن السيبراني وتوثيق صورة من شاشة الفدية لحفظ الأدلة الجنائية.</span>
              </label>
              <label class="check-item">
                <input type="checkbox" onchange="CyberModules.checkProtocol()">
                <span>3. الامتناع التام عن دفع الفدية والبحث عن مفاتيح فك التشفير عبر منصة No More Ransom.</span>
              </label>
              <label class="check-item">
                <input type="checkbox" onchange="CyberModules.checkProtocol()">
                <span>4. تطهير الأجهزة واستعادة الأنظمة من النسخ الاحتياطية المعزولة (قاعدة 3-2-1).</span>
              </label>
            </div>
            <div id="protocolFeedback" class="act-feedback-card" style="display:none; margin-top:1rem;"></div>
          </div>
        </div>
      `;
    }
    return '';
  }

  function attachActivityHandlers(modId) {
    if (modId === "m1") {
      const input = document.getElementById("pwdLabInput");
      if (input) {
        input.addEventListener("input", function(e) {
          evalPasswordStrength(e.target.value);
        });
      }
    }
  }

  function evalPasswordStrength(pwd) {
    const bar = document.getElementById("pwdMeterBar");
    const lbl = document.getElementById("pwdStrengthLbl");
    const timeLbl = document.getElementById("pwdCrackTime");
    const entropyLbl = document.getElementById("pwdEntropy");
    const fb = document.getElementById("pwdFeedbackBox");
    if (!bar) return;

    if (!pwd) {
      bar.style.width = "0%";
      lbl.innerText = "فارغة";
      timeLbl.innerText = "لحظات بسيطة";
      entropyLbl.innerText = "0 Bits";
      fb.innerHTML = "💡 اكتب على الأقل 12 حرفاً، واجمع بين الحروف الكبيرة والصغيرة والأرقام والرموز الخاصة للحصول على عبارة فولاذية.";
      return;
    }

    let score = 0;
    if (pwd.length >= 8) score += 20;
    if (pwd.length >= 12) score += 25;
    if (pwd.length >= 16) score += 20;
    if (/[A-Z]/.test(pwd)) score += 10;
    if (/[a-z]/.test(pwd)) score += 5;
    if (/[0-9]/.test(pwd)) score += 10;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 10;

    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pwd)) pool += 32;

    const entropy = pool > 0 ? Math.round(pwd.length * Math.log2(pool)) : 0;
    entropyLbl.innerText = `${entropy} Bits`;

    let crackTime = "أقل من ثانية";
    let color = "#ef4444";
    let text = "ضعيفة جداً ❌";

    if (score < 40) {
      crackTime = "أقل من ثانية (كسر فوري)";
      color = "#ef4444";
      text = "ضعيفة جداً ❌";
    } else if (score < 65) {
      crackTime = "بضع دقائق إلى ساعات";
      color = "#f59e0b";
      text = "متوسطة ⚠️";
    } else if (score < 85) {
      crackTime = "عدة سنوات";
      color = "#0ea5e9";
      text = "قوية ✔️";
    } else {
      crackTime = "ملايين السنين (فولاذية)";
      color = "#10b981";
      text = "فولاذية ممتازة 🛡️";
    }

    bar.style.width = `${Math.min(score, 100)}%`;
    bar.style.background = color;
    lbl.innerText = text;
    lbl.style.color = color;
    timeLbl.innerText = crackTime;

    if (score >= 85) {
      fb.innerHTML = "🎉 <strong>رائع جداً!</strong> هذه العبارة السرية ممتازة وتوفر أماناً استثنائياً ضد الهجمات الآلية المعقدة.";
    } else {
      fb.innerHTML = "💡 <strong>نصيحة للمضاعفة:</strong> زد الطول إلى 16+ حرفاً أو استخدم عبارة من 4 كلمات عشوائية يفصل بينها رموز.";
    }
  }

  return {
    init: init,
    setActiveModule: setActiveModule,
    answerVideoQuiz: function(vidId, chosenIdx, correctIdx) {
      const fb = document.getElementById(`vquiz-fb-${vidId}`);
      if (!fb) return;

      const video = EDUCATIONAL_VIDEOS.find(v => v.id === vidId);
      if (chosenIdx === correctIdx) {
        fb.className = "vquiz-feedback success";
        fb.style.display = "block";
        fb.innerHTML = `✅ <strong>إجابة صحيحة ومتميزة (+20 XP)!</strong> ${video ? video.quiz.explanation : ''}`;
        if (window.CyberAudio) CyberAudio.correct();
        CyberState.addXP(20);
      } else {
        fb.className = "vquiz-feedback error";
        fb.style.display = "block";
        fb.innerHTML = `❌ <strong>إجابة غير دقيقة.</strong> حاول مجدداً بعد مراجعة نقاط الفيديو أعلاه. التفسير: ${video ? video.quiz.explanation : ''}`;
        if (window.CyberAudio) CyberAudio.wrong();
      }
    },
    evalSocChoice: function(isCorrect) {
      const fb = document.getElementById("socActFeedback");
      if (!fb) return;
      fb.style.display = "block";
      if (isCorrect) {
        fb.className = "act-feedback-card success";
        fb.innerHTML = "🎉 <strong>تحليل أمني عبقري (+30 XP)!</strong> هذا هجوم حجب خدمة وتخمين ضد قاعدة البيانات؛ الحظر الفوري للـ IP وعزل المنفذ هو التدبير الصائب لحماية سلامة البيانات.";
        if (window.CyberAudio) CyberAudio.correct();
        CyberState.addXP(30);
      } else {
        fb.className = "act-feedback-card error";
        fb.innerHTML = "⚠️ <strong>تقييم خاطئ!</strong> إرسال 1200 حزمة في الثانية من IP خارجي نحو منفذ قاعدة البيانات هو هجوم شرس، والتجاهل سيتسبب في سقوط الخدمة واختراق البيانات.";
        if (window.CyberAudio) CyberAudio.wrong();
      }
    },
    inspectElement: function(target) {
      const fb = document.getElementById("phishInspectFb");
      if (!fb) return;
      fb.style.display = "block";
      if (target === 'from') {
        fb.className = "act-feedback-card warning";
        fb.innerHTML = "🔍 <strong>دليل إدانة 1 (عنوان المرسل):</strong> لاحظ النطاق <code>bank-verify-account99.xyz</code>؛ البنوك الرسمية لا تستخدم نطاقات مجانية تنتهي بـ xyz أو أرقام عشوائية!";
      } else if (target === 'btn') {
        fb.className = "act-feedback-card success";
        fb.innerHTML = "🔍 <strong>دليل إدانة 2 (الزر المخادع):</strong> عند تمرير الفأرة فوق الزر، يتضح أنه يوجه الضحية لخادم في دولة أجنبية لسرقة بيانات بطاقات الائتمان. رائع في كشفك (+30 XP)!";
        CyberState.addXP(30);
      }
      if (window.CyberAudio) CyberAudio.click();
    },
    checkProtocol: function() {
      const checkboxes = document.querySelectorAll(".checklist-interactive input[type='checkbox']");
      const allChecked = Array.from(checkboxes).every(c => c.checked);
      const fb = document.getElementById("protocolFeedback");
      if (!fb) return;

      if (allChecked) {
        fb.style.display = "block";
        fb.className = "act-feedback-card success";
        fb.innerHTML = "🛡️ <strong>ممتاز جداً (+30 XP)!</strong> لقد أتقنت بروتوكول NIST للاستجابة لحوادث الفدية؛ العزل السريع، وحفظ الأدلة، واستعادة النسخ المعزولة يضمن نجاتك بنسبة 100%.";
        if (window.CyberAudio) CyberAudio.correct();
        CyberState.addXP(30);
      }
    },
    completeCurrentModule: function(modId, xp) {
      CyberState.completeModule(modId, xp);
      renderModuleNav();
      renderModuleDetail(modId);
      if (window.CyberApp && CyberApp.triggerConfetti) {
        CyberApp.triggerConfetti();
      }
      if (window.CyberAudio) {
        CyberAudio.badge();
      }
      if (window.CyberApp && CyberApp.showToast) {
        CyberApp.showToast(`🎉 أحسنت! تم إكمال الوحدة بنجاح ونيل +${xp} XP`, "success");
      }
    }
  };
})();
