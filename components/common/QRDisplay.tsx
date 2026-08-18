'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/Button';

export interface QRDisplayProps {
  value: string;
  size?: number;
  title?: string;
  subtitle?: string;
  showDownload?: boolean;
}

export const QRDisplay: React.FC<QRDisplayProps> = ({
  value,
  size = 200,
  title,
  subtitle,
  showDownload = true,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 shadow-[0px_8px_32px_rgba(15,23,42,0.08)] max-w-sm mx-auto text-center">
      {title && <h4 className="font-bold text-base text-on-surface mb-1">{title}</h4>}
      {subtitle && <p className="text-xs text-on-surface-variant mb-4">{subtitle}</p>}

      {/* QR Container */}
      <div className="p-4 bg-white rounded-2xl border border-outline-variant/30 shadow-inner flex items-center justify-center mb-4">
        <QRCodeSVG
          value={value}
          size={size}
          level="H"
          includeMargin={true}
          fgColor="#191c1e"
        />
      </div>

      <div className="bg-surface-container px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-on-surface tracking-widest uppercase mb-4">
        {value}
      </div>

      <p className="text-[11px] text-outline mb-4">
        Show this QR code at the entrance gate for instant check-in.
      </p>

      {showDownload && (
        <div className="flex items-center gap-2 w-full">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={handlePrint}
            leftIcon={<span className="material-symbols-outlined text-base">print</span>}
          >
            Print Pass
          </Button>
        </div>
      )}
    </div>
  );
};
