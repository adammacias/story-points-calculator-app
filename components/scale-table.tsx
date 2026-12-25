import { STATUS_COLORS } from '@/components/status-colors'
import { Estimate, MATRIX, getStatus } from '@/lib/estimate'
import { Dictionary } from '@/lib/i18n'

type ScaleTableProps = {
  estimate: Estimate;
  messages: Dictionary;
};

export const ScaleTable: React.FC<ScaleTableProps> = ({ estimate, messages }) => (
  <table className="scale-table">
    <caption className="mb-3 text-lg font-medium">{messages.scaleTitle}</caption>
    <thead>
      <tr>
        <th scope="col" className="text-left">
          {messages.uncertainty} ↓<br />{messages.complexity} →
        </th>
        {messages.levels.map((level, complexity) => (
          <th
            key={level}
            scope="col"
            className={complexity === estimate.complexity ? 'scale-current-header' : ''}
          >
            <span className="scale-column-label">{level}</span>
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {MATRIX.map((row, uncertainty) => (
        <tr key={messages.levels[uncertainty]}>
          <th
            scope="row"
            className={`text-left ${uncertainty === estimate.uncertainty ? 'scale-current-header' : ''}`}
          >
            {messages.levels[uncertainty]}
          </th>
          {row.map((points, complexity) => {
            const isCurrent = uncertainty === estimate.uncertainty && complexity === estimate.complexity

            return (
              <td
                key={messages.levels[complexity]}
                aria-current={isCurrent || undefined}
                className={`scale-cell ${STATUS_COLORS[getStatus({ uncertainty, complexity })]}`}
              >
                {points}
              </td>
            )
          })}
        </tr>
      ))}
    </tbody>
  </table>
)
