/* 音频能力层：语音合成（示范音）、语音识别（跟读评测）、录音回放 */
(function () {
  "use strict";

  var synth = window.speechSynthesis || null;
  var voiceCache = [];
  var current = null;

  function loadVoices() {
    if (!synth) return;
    voiceCache = synth.getVoices() || [];
  }
  if (synth) {
    loadVoices();
    if (typeof synth.onvoiceschanged !== "undefined") {
      synth.addEventListener("voiceschanged", loadVoices);
    }
  }

  function pickVoice(lang) {
    if (!voiceCache.length) loadVoices();
    var prefix = (lang || "en").slice(0, 2).toLowerCase();
    var exact = voiceCache.filter(function (v) { return v.lang && v.lang.toLowerCase().replace("_", "-") === lang.toLowerCase(); });
    if (exact.length) return exact[0];
    var loose = voiceCache.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(prefix) === 0; });
    return loose[0] || null;
  }

  var api = {
    enabled: true,
    supported: function () { return !!synth; },

    /** 朗读一段文本。opts: { rate, onstart, onend } */
    say: function (text, lang, opts) {
      opts = opts || {};
      if (!api.enabled || !synth || !text) {
        if (opts.onend) setTimeout(opts.onend, 240);
        return null;
      }
      try { synth.cancel(); } catch (e) {}
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = lang || "en-US";
      var v = pickVoice(u.lang);
      if (v) u.voice = v;
      u.rate = opts.rate || 0.9;
      u.pitch = 1;
      u.onstart = function () { current = u; if (opts.onstart) opts.onstart(); };
      u.onend = function () { current = null; if (opts.onend) opts.onend(); };
      u.onerror = function () { current = null; if (opts.onend) opts.onend(); };
      current = u;
      synth.speak(u);
      return u;
    },

    stop: function () {
      if (!synth) return;
      try { synth.cancel(); } catch (e) {}
      current = null;
    },

    speaking: function () { return !!(synth && synth.speaking); },

    /* ---------- 语音识别 ---------- */
    recognitionSupported: function () {
      return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    },

    /**
     * 开始一次识别。返回 { stop() }。
     * handlers: { onresult(text, confidence), onend(), onerror(code) }
     */
    recognize: function (lang, handlers) {
      handlers = handlers || {};
      var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Ctor) {
        if (handlers.onerror) handlers.onerror("unsupported");
        return null;
      }
      var rec = new Ctor();
      rec.lang = lang || "en-US";
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      var done = false;
      var finalText = "";

      rec.onresult = function (ev) {
        var txt = "";
        for (var i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
        finalText = txt;
        if (handlers.onresult) handlers.onresult(txt, ev.results[0] ? ev.results[0][0].confidence : 0);
      };
      rec.onerror = function (ev) {
        done = true;
        if (handlers.onerror) handlers.onerror(ev.error || "error");
      };
      rec.onend = function () {
        done = true;
        if (handlers.onend) handlers.onend(finalText);
      };
      try { rec.start(); } catch (e) { if (handlers.onerror) handlers.onerror("start-failed"); }
      return {
        stop: function () { try { if (!done) rec.stop(); } catch (e) {} }
      };
    },

    /* ---------- 录音回放 ---------- */
    canRecord: function () {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    },

    /**
     * 录音。返回 Promise<{ stop(): Promise<Blob|null> }>
     */
    startRecording: function () {
      return new Promise(function (resolve, reject) {
        if (!api.canRecord()) return reject(new Error("unsupported"));
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          var chunks = [];
          var mr = new MediaRecorder(stream);
          mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          mr.onstop = function () {
            stream.getTracks().forEach(function (t) { t.stop(); });
          };
          try { mr.start(); } catch (e) { reject(e); }
          resolve({
            stop: function () {
              return new Promise(function (res) {
                if (mr.state === "inactive") return res(new Blob(chunks, { type: "audio/webm" }));
                mr.onstop = function () {
                  stream.getTracks().forEach(function (t) { t.stop(); });
                  res(new Blob(chunks, { type: mr.mimeType || "audio/webm" }));
                };
                try { mr.stop(); } catch (e) { res(null); }
              });
            }
          });
        }).catch(reject);
      });
    },

    playBlob: function (blob) {
      var url = URL.createObjectURL(blob);
      var a = new Audio(url);
      a.onended = function () { URL.revokeObjectURL(url); };
      a.play().catch(function () {});
      return a;
    }
  };

  LX.audio = api;
})();
