import { START_OVERLAY_COPY } from '../../data/soundscapeConfig';

export default function StartOverlay({ visible, buttonLabel, error, disabled, onStart }) {
  return (
    <div id="start-overlay" className={visible ? '' : 'fade-out'}>
      <h1 className="mb-4 text-4xl font-light tracking-widest text-slate-700">{START_OVERLAY_COPY.title}</h1>
      <p className="mb-8 max-w-md px-4 text-center font-light leading-relaxed text-slate-500">
        {START_OVERLAY_COPY.description[0]}
        <br />
        <b>{START_OVERLAY_COPY.description[1]}</b>
        <br />
        <b>{START_OVERLAY_COPY.description[2]}</b>
        <br />
        {START_OVERLAY_COPY.description[3]}
      </p>
      <button
        id="start-btn"
        type="button"
        onClick={onStart}
        disabled={disabled}
        className="rounded-full bg-slate-200 px-8 py-3 font-medium tracking-wide text-slate-700 transition-colors hover:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {buttonLabel}
      </button>
      {error ? <div className="mt-4 text-sm text-red-500">{error}</div> : null}
    </div>
  );
}