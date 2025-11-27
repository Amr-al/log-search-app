
interface TailErrorMessageProps {
  error: string;
}

export function TailErrorMessage({ error }: TailErrorMessageProps) {
  return (
    <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
      <p className="font-medium">Error:</p>
      <p>{error}</p>
    </div>
  );
}
