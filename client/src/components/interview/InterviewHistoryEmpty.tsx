export function InterviewHistoryEmpty() {
    return (
      <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
        <h3 className="text-lg font-medium text-white">
          No interviews found
        </h3>
  
        <p className="mt-2 text-sm text-white/50">
          Your interview history will appear here.
        </p>
      </div>
    );
  }