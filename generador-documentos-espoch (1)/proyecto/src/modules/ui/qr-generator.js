/* src/modules/ui/qr-generator.js — Código QR de verificación (librería qrcodejs cargada bajo demanda desde jsDelivr).
 * Se inicializa desde src/app.js (App.init) y se expone como window.QRGenerator. */
(function (global) {
  'use strict';
  const QRGenerator = {
      lastContent: '',
      init() {
          this.update();
          document.addEventListener('input', () => this.update());
      },
      update() {
          const qrContainer = document.getElementById('qrcode');
          if (!qrContainer) return;
          const codigo = document.getElementById('actaCodigo')?.value || '';
          const tipoDoc = document.getElementById('tipoDocSelect')?.value || '';
          const carrera = document.getElementById('carreraSelect')?.value || '';
          const content = `ESPOCH|${tipoDoc}|${codigo}|${carrera}`;
          if (content === this.lastContent) return;
          this.lastContent = content;
          if (typeof QRCode === 'undefined') {
              this.loadQRCodeLib().then(() => this.generate(content));
          } else {
              this.generate(content);
          }
      },
      loadQRCodeLib() {
          return new Promise((resolve) => {
              if (document.getElementById('qrcode-lib')) { resolve(); return; }
              const script = document.createElement('script');
              script.id = 'qrcode-lib';
              script.src = 'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js';
              script.onload = resolve;
              script.onerror = () => { console.warn('[ESPOCH] No se pudo cargar QRCode lib'); resolve(); };
              document.head.appendChild(script);
          });
      },
      generate(content) {
          const qrContainer = document.getElementById('qrcode');
          if (!qrContainer || typeof QRCode === 'undefined') return;
          qrContainer.innerHTML = '';
          try {
              new QRCode(qrContainer, {
                  text: content,
                  width: 96,
                  height: 96,
                  colorDark: '#1e293b',
                  colorLight: '#ffffff',
                  correctLevel: QRCode.CorrectLevel.M
              });
          } catch (e) {
              console.warn('[ESPOCH] QR error:', e);
              qrContainer.innerHTML = '<i class="fa-solid fa-qrcode text-2xl text-slate-300" aria-hidden="true"></i>';
          }
      }
  };

  global.QRGenerator = QRGenerator;
})(window);
