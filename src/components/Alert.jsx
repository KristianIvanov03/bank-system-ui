const variants = {
  error: 'bg-red-50 border-red-200 text-red-800',
  success: 'bg-green-50 border-green-200 text-green-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

export default function Alert({ type = 'error', message, onClose }) {
  if (!message) return null;
  return (
    <div className={`flex items-start gap-3 rounded-lg border p-4 text-sm ${variants[type]}`}>
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="ml-auto text-lg leading-none opacity-60 hover:opacity-100">
          &times;
        </button>
      )}
    </div>
  );
}
