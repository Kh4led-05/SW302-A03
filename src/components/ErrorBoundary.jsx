import { Component } from "react";
import { clearTrip } from "../services/storage.js";
import ConfirmDialog from "./ConfirmDialog.jsx";

export default class ErrorBoundary extends Component {
  state = { error: null, confirmingReset: false };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Workspace crashed:", error, info.componentStack);
  }

  retry = () => {
    this.setState({ error: null });
  };

  reset = () => {
    clearTrip();
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div
        role="alert"
        className="mx-auto my-16 max-w-md rounded-2xl border border-line bg-card p-8 text-center shadow-sm"
      >
        <h1 className="font-display text-2xl font-semibold text-accent">
          Something went wrong
        </h1>
        <p className="mt-2 text-ink/75">
          The planner hit an unexpected error. Your saved trip is still on this
          device. Try again, or reset it if the problem keeps coming back.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={this.retry}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => this.setState({ confirmingReset: true })}
            className="rounded-lg border border-accent px-4 py-2 text-sm font-medium text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Reset saved trip
          </button>
        </div>
        {this.state.confirmingReset && (
          <ConfirmDialog
            title="Reset saved trip?"
            message="All days and activities saved on this device will be deleted."
            confirmLabel="Reset"
            onConfirm={this.reset}
            onCancel={() => this.setState({ confirmingReset: false })}
          />
        )}
      </div>
    );
  }
}
