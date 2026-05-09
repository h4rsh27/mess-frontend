import { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function QrScannerModal({ isOpen, onClose, onScanSuccess }) {
  useEffect(() => {
    if (!isOpen) return;

    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, (err) => {
      // Ignore errors (often just "no QR found in frame")
    });

    return () => {
      scanner.clear().catch(error => {
        console.error("Failed to clear scanner. ", error);
      });
    };
  }, [isOpen, onScanSuccess]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 450 }}>
        <div className="modal-header">
          <h3 className="modal-title">Scan Meal QR 📸</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Point your camera at the QR code displayed at the mess counter.
          </p>
          <div id="reader" style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }}></div>
          <button className="btn btn-outline" style={{ marginTop: 20, width: '100%' }} onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
