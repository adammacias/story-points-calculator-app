import { Status } from '@/lib/estimate'

export const STATUS_COLORS: Record<Status, string> = {
  danger: 'bg-red-200 dark:bg-red-900',
  warning: 'bg-yellow-200 dark:bg-yellow-900',
  ok: 'bg-green-200 dark:bg-green-900',
}
