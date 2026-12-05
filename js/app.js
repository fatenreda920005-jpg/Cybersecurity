/**
 * CyberSafe Platform - Main Application Controller & View Router
 */

const CyberApp = (function() {
  let currentView = "home";

  function init() {
    setupRouter();
    setupLiveClock();
    setupAudioToggle();
    setupAuthModal();
    setupCommonButtons();

    // Initialize subsystems
    if (window.CyberModules) CyberModules.init();
    if (window.CyberChallenges) CyberChallenges.init();
    if (window.CyberDashboard) CyberDashboard.init();
    if (window.CyberTeacher) CyberTeacher.init();

    // Handle initial hash
    const initialHash = window.location.hash.replace("#", "") || "home";
    navigateTo(initialHash, false);

    console.log("🛡️ CyberSafe Light Edition Initialized Successfully.");
  }

  function setupRouter() {
    window.addEventListener("hashchange", function() {
      const hash = window.location.hash.replace("#", "") || "home";
      navigateTo(hash, false);
    });

    document.querySelectorAll("[data-nav-view]").forEach(el => {
      el.addEventListener("click", function(e) {
        e.preventDefault();
        const targetView = this.getAttribute("data-nav-view");
        navigateTo(targetView, true);
      });
    });
  }

  function navigateTo(viewId, updateHash = true) {
    const targetSection = document.getElementById(`view-${viewId}`);
    if (!targetSection) {
      viewId = "home";
    }

    currentView = viewId;
    if (updateHash) {
      window.location.hash = `#${viewId}`;
    }

    // Hide all view sections
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.remove("active");
    });

    const menu = document.getElementById("mainNavMenu");
    if (menu) menu.classList.remove("mobile-open");

    // Show target section
    const activeSection = document.getElementById(`view-${viewId}`);
    if (activeSection) {
      activeSection.classList.add("active");
    }

    // Update active state on all nav links
    document.querySelectorAll("[data-nav-view]").forEach(link => {
      if (link.getAttribute("data-nav-view") === viewId) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });

    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (window.CyberAudio) CyberAudio.click();
  }

  function setupLiveClock() {
    const clockEl = document.getElementById("socLiveTime");
    function updateClock() {
      if (!clockEl) return;
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ar-EG', { hour12: false }) + " UTC+3";
      clockEl.innerText = timeStr;
    }
    updateClock();
    setInterval(updateClock, 1000);
  }

  function setupAudioToggle() {
    const btn = document.getElementById("audioToggleBtn");
    if (!btn) return;

    btn.addEventListener("click", function() {
      const isMuted = CyberAudio.toggleMute();
      btn.innerText = isMuted ? "🔇" : "🔊";
      showToast(isMuted ? "تم كتم المؤثرات الصوتية" : "تم تشغيل المؤثرات الصوتية", "info");
      if (!isMuted) CyberAudio.click();
    });
  }

  function setupAuthModal() {
    const authModal = document.getElementById("authModal");
    const closeBtn = document.getElementById("closeAuthModal");
    const loginBtn = document.getElementById("headerLoginBtn");
    const logoutBtn = document.getElementById("headerLogoutBtn");
    const quickProfile = document.getElementById("headerQuickProfile");

    const tabLogin = document.getElementById("tabLoginBtn");
    const tabReg = document.getElementById("tabRegisterBtn");
    const loginForm = document.getElementById("authLoginForm");
    const regForm = document.getElementById("authRegisterForm");

    if (quickProfile) {
      quickProfile.addEventListener("click", () => navigateTo("dashboard"));
    }

    if (loginBtn) {
      loginBtn.addEventListener("click", () => {
        if (authModal) authModal.classList.add("active");
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if (authModal) authModal.classList.remove("active");
      });
    }

    if (tabLogin && tabReg && loginForm && regForm) {
      tabLogin.addEventListener("click", () => {
        tabLogin.classList.add("active");
        tabReg.classList.remove("active");
        loginForm.style.display = "block";
        regForm.style.display = "none";
      });

      tabReg.addEventListener("click", () => {
        tabReg.classList.add("active");
        tabLogin.classList.remove("active");
        loginForm.style.display = "none";
        regForm.style.display = "block";
      });
    }

    // Demo Switchers
    const demoStudent = document.getElementById("demoStudentBtn");
    const demoDefault = document.getElementById("demoDefaultStudentBtn");
    const demoTeacher = document.getElementById("demoTeacherBtn");

    if (demoStudent) {
      demoStudent.addEventListener("click", () => {
        CyberState.setUser({
          name: "نورة القحطاني",
          avatar: "👩‍💻",
          role: "student",
          email: "noura@cybersafe.edu",
          xp: 620,
          completedModules: ["m1", "m2", "m3", "m4"],
          completedChallenges: ["ch1", "ch2", "ch3", "ch4", "ch5"],
          earnedBadges: ["badge-first-step", "badge-shield-master", "badge-phish-hunter", "badge-soc-commander", "badge-resilience-hero", "badge-cyber-champion"],
          quizHistory: [
            { title: "الاختبار النهائي الشامل", type: "اختبار نهائي", score: "96%", date: "اليوم" },
            { title: "تحدي فرز التنبيهات", type: "تحدي سيبراني", score: "100%", date: "أمس" }
          ]
        });
        if (authModal) authModal.classList.remove("active");
        showToast("مرحباً بك يا نورة! تم تحميل حساب الطالب المتميز.", "success");
      });
    }

    if (demoDefault) {
      demoDefault.addEventListener("click", () => {
        CyberState.setUser({
          name: "طالب الأمن السيبراني",
          avatar: "👨‍💻",
          role: "student",
          email: "student@cybersafe.edu",
          xp: 80,
          completedModules: ["m1"],
          completedChallenges: [],
          earnedBadges: ["badge-first-step"],
          quizHistory: []
        });
        if (authModal) authModal.classList.remove("active");
        showToast("تم الدخول بحساب الطالب المتدرب الافتراضي.", "info");
      });
    }

    if (demoTeacher) {
      demoTeacher.addEventListener("click", () => {
        CyberState.setUser({
          name: "د. أستاذ تكنولوجيا التعليم",
          avatar: "👨‍🏫",
          role: "teacher",
          email: "supervisor@cybersafe.edu",
          xp: 999,
          completedModules: ["m1", "m2", "m3", "m4"],
          completedChallenges: ["ch1", "ch2", "ch3", "ch4", "ch5"],
          earnedBadges: ["badge-first-step", "badge-shield-master", "badge-phish-hunter", "badge-soc-commander", "badge-resilience-hero", "badge-cyber-champion"],
          quizHistory: []
        });
        if (authModal) authModal.classList.remove("active");
        navigateTo("teacher");
        showToast("مرحباً بك يا دكتور! تم الانتقال إلى لوحة تحكم المعلم.", "success");
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        showToast("تم تسجيل الخروج بنجاح.", "info");
      });
    }
  }

  function setupCommonButtons() {
    const heroStart = document.getElementById("heroStartLearningBtn");
    const heroExplore = document.getElementById("heroExploreChallengesBtn");
    const startPretest = document.getElementById("startPretestFromBanner");
    const homeContinue = document.getElementById("homeContinueLearningBtn");
    const resetProgressBtn = document.getElementById("resetProgressBtn");
    const closeChallenge = document.getElementById("closeChallengeModal");
    const runnerNextBtn = document.getElementById("runnerNextBtn");

    if (heroStart) {
      heroStart.addEventListener("click", () => navigateTo("modules"));
    }

    if (heroExplore) {
      heroExplore.addEventListener("click", () => navigateTo("challenges"));
    }

    if (startPretest) {
      startPretest.addEventListener("click", () => {
        if (window.CyberChallenges) CyberChallenges.startPreTest();
      });
    }

    if (homeContinue) {
      homeContinue.addEventListener("click", () => navigateTo("modules"));
    }

    if (closeChallenge) {
      closeChallenge.addEventListener("click", () => {
        if (window.CyberChallenges) CyberChallenges.closeModal();
      });
    }

    if (runnerNextBtn) {
      runnerNextBtn.addEventListener("click", () => {
        if (window.CyberChallenges) CyberChallenges.nextQuestion();
      });
    }

    if (resetProgressBtn) {
      resetProgressBtn.addEventListener("click", () => {
        if (confirm("هل أنت متأكد من رغبتك في إعادة ضبط تقدمك الأكاديمي للصفر لأغراض التجربة؟")) {
          CyberState.resetProgress();
          showToast("تمت إعادة ضبط التقدم بنجاح.", "warning");
        }
      });
    }

    const mobileToggle = document.getElementById("mobileToggleBtn");
    if (mobileToggle) {
      mobileToggle.addEventListener("click", function() {
        const menu = document.getElementById("mainNavMenu");
        if (menu) menu.classList.toggle("mobile-open");
      });
    }
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast-item toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${type === 'success' ? '✅' : (type === 'warning' ? '⚠️' : 'ℹ️')}</span>
      <span class="toast-text">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("show");
    }, 10);

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        if (container.contains(toast)) container.removeChild(toast);
      }, 300);
    }, 4000);
  }

  function triggerConfetti() {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const colors = ["#2563eb", "#0d9488", "#d97706", "#10b981", "#ef4444", "#8b5cf6", "#fbbf24"];

    for (let i = 0; i < 90; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * 90,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 10,
        tiltAngleInc: Math.random() * 0.07 + 0.05,
        tiltAngle: 0
      });
    }

    let animationId;
    let frames = 0;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.tiltAngle += p.tiltAngleInc;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
        p.x += Math.sin(p.d);
        p.tilt = Math.sin(p.tiltAngle - frames / 3) * 15;

        ctx.beginPath();
        ctx.lineWidth = p.r / 2;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
        ctx.stroke();
      });

      frames++;
      if (frames < 140) {
        animationId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cancelAnimationFrame(animationId);
      }
    }

    draw();
  }

  return {
    init: init,
    navigateTo: navigateTo,
    showToast: showToast,
    triggerConfetti: triggerConfetti
  };
})();

// Boot on DOM Ready
document.addEventListener("DOMContentLoaded", function() {
  CyberApp.init();
});
