const variants = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  blue: 'bg-blue-100 text-blue-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  gray: 'bg-gray-100 text-gray-700',
};

const statusMap = {
  ACTIVE: 'green',
  CLOSED: 'red',
  PAID_OFF: 'green',
  OVERDUE: 'red',
  PENDING: 'yellow',
  APPROVED: 'blue',
  REJECTED: 'red',
  PAID: 'green',
  UNPAID: 'gray',
};

export default function Badge({ status, variant, children }) {
  const resolvedVariant = variant || statusMap[status] || 'gray';
  const label = children || status;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[resolvedVariant]}`}>
      {label}
    </span>
  );
}
