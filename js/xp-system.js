/*
 * NeuroDivertidos — XP / Level / Step Gamification
 * Neurodivergent-friendly: no punishment for missed days,
 * rest days encouraged, forgiving streaks, step->XP->Levels.
 * Persists in localStorage. Integrates with RobbitGotchi pet state.
 */
(function () {
  "use strict";

  // ── Configuration ─────────────────────────────────────────────
  var STEPS_PER_XP = 100;          // 100 steps = 1 XP
  var XP_PER_LEVEL_BASE = 100;   // XP needed for level 2
  var LEVEL_GROWTH = 1.5;        // each level costs 1.5x the previous
  var DAILY_XP_CAP = 50;         // soft cap per day (prevents obsession)

  var STORAGE_KEY = "nd_xp_v1";

  // ── State ─────────────────────────────────────────────────────
  var state = {
    steps_total: 0,
    xp_total: 0,
    level: 1,
    xp_in_level: 0,
    xp_to_next: XP_PER_LEVEL_BASE,
    last_date: null,
    steps_today: 0,
    xp_today: 0,
    streak: 0,
    best_streak: 0,
    rest_days: 0,
    last_activity_date: null
  };

  // ── Persistence ───────────────────────────────────────────────
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        Object.keys(s).forEach(function (k) { state[k] = s[k]; });
      }
    } catch (e) { /* ignore corrupt storage */ }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* storage may be full / disabled */ }
  }

  // ── Helpers ───────────────────────────────────────────────────
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function xpForLevel(lvl) {
    return Math.floor(XP_PER_LEVEL_BASE * Math.pow(LEVEL_GROWTH, lvl - 1));
  }

  // ── New day reset ─────────────────────────────────────────────
  function maybeNewDay() {
    var today = todayKey();
    if (state.last_date && state.last_date !== today) {
      // day rolled over
      if (state.steps_today > 0) {
        state.streak += 1;
        if (state.streak > state.best_streak) state.best_streak = state.streak;
      } else {
        // rest day — not a penalty, just tracked
        state.rest_days += 1;
        // streak gently decays but never punishes
        if (state.streak > 0) state.streak = Math.max(0, state.streak - 0);
      }
      state.steps_today = 0;
      state.xp_today = 0;
    }
    state.last_date = today;
    save();
  }

  // ── Public API ────────────────────────────────────────────────
  var ND_XP = {
    // Log steps (called by step entry, games, or external tracker)
    addSteps: function (steps, source) {
      if (!steps || steps <= 0) return { xpGained: 0, leveledUp: false };
      maybeNewDay();
      var dailyRemaining = Math.max(0, DAILY_XP_CAP - state.xp_today);
      var rawXP = Math.floor(steps / STEPS_PER_XP);
      var xpGained = Math.min(rawXP, dailyRemaining);
      if (xpGained < 0) xpGained = 0;

      state.steps_total += steps;
      state.steps_today += steps;
      state.xp_total += xpGained;
      state.xp_today += xpGained;
      state.last_activity_date = todayKey();

      var leveledUp = false;
      while (state.xp_in_level + xpGained >= state.xp_to_next && xpGained > 0) {
        var overflow = (state.xp_in_level + xpGained) - state.xp_to_next;
        state.level += 1;
        state.xp_in_level = overflow;
        state.xp_to_next = xpForLevel(state.level);
        leveledUp = true;
        xpGained = 0; // overflow already counted in xp_in_level
      }
      if (!leveledUp) {
        state.xp_in_level += (state.xp_total - (state.xp_total - xpGained)) > 0 ? xpGained : 0;
        // recompute cleanly:
        state.xp_in_level = state.xp_total;
        for (var lv = 1; lv < state.level; lv++) state.xp_in_level -= xpForLevel(lv);
      }

      save();
      return { xpGained: xpGained, leveledUp: leveledUp, newLevel: state.level };
    },

    // Award bonus XP for completing a game (neurodivergent-friendly: small, fixed)
    awardGameXP: function (gameName) {
      var bonus = 5;
      var before = state.level;
      var result = ND_XP.addSteps(bonus * STEPS_PER_XP, "game:" + gameName);
      return { xpGained: result.xpGained, leveledUp: result.leveledUp, newLevel: state.level };
    },

    getState: function () { return JSON.parse(JSON.stringify(state)); },
    getProgressPct: function () {
      if (state.xp_to_next <= 0) return 100;
      return Math.min(100, Math.round((state.xp_in_level / state.xp_to_next) * 100));
    },
    reset: function () {
      state = { steps_total: 0, xp_total: 0, level: 1, xp_in_level: 0, xp_to_next: XP_PER_LEVEL_BASE, last_date: null, steps_today: 0, xp_today: 0, streak: 0, best_streak: 0, rest_days: 0, last_activity_date: null };
      save();
    }
  };

  load();
  maybeNewDay();

  window.ND_XP = ND_XP;
})();
