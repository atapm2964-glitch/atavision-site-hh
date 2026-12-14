import { Component, type ErrorInfo, type ReactNode } from "react";
import { tr } from "../utils/i18n";
import ErrorTelevision from "./ErrorTelevision";

type ErrorBoundaryProps = { children: ReactNode };
type ErrorBoundaryState = { hasError: boolean };

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep failures local; the site has no remote error-reporting service.
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-5 px-6 text-center" role="alert" aria-live="assertive">
          <h1 className="text-3xl font-black">{tr("نمایش صفحه با مشکل روبه‌رو شد", "The page could not be displayed")}</h1>
          <ErrorTelevision kind="application" />
          <p className="muted leading-8">{tr("خطایی پیش آمد. صفحه را دوباره بارگذاری کن؛ اگر مشکل ادامه داشت، فایل HTML را دوباره دریافت کن.", "An error occurred. Reload the page; if the problem continues, download the HTML file again.")}</p>
          <button type="button" onClick={() => window.location.reload()} className="btn-primary rounded-xl px-6 py-3 font-bold">
            {tr("بارگذاری دوباره", "Reload page")}
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
