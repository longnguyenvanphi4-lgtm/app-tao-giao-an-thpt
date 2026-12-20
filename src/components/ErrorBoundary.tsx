import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let message = 'Đã xảy ra sự cố không mong muốn khi hiển thị giao diện.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.operationType && parsed?.error) {
        message = `Lỗi đồng bộ dữ liệu (${parsed.operationType}): ${parsed.error}`;
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#141210] p-6 text-[#F5EFE8]">
        <div className="w-full max-w-md rounded-2xl border border-[#332C25] bg-[#1C1916] p-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F07C41]/15 text-[#F07C41]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-semibold">Không thể hiển thị trang</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#C7BEB3]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#F07C41] px-4 py-2.5 text-sm font-medium text-[#141210] transition-colors hover:bg-[#DE6B32]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Tải lại ứng dụng
          </button>
        </div>
      </div>
    );
  }
}
