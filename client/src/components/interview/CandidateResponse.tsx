type CandidateResponseProps = {
  transcript: string
}

function CandidateResponse({ transcript }: CandidateResponseProps) {
  return (
    <section className="response-panel" aria-live="polite">
      <h2>Candidate Response</h2>
      <p>
        {transcript || 'Your answer will appear here as you speak into the microphone.'}
      </p>
    </section>
  )
}

export default CandidateResponse
