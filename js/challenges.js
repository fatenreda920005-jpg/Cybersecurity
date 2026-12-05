/**
 * CyberSafe Platform - Interactive Challenges & Quiz Runner
 */

const CyberChallenges = (function() {
  let currentQuiz = null; // { title, questions, currentIndex, score, timer, timerInterval, type, challengeId }

  function init() {
    renderChallengesGrid();
  }

  function renderChallengesGrid() {
    const container = document.getElementById("challengesGridContainer");
    if (!container) return;

    const state = CyberState.get();

    container.innerHTML = CHALLENGES_DATA.map(ch => {
      const isDone = state.completedChallenges.includes(ch.id);
      return `
        <div class="challenge-card-item ${isDone ? 'completed-card' : ''}">
          <div class="ch-card-header">
            <div class="ch-icon-wrap">${ch.icon}</div>
            <div class="ch-badge-lvl">${ch.level}</div>
          </div>
          <h3 class="ch-title">${ch.title}</h3>
          <span class="ch-category">${ch.category}</span>
          <p class="ch-desc">${ch.desc}</p>
          <div class="ch-footer">
            <div class="ch-meta-row">
              <span>⏱️ ${ch.timeLimitSeconds} ثانية</span>
              <span>⭐ +${ch.xpReward} XP</span>
            </div>
            <button class="btn ${isDone ? 'btn-outline' : 'btn-primary'} btn-sm" onclick="CyberChallenges.startChallenge('${ch.id}')">
              ${isDone ? 'إعادة التحدي 🔄' : 'خوض التحدي ⚡'}
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function startQuiz(quizConfig) {
    currentQuiz = {
      title: quizConfig.title,
      questions: quizConfig.questions,
      currentIndex: 0,
      score: 0,
      totalSeconds: quizConfig.timeLimitSeconds || (quizConfig.questions.length * 40),
      remainingSeconds: quizConfig.timeLimitSeconds || (quizConfig.questions.length * 40),
      timerInterval: null,
      type: quizConfig.type || "challenge",
      challengeId: quizConfig.challengeId || null,
      xpReward: quizConfig.xpReward || 100
    };

    const modal = document.getElementById("challengeModal");
    if (modal) modal.classList.add("active");

    const titleEl = document.getElementById("runnerTitle");
    if (titleEl) titleEl.innerText = currentQuiz.title;

    startTimer();
    renderCurrentQuestion();
    if (window.CyberAudio) CyberAudio.click();
  }

  function startTimer() {
    clearInterval(currentQuiz.timerInterval);
    updateTimerDisplay();

    currentQuiz.timerInterval = setInterval(() => {
      currentQuiz.remainingSeconds--;
      updateTimerDisplay();

      if (currentQuiz.remainingSeconds <= 0) {
        clearInterval(currentQuiz.timerInterval);
        finishQuiz(true);
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const el = document.getElementById("runnerTimerText");
    if (!el) return;
    const m = Math.floor(currentQuiz.remainingSeconds / 60);
    const s = currentQuiz.remainingSeconds % 60;
    el.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    if (currentQuiz.remainingSeconds < 20) {
      el.style.color = "#dc2626";
    } else {
      el.style.color = "#0284c7";
    }
  }

  function renderCurrentQuestion() {
    const q = currentQuiz.questions[currentQuiz.currentIndex];
    const stepEl = document.getElementById("runnerStepIndicator");
    const qTextEl = document.getElementById("runnerQuestionText");
    const optionsContainer = document.getElementById("runnerOptionsContainer");
    const explanationEl = document.getElementById("runnerExplanation");
    const nextBtn = document.getElementById("runnerNextBtn");
    const progressBar = document.getElementById("runnerProgressBar");

    if (stepEl) stepEl.innerText = `السؤال ${currentQuiz.currentIndex + 1} من ${currentQuiz.questions.length}`;
    if (qTextEl) qTextEl.innerText = q.question || q.scenario;
    if (explanationEl) {
      explanationEl.style.display = "none";
      explanationEl.innerHTML = "";
    }
    if (nextBtn) nextBtn.style.display = "none";

    const pct = ((currentQuiz.currentIndex) / currentQuiz.questions.length) * 100;
    if (progressBar) progressBar.style.width = `${pct}%`;

    if (optionsContainer) {
      optionsContainer.innerHTML = q.options.map((opt, idx) => `
        <button type="button" class="btn-runner-option" onclick="CyberChallenges.handleAnswer(${idx})">
          <span class="opt-alpha">${['أ', 'ب', 'ج', 'د'][idx] || idx + 1}</span>
          <span class="opt-text">${opt}</span>
        </button>
      `).join('');
    }
  }

  function handleAnswer(chosenIdx) {
    const q = currentQuiz.questions[currentQuiz.currentIndex];
    const isCorrect = chosenIdx === q.correct;
    const options = document.querySelectorAll(".btn-runner-option");
    const explanationEl = document.getElementById("runnerExplanation");
    const nextBtn = document.getElementById("runnerNextBtn");

    options.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correct) {
        btn.classList.add("correct-choice");
      } else if (idx === chosenIdx && !isCorrect) {
        btn.classList.add("wrong-choice");
      }
    });

    if (isCorrect) {
      currentQuiz.score++;
      if (window.CyberAudio) CyberAudio.correct();
    } else {
      if (window.CyberAudio) CyberAudio.wrong();
    }

    if (explanationEl) {
      explanationEl.style.display = "block";
      explanationEl.className = isCorrect ? "runner-explanation-card success" : "runner-explanation-card error";
      explanationEl.innerHTML = `
        <div style="font-weight:800; margin-bottom:0.25rem;">
          ${isCorrect ? '✅ إجابة صحيحة وممتازة!' : '❌ إجابة غير دقيقة!'}
        </div>
        <div>${q.explanation || 'تم تسجيل إجابتك، راجع المفاهيم المرتبطة بالسؤال.'}</div>
      `;
    }

    if (nextBtn) {
      nextBtn.style.display = "inline-flex";
      if (currentQuiz.currentIndex === currentQuiz.questions.length - 1) {
        nextBtn.innerText = "عرض النتيجة والتقرير 🏁";
      } else {
        nextBtn.innerText = "السؤال التالي ⬅️";
      }
    }
  }

  function nextQuestion() {
    currentQuiz.currentIndex++;
    if (currentQuiz.currentIndex < currentQuiz.questions.length) {
      renderCurrentQuestion();
    } else {
      finishQuiz(false);
    }
    if (window.CyberAudio) CyberAudio.click();
  }

  function finishQuiz(timedOut) {
    clearInterval(currentQuiz.timerInterval);
    const progressBar = document.getElementById("runnerProgressBar");
    if (progressBar) progressBar.style.width = "100%";

    const total = currentQuiz.questions.length;
    const score = currentQuiz.score;
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 60;

    let earnedXP = 0;
    if (passed) {
      earnedXP = currentQuiz.xpReward || 100;
      if (currentQuiz.challengeId) {
        CyberState.completeChallenge(currentQuiz.challengeId, earnedXP);
      } else {
        CyberState.addXP(earnedXP);
      }
    }

    // Record in history
    CyberState.recordHistory({
      title: currentQuiz.title,
      type: currentQuiz.type === "pre-test" ? "اختبار قبلي" : (currentQuiz.type === "final" ? "اختبار نهائي" : "تحدي سيبراني"),
      score: `${percentage}% (${score}/${total})`,
      date: new Date().toLocaleDateString('ar-EG')
    });

    const stepEl = document.getElementById("runnerStepIndicator");
    const qTextEl = document.getElementById("runnerQuestionText");
    const optionsContainer = document.getElementById("runnerOptionsContainer");
    const explanationEl = document.getElementById("runnerExplanation");
    const nextBtn = document.getElementById("runnerNextBtn");

    if (stepEl) stepEl.innerText = "تقرير النتيجة والتقييم النهائي";
    if (qTextEl) {
      qTextEl.innerHTML = `
        <div style="text-align:center; padding:1.5rem 0;">
          <div style="font-size:3.5rem; margin-bottom:0.75rem;">${passed ? '🏆' : '⚠️'}</div>
          <h3 style="font-size:1.4rem; font-weight:800; color:#0f172a; margin-bottom:0.5rem;">
            ${passed ? 'مبارك! اجتزت التقييم بنجاح واقتدار' : 'انتهى التقييم - فرصة طيبة للمراجعة والتطوير'}
          </h3>
          <div style="font-size:2.2rem; font-weight:900; color:${passed ? '#059669' : '#d97706'}; font-family:var(--font-mono); margin-bottom:0.5rem;">
            ${percentage}%
          </div>
          <p style="color:#475569; font-size:0.95rem;">
            لقد أجبت بشكل صحيح على <strong>${score}</strong> من إجمالي <strong>${total}</strong> أسئلة.
            ${passed ? `<br><span style="color:#2563eb; font-weight:800;">⭐ تم منحك +${earnedXP} نقطة خبرة (XP)!</span>` : '<br>راجع محتوى الوحدات وأعد المحاولة لرفع رتبتك.'}
          </p>
        </div>
      `;
    }

    if (optionsContainer) optionsContainer.innerHTML = "";
    if (explanationEl) explanationEl.style.display = "none";

    if (nextBtn) {
      nextBtn.style.display = "inline-flex";
      nextBtn.innerText = "إغلاق نافذة التقييم ✓";
      nextBtn.onclick = function() {
        closeModal();
      };
    }

    if (passed) {
      if (window.CyberApp && CyberApp.triggerConfetti) CyberApp.triggerConfetti();
      if (window.CyberAudio) CyberAudio.badge();
    }

    renderChallengesGrid();
  }

  function closeModal() {
    clearInterval(currentQuiz ? currentQuiz.timerInterval : null);
    const modal = document.getElementById("challengeModal");
    if (modal) modal.classList.remove("active");
  }

  return {
    init: init,
    renderChallengesGrid: renderChallengesGrid,
    startChallenge: function(challengeId) {
      const ch = CHALLENGES_DATA.find(c => c.id === challengeId);
      if (!ch) return;
      startQuiz({
        title: ch.title,
        questions: ch.questions,
        timeLimitSeconds: ch.timeLimitSeconds,
        type: "challenge",
        challengeId: ch.id,
        xpReward: ch.xpReward
      });
    },
    startPreTest: function() {
      startQuiz({
        title: "الاختبار القبلي لتشخيص الكفاءة السيبرانية (Pre-Assessment)",
        questions: PRE_TEST_QUESTIONS,
        timeLimitSeconds: 180,
        type: "pre-test",
        xpReward: 80
      });
    },
    startFinalExam: function() {
      // Merge with custom teacher questions if any
      const customQ = CyberState.getCustomQuestions().filter(q => q.unitId === "final");
      const allQ = [...FINAL_EXAM_QUESTIONS, ...customQ];

      startQuiz({
        title: "الاختبار النهائي الشامل لكفاءة الأمن السيبراني (Post-Assessment)",
        questions: allQ,
        timeLimitSeconds: 300,
        type: "final",
        xpReward: 200
      });
    },
    handleAnswer: handleAnswer,
    nextQuestion: nextQuestion,
    closeModal: closeModal
  };
})();
