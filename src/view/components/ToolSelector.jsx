import { Fragment } from 'react';
import { TOOL_OPTIONS } from '../../data/soundscapeConfig';

export default function ToolSelector({ currentTool, onSelect }) {
  return (
    <div className="glass-panel flex space-x-2 rounded-full p-2 shadow-sm mb-4">
      {TOOL_OPTIONS.map((tool) => {
        if (tool.hasDividerBefore) {
          return (
            <Fragment key={tool.id}>
              <div className="mx-1 h-6 w-px self-center bg-slate-300" />
              <button
                type="button"
                className={`tool-btn flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium focus:outline-none ${currentTool === tool.id ? 'active' : ''} ${tool.accentClass ?? ''}`}
                data-tool={tool.id}
                onClick={() => onSelect(tool.id)}
                title={tool.label}
              >
                <span>{tool.icon}</span>
                <span>{tool.label}</span>
              </button>
            </Fragment>
          );
        }

        return (
          <button
            key={tool.id}
            type="button"
            className={`tool-btn flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium focus:outline-none ${currentTool === tool.id ? 'active' : ''}`}
            data-tool={tool.id}
            onClick={() => onSelect(tool.id)}
          >
            <div className={`h-2 w-2 rounded-full ${tool.swatchClass}`} />
            <span>{tool.label}</span>
          </button>
        );
      })}
    </div>
  );
}