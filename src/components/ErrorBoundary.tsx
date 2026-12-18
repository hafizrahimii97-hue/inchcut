import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ralat tidak dijangka telah berlaku.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#2B1711] text-[#FFF9F0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#593626]/60 border border-[#C99460]/30 rounded-2xl p-8 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#FFF9F0] mb-3">
              Paparan Mengalami Gangguan Teknikal
            </h2>
            <p className="text-sm text-[#E9D6BC] mb-6 leading-relaxed">
              Sistem mengesan ralat semasa memproses permintaan anda. Sila muat semula halaman atau hubungi admin melalui WhatsApp 011-26077607.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-lg bg-[#C99460] text-[#2B1711] font-semibold text-sm hover:bg-[#d8a776] transition-colors"
            >
              Muat Semula Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
