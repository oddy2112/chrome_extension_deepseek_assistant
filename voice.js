/* Dictation tab page (voice.html).
   Opened from the side panel when Chrome cannot surface the microphone
   prompt inside the panel itself. As a normal top-level extension tab,
   getUserMedia/SpeechRecognition CAN prompt here; the permission is the
   same persistent per-extension grant the panel then reuses. The final
   transcript is handed back to the panel via chrome.storage.session
   (key ds_dictation), which the panel listens for and clears. */
(function () {
  "use strict";

  var btn = document.getElementById("voiceBtn");
  var sendBtn = document.getElementById("sendBackBtn");
  var out = document.getElementById("voiceText");
  var statusEl = document.getElementById("voiceStatus");

  var recognition = null;
  var recording = false;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function setRecording(on) {
    recording = on;
    btn.classList.toggle("recording", on);
    btn.textContent = on ? "⏹ Stop — then send to panel" : "🎤 Talk";
  }

  function sendToPanel() {
    var text = out.value.trim();
    if (!text) {
      setStatus("Nothing to send yet — tap Talk and speak first.");
      return;
    }
    try {
      chrome.storage.session.set({ ds_dictation: text }, function () {
        setStatus("Sent to the DeepSeek panel — closing this tab…");
        setTimeout(function () { window.close(); }, 700);
      });
    } catch (e) {
      setStatus("Could not send the text back: " + (e && e.message ? e.message : e));
    }
  }

  async function toggleVoice() {
    if (recording && recognition) {
      try { recognition.stop(); } catch (e) { /* already stopped */ }
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setStatus("Speech recognition is not available in this browser.");
      return;
    }
    /* Explicit mic request first: this is what shows Chrome's prompt. */
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(function (track) { track.stop(); });
    } catch (e) {
      setStatus("Microphone permission was denied or blocked. Click Allow when Chrome asks, or allow this extension under chrome://settings/content/microphone, then try again.");
      return;
    }
    try {
      recognition = new SR();
      recognition.lang = "en-GB";
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;
      recognition.onresult = function (event) {
        var session = "";
        for (var i = 0; i < event.results.length; i++) session += event.results[i][0].transcript;
        out.value = session;
        if (session.trim()) sendBtn.hidden = false;
      };
      recognition.onerror = function (event) {
        setRecording(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setStatus("Microphone access is still blocked. Allow this extension under chrome://settings/content/microphone, then try again.");
        } else if (event.error === "no-speech") {
          setStatus("No speech detected — tap Talk and try again.");
        } else if (event.error !== "aborted") {
          setStatus("Dictation stopped (" + event.error + ").");
        }
      };
      recognition.onend = function () {
        var wasRecording = recording;
        setRecording(false);
        recognition = null;
        if (wasRecording && out.value.trim()) sendToPanel();
      };
      setRecording(true);
      recognition.start();
      setStatus("Listening… speak now, then tap Stop to send the text to the panel.");
      out.focus();
    } catch (e) {
      setRecording(false);
      setStatus("Could not start dictation: " + (e && e.message ? e.message : e));
    }
  }

  btn.addEventListener("click", function () { toggleVoice(); });
  sendBtn.addEventListener("click", sendToPanel);
})();
