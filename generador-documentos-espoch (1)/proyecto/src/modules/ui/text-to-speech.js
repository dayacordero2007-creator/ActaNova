/* src/modules/ui/text-to-speech.js — Lectura en voz alta de la vista previa (Web Speech API, sin servicios externos).
 * Se inicializa desde src/app.js (App.init) y se expone como window.TextToSpeech. */
(function (global) {
  'use strict';
  const TextToSpeech = {
      utterance: null,
      init() {
          const btnSpeak = document.getElementById('btnSpeak');
          const btnPause = document.getElementById('btnPauseSpeak');
          const btnStop = document.getElementById('btnStopSpeak');
          if (btnSpeak) btnSpeak.addEventListener('click', () => this.speak());
          if (btnPause) btnPause.addEventListener('click', () => this.pauseResume());
          if (btnStop) btnStop.addEventListener('click', () => this.stop());
      },
      speak() {
          if (!window.speechSynthesis) { window.App.toast('Tu navegador no soporta lectura en voz alta.', 'error'); return; }
          const bodyText = document.getElementById('docBodyContent')?.innerText || '';
          const title = document.getElementById('docMainTitle')?.innerText || '';
          const header = document.getElementById('docHeaderCarrera')?.innerText || '';
          const fullText = `${header}. ${title}. ${bodyText}`;
          if (!fullText.trim()) { window.App.toast('No hay contenido para leer.', 'warning'); return; }
          window.speechSynthesis.cancel();
          this.utterance = new SpeechSynthesisUtterance(fullText);
          this.utterance.lang = window.App.state.lang === 'en' ? 'en-US' : 'es-ES';
          this.utterance.rate = 0.95;
          this.utterance.pitch = 1;
          this.utterance.onend = () => this.resetUI();
          this.utterance.onerror = () => this.resetUI();
          window.speechSynthesis.speak(this.utterance);
          const btnSpeak = document.getElementById('btnSpeak');
          const btnPause = document.getElementById('btnPauseSpeak');
          const btnStop = document.getElementById('btnStopSpeak');
          if (btnSpeak) btnSpeak.classList.add('hidden');
          if (btnPause) btnPause.classList.remove('hidden');
          if (btnStop) btnStop.classList.remove('hidden');
          window.App.toast('🔊 Leyendo documento...', 'info');
      },
      pauseResume() {
          if (window.speechSynthesis.speaking) {
              if (window.speechSynthesis.paused) {
                  window.speechSynthesis.resume();
                  const btn = document.getElementById('btnPauseSpeak');
                  if (btn) btn.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i>';
              } else {
                  window.speechSynthesis.pause();
                  const btn = document.getElementById('btnPauseSpeak');
                  if (btn) btn.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i>';
              }
          }
      },
      stop() {
          window.speechSynthesis.cancel();
          this.resetUI();
      },
      resetUI() {
          const btnSpeak = document.getElementById('btnSpeak');
          const btnPause = document.getElementById('btnPauseSpeak');
          const btnStop = document.getElementById('btnStopSpeak');
          if (btnSpeak) btnSpeak.classList.remove('hidden');
          if (btnPause) { btnPause.classList.add('hidden'); btnPause.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i>'; }
          if (btnStop) btnStop.classList.add('hidden');
      }
  };

  global.TextToSpeech = TextToSpeech;
})(window);
