import { useState } from 'react';

interface Props {
  open: boolean;
  amount: number;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function BankModal({ open, amount, loading = false, onClose, onConfirm }: Props) {
  const [imgErr, setImgErr] = useState(false);

  if (!open) return null;

  const qrUrl = `https://img.vietqr.io/image/MB-1296881268-compact2.png?amount=${amount}&accountName=Shoe%20Store`;

  return (
    <div className="co-modal-bg" onClick={onClose}>
      <div className="co-modal" onClick={(e) => e.stopPropagation()}>
        <div className="co-modal-head">
          <h3>CHUYỂN KHOẢN QR</h3>
          <button type="button" className="co-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="co-qr">
          {imgErr ? (
            <svg viewBox="0 0 100 100" fill="currentColor">
              <rect x="6" y="6" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="15" y="15" width="10" height="10" />
              <rect x="66" y="6" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="75" y="15" width="10" height="10" />
              <rect x="6" y="66" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="15" y="75" width="10" height="10" />
              <rect x="44" y="12" width="12" height="12" />
              <rect x="44" y="34" width="12" height="12" />
              <rect x="12" y="46" width="12" height="12" />
              <rect x="34" y="46" width="24" height="12" />
              <rect x="68" y="46" width="14" height="12" />
              <rect x="46" y="68" width="14" height="14" />
              <rect x="68" y="68" width="24" height="24" />
            </svg>
          ) : (
            <img src={qrUrl} alt="QR chuyển khoản" onError={() => setImgErr(true)} />
          )}
        </div>

        <div className="co-bank-info">
          <div className="co-row">
            <span>Chủ tài khoản</span>
            <strong>Shoe Store</strong>
          </div>
          <div className="co-row">
            <span>Ngân hàng</span>
            <strong>MB Bank</strong>
          </div>
          <div className="co-row">
            <span>Số tài khoản</span>
            <strong>129 688 1268</strong>
          </div>
          <div className="co-row" style={{ marginBottom: 0 }}>
            <span>Số tiền</span>
            <strong>{amount.toLocaleString('vi-VN')}đ</strong>
          </div>
        </div>

        <button type="button" className="co-btn" disabled={loading} onClick={onConfirm}>
          {loading ? 'ĐANG XÁC NHẬN...' : 'XÁC NHẬN THANH TOÁN'}
        </button>
      </div>
    </div>
  );
}
