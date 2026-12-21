/* src/modules/voice-recorder.js — Grabación y transcripción de voz (Web Speech API del navegador; sin servicios externos).
 * Compatible con Chrome, Edge y Safari. La transcripción se puede insertar en "Desarrollo" o "Referencias". */
(function (global) {
  'use strict';
  const toast = (msg, type) => global.App.toast(msg, type);

  const VoiceRecorder = {
    recognition: null,
    isRecording: false,
    finalTranscript: '',

    initRecorder() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            const btnStart = document.getElementById('btnStartRec');
            const btnStop = document.getElementById('btnStopRec');
            if (btnStart) { btnStart.disabled = true; btnStart.innerHTML = '<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> <span>No soportado</span>'; }
            if (btnStop) btnStop.disabled = true;
            const panel = document.getElementById('audioRecorderPanel');
            if (panel) {
                const warn = document.createElement('div');
                warn.className = 'text-[10px] text-red-700 bg-red-50 border border-red-200 rounded-lg p-2 mt-2';
                warn.innerHTML = '<i class="fa-solid fa-circle-xmark mr-1" aria-hidden="true"></i>Tu navegador no soporta Web Speech API. Usa Chrome, Edge o Safari.';
                panel.appendChild(warn);
            }
            return;
        }
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        rec.onstart = () => {
            this.isRecording = true;
            this.updateRecorderUI(true);
        };

        rec.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) this.finalTranscript += transcript + ' ';
                else interim += transcript;
            }
            const textarea = document.getElementById('liveTranscript');
            if (textarea) {
                textarea.value = (this.finalTranscript + interim).trim();
                textarea.scrollTop = textarea.scrollHeight;
            }
            const hasText = textarea.value.trim().length > 0;
            const b1 = document.getElementById('btnInsertToDesarrollo');
            const b2 = document.getElementById('btnInsertToReferencias');
            const b3 = document.getElementById('btnCopyTranscript');
            const b4 = document.getElementById('btnClearTranscript');
            if (b1) b1.disabled = !hasText;
            if (b2) b2.disabled = !hasText;
            if (b3) b3.classList.toggle('hidden', !hasText);
            if (b4) b4.classList.toggle('hidden', !hasText);
        };

        rec.onerror = (event) => {
            let msg = 'Error desconocido';
            if (event.error === 'no-speech') msg = 'No se detectó voz.';
            else if (event.error === 'audio-capture') msg = 'No se encontró micrófono.';
            else if (event.error === 'not-allowed') msg = 'Permiso de micrófono denegado.';
            else if (event.error === 'network') msg = 'Error de red.';
            toast(msg, 'error');
            this.stopRecording();
        };

        rec.onend = () => {
            if (this.isRecording) { try { rec.start(); } catch (e) { console.warn('[ESPOCH] Rec reinicio:', e); this.stopRecording(); } }
            else this.updateRecorderUI(false);
        };

        this.recognition = rec;
    },

    startRecording() {
        if (!this.recognition) { toast('Reconocimiento de voz no disponible.', 'error'); return; }
        const langSelect = document.getElementById('recLangSelect').value;
        if (langSelect === 'auto') {
            const userLang = navigator.language || 'es-ES';
            this.recognition.lang = userLang.startsWith('en') ? 'en-US' : 'es-ES';
        } else this.recognition.lang = langSelect;
        this.finalTranscript = document.getElementById('liveTranscript').value || '';
        try {
            this.recognition.start();
            toast('🎙️ Grabación iniciada.', 'success');
        } catch (e) { toast('No se pudo iniciar: ' + e.message, 'error'); }
    },

    stopRecording() {
        this.isRecording = false;
        if (this.recognition) { try { this.recognition.stop(); } catch (e) { console.warn('[ESPOCH] Stop rec:', e); } }
        this.updateRecorderUI(false);
        toast('⏹️ Grabación detenida.', 'info');
    },

    updateRecorderUI(recording) {
        const btnStart = document.getElementById('btnStartRec');
        const btnStop = document.getElementById('btnStopRec');
        const status = document.getElementById('recStatus');
        const label = document.getElementById('btnRecLabel');
        const badge = document.getElementById('recLangBadge');
        if (recording) {
            if (btnStart) btnStart.disabled = true;
            if (btnStop) btnStop.disabled = false;
            if (status) { status.classList.remove('hidden'); status.classList.add('flex'); }
            if (label) label.textContent = 'Grabando...';
            if (badge && this.recognition && this.recognition.lang) {
                badge.textContent = this.recognition.lang;
                badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300';
            }
        } else {
            if (btnStart) btnStart.disabled = false;
            if (btnStop) btnStop.disabled = true;
            if (status) { status.classList.add('hidden'); status.classList.remove('flex'); }
            if (label) label.textContent = 'Iniciar Grabación';
            if (badge) { badge.textContent = 'Auto ES/EN'; badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700'; }
        }
    },

    insertTranscriptTo(fieldId) {
        const transcript = document.getElementById('liveTranscript').value.trim();
        if (!transcript) { toast('No hay texto para insertar.', 'warning'); return; }
        const field = document.getElementById(fieldId);
        if (!field) return;
        if (field.value.trim() === '') field.value = transcript;
        else field.value = field.value.trim() + '\n\n' + transcript;
        global.App.renderDocument();
        const fieldName = fieldId === 'desarrollo' ? 'Desarrollo' : 'Referencias';
        toast(`✓ Transcripción insertada en ${fieldName}.`, 'success');
    },

    clearTranscript() {
        document.getElementById('liveTranscript').value = '';
        this.finalTranscript = '';
        document.getElementById('btnInsertToDesarrollo').disabled = true;
        document.getElementById('btnInsertToReferencias').disabled = true;
        document.getElementById('btnCopyTranscript').classList.add('hidden');
        document.getElementById('btnClearTranscript').classList.add('hidden');
        toast('Transcripción limpiada.', 'info');
    },

    async copyTranscript() {
        const transcript = document.getElementById('liveTranscript').value.trim();
        if (!transcript) return;
        try { await navigator.clipboard.writeText(transcript); toast('✓ Copiado al portapapeles.', 'success'); }
        catch (e) { toast('No se pudo copiar.', 'warning'); }
    },

    init() {
      this.initRecorder();
      const $ = (id) => document.getElementById(id);
      $('btnStartRec').addEventListener('click', () => this.startRecording());
      $('btnStopRec').addEventListener('click', () => this.stopRecording());
      $('btnInsertToDesarrollo').addEventListener('click', () => this.insertTranscriptTo('desarrollo'));
      $('btnInsertToReferencias').addEventListener('click', () => this.insertTranscriptTo('referenciasText'));
      $('btnClearTranscript').addEventListener('click', () => this.clearTranscript());
      $('btnCopyTranscript').addEventListener('click', () => this.copyTranscript());
    }
  };

  global.VoiceRecorder = VoiceRecorder;
})(window);
