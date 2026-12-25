import { CheckOutlined } from '@ant-design/icons'

type OptionCardProps = Omit<React.ComponentProps<'input'>, 'type'> & {
  type: 'radio' | 'checkbox';
  label: string;
  description?: string;
  icon?: React.ReactNode;
};

// O input continua na página, só escondido, para o teclado e os leitores de tela.
export const OptionCard: React.FC<OptionCardProps> = ({ label, description, icon, ...inputProps }) => (
  <label className="option">
    <input {...inputProps} className="sr-only" />
    <span className="flex items-center gap-2 font-medium">
      {icon}
      {label}
    </span>
    {description && (
      <span className="block text-sm text-gray-600 dark:text-gray-400">{description}</span>
    )}
    <span aria-hidden className="option-mark"><CheckOutlined /></span>
  </label>
)
