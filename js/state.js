/**
 * CyberSafe Platform - State Management & LocalStorage Persistence
 */

const CyberState = (function() {
  const STORAGE_KEY = "cybersafe_v3_state";
  const CUSTOM_QUESTIONS_KEY = "cybersafe_v3_custom_questions";

  const DEFAULT_USER = {
    name: "طالب الأمن السيبراني",
    avatar: "👨‍💻",
    role: "student",
    email: "student@cybersafe.edu",
    xp: 0,
    rank: "متدرب سيبراني مبتدئ",
    completedModules: [],
    completedChallenges: [],
    earnedBadges: [],
    quizHistory: []
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return Object.assign({}, DEFAULT_USER, JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Could not load state from localStorage", e);
    }
    return Object.assign({}, DEFAULT_USER);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Could not save state to localStorage", e);
    }
    notifyListeners();
  }

  const listeners = [];

  function notifyListeners() {
    listeners.forEach(fn => {
      try {
        fn(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  function calculateRank(xp) {
    if (xp >= 600) return "👑 خبير دفاع سيبراني معتمد";
    if (xp >= 400) return "🛡️ محقق أمني متقدم (SOC Analyst)";
    if (xp >= 250) return "⚡ حارس بيانات واعد";
    if (xp >= 100) return "🔍 متدرب سيبراني نشط";
    return "🌱 متدرب سيبراني مبتدئ";
  }

  function checkBadges() {
    const newlyEarned = [];
    BADGES_DATA.forEach(badge => {
      if (state.earnedBadges.includes(badge.id)) return;

      let earned = false;
      if (badge.reqType === "module" && state.completedModules.length >= badge.reqCount) {
        earned = true;
      } else if (badge.reqType === "module-specific" && state.completedModules.includes(badge.reqId)) {
        earned = true;
      } else if (badge.reqType === "challenge-specific" && state.completedChallenges.includes(badge.reqId)) {
        earned = true;
      } else if (badge.reqType === "all-complete" && state.completedModules.length >= 4) {
        earned = true;
      }

      if (earned) {
        state.earnedBadges.push(badge.id);
        newlyEarned.push(badge);
      }
    });

    if (newlyEarned.length > 0) {
      saveState();
      newlyEarned.forEach(b => {
        if (window.CyberApp && CyberApp.showToast) {
          CyberApp.showToast(`🎖️ وسام جديد: لقد نلت وسام "${b.title}"!`, "success");
        }
        if (window.CyberAudio) {
          CyberAudio.badge();
        }
      });
    }
  }

  return {
    get: function() {
      return state;
    },
    subscribe: function(fn) {
      listeners.push(fn);
      fn(state);
    },
    setName: function(name) {
      state.name = name.trim() || "طالب الأمن السيبراني";
      saveState();
    },
    setAvatar: function(avatar) {
      state.avatar = avatar;
      saveState();
    },
    setUser: function(userData) {
      state = Object.assign({}, DEFAULT_USER, userData);
      state.rank = calculateRank(state.xp);
      saveState();
    },
    addXP: function(amount) {
      const prevRank = state.rank;
      state.xp += amount;
      state.rank = calculateRank(state.xp);
      saveState();
      checkBadges();

      if (state.rank !== prevRank) {
        if (window.CyberApp && CyberApp.showToast) {
          CyberApp.showToast(`🎉 ترقية رتبة! أصبحت الآن: ${state.rank}`, "success");
        }
        if (window.CyberAudio) {
          CyberAudio.levelUp();
        }
      }
    },
    completeModule: function(moduleId, xp = 100) {
      if (!state.completedModules.includes(moduleId)) {
        state.completedModules.push(moduleId);
        this.addXP(xp);
      } else {
        saveState();
      }
      checkBadges();
    },
    completeChallenge: function(challengeId, xp = 120) {
      if (!state.completedChallenges.includes(challengeId)) {
        state.completedChallenges.push(challengeId);
        this.addXP(xp);
      } else {
        saveState();
      }
      checkBadges();
    },
    recordHistory: function(item) {
      // item = { title, type, score, date }
      state.quizHistory.unshift(item);
      if (state.quizHistory.length > 20) {
        state.quizHistory.pop();
      }
      saveState();
    },
    resetProgress: function() {
      state = Object.assign({}, DEFAULT_USER);
      saveState();
    },
    // Custom teacher questions
    getCustomQuestions: function() {
      try {
        const q = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
        return q ? JSON.parse(q) : [];
      } catch (e) {
        return [];
      }
    },
    addCustomQuestion: function(questionObj) {
      const list = this.getCustomQuestions();
      list.push(questionObj);
      try {
        localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(list));
      } catch (e) {
        console.error(e);
      }
    }
  };
})();
