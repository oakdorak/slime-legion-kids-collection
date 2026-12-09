(function () {
  function cap() {
    try {
      return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
    } catch (e) { return null; }
  }
  var needsPolyfill = (typeof window.speechSynthesis === "undefined");
  if (!needsPolyfill) {
    try { window.speechSynthesis.getVoices(); } catch (e) { needsPolyfill = true; }
  }
  if (needsPolyfill) {
    window.speechSynthesis = {
      getVoices: function () { return []; },
      speak: function (u) {
        var c = cap();
        if (c) {
          c.speak({
            text: (u && u.text) || "",
            lang: (u && u.lang) || "es-MX",
            rate: (u && u.rate != null) ? u.rate : 0.9,
            pitch: (u && u.pitch != null) ? u.pitch : 1.0,
            volume: (u && u.volume != null) ? u.volume : 1.0,
            queueStrategy: 0
          }).catch(function () {});
        }
      },
      cancel: function () { var c = cap(); if (c) { c.stop().catch(function () {}); } },
      pause: function () {},
      resume: function () {},
      get speaking() { return false; }
    };
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text || "";
      this.lang = "es-MX";
      this.rate = 0.9;
      this.pitch = 1.0;
      this.volume = 1.0;
    };
  }
  window.NeuTroTTS = {
    speak: function (text, opts) {
      opts = opts || {};
      var c = cap();
      if (c) {
        c.speak({
          text: text,
          lang: opts.lang || "es-MX",
          rate: opts.rate || 0.9,
          pitch: opts.pitch || 1.0,
          volume: 1.0,
          queueStrategy: 0
        }).catch(function () {});
        return;
      }
      try {
        if (typeof window.speechSynthesis === "undefined") return;
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = opts.lang || "es-MX";
        u.rate = opts.rate || 0.9;
        u.pitch = opts.pitch || 1.0;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    },
    stop: function () {
      var c = cap();
      if (c) { c.stop().catch(function () {}); return; }
      try { if (typeof window.speechSynthesis !== "undefined") window.speechSynthesis.cancel(); } catch (e) {}
    }
  };
})();
