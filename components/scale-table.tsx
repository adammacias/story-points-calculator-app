import { STATUS_COLORS } from '@/components/status-colors'
import { Estimate, Scale, getMatrix, getStatus } from '@/lib/estimate'
import { Dictionary } from '@/lib/i18n'

type ScaleTableProps = {
  estimates: Estimate[];
  scale: Scale;
  messages: Dictionary;
  // Um texto curto embaixo dos pontos, como as iniciais de quem votou ali.
  getNote?: (estimate: Estimate) => string;
};

export const ScaleTable: React.FC<ScaleTableProps> = ({ estimates, scale, messages, getNote }) => (
  <table className="scale-table">
    <caption className="sr-only">{messages.scaleTitle}</caption>
    <thead>
      <tr>
        <th scope="col" className="text-left">
          {messages.uncertainty} ↓<br />{messages.complexity} →
        </th>
        {messages.levels.map((level, complexity) => (
          <th
            key={level}
            scope="col"
            className={estimates.some((estimate) => estimate.complexity === complexity) ? 'scale-current-header' : ''}
          >
            <span className="scale-column-label">{level}</span>
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {getMatrix(scale).map((row, uncertainty) => (
        <tr key={messages.levels[uncertainty]}>
          <th
            scope="row"
            className={`text-left ${estimates.some((estimate) => estimate.uncertainty === uncertainty) ? 'scale-current-header' : ''}`}
          >
            {messages.levels[uncertainty]}
          </th>
          {row.map((points, complexity) => {
            const isCurrent = estimates.some((estimate) =>
              estimate.uncertainty === uncertainty && estimate.complexity === complexity)
            const note = getNote?.({ uncertainty, complexity })

            return (
              <td
                key={messages.levels[complexity]}
                aria-current={isCurrent || undefined}
                className={`scale-cell ${STATUS_COLORS[getStatus({ uncertainty, complexity })]}`}
              >
                {points.toLocaleString(messages.htmlLang)}
                {note && <span className="scale-note">{note}</span>}
              </td>
            )
          })}
        </tr>
      ))}
    </tbody>
  </table>
)
