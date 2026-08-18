import React from 'react';
import Link from 'next/link';

export default function PaymentFailedPage() {
  return (
    <div className="w-full max-w-xl mx-auto px-container-margin-mobile md:px-container-margin-desktop py-16 flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-3xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mb-6 shadow-card">
        <span className="material-symbols-outlined text-4xl">error</span>
      </div>

      <span className="text-xs font-bold text-rose-600 uppercase tracking-widest bg-rose-50 px-3 py-1 rounded-full border border-rose-200 mb-2">
        Transaction Failed
      </span>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface font-heading">
        Payment Was Not Completed
      </h1>
      <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mt-2 leading-relaxed">
        Your card or mobile wallet transaction could not be verified by the banking network. No amount has been deducted.
      </p>

      <div className="w-full bg-surface-container-lowest p-6 rounded-3xl border border-outline-variant/30 shadow-card my-8 text-left text-xs text-on-surface-variant flex flex-col gap-2">
        <h4 className="font-bold text-on-surface">Common troubleshooting steps:</h4>
        <ul className="list-disc list-inside flex flex-col gap-1 text-outline">
          <li>Ensure internet/mobile banking is activated for online transactions.</li>
          <li>Check if your JazzCash / EasyPaisa wallet has sufficient PKR balance.</li>
          <li>Retry with an alternative payment method or choose "Pay at Gate".</li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <Link
          href="/explore"
          className="flex-1 bg-primary hover:bg-primary-container text-on-primary text-xs font-bold py-3.5 px-6 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <span>Try Again / Explore Events</span>
        </Link>
        <Link
          href="/home"
          className="flex-1 bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-bold py-3.5 px-6 rounded-2xl transition-all flex items-center justify-center gap-2"
        >
          <span>Return to Home</span>
        </Link>
      </div>
    </div>
  );
}
