interface VoiceOrbProps {
  listening: boolean
  level: number
}

export function VoiceOrb({ listening, level }: VoiceOrbProps) {
  const scale = listening ? 1 + level * 0.5 : 1

  return (
    <div
      className="relative grid aspect-square w-[min(44vw,250px)] place-items-center"
      aria-hidden="true"
    >
      <div
        className={`absolute inset-0 rounded-full blur-xl transition-opacity duration-200 ${listening
            ? 'opacity-70 bg-[radial-gradient(circle,rgba(125,211,192,0.22)_0%,rgba(129,140,248,0.16)_44%,transparent_74%)]'
            : 'opacity-50 bg-[radial-gradient(circle,rgba(155,142,201,0.22)_0%,rgba(125,211,192,0.12)_40%,transparent_72%)]'
          }`}
      />
      <div
        className={`h-[68%] w-[68%] rounded-full transition-transform duration-100 ease-linear ${listening
            ? 'shadow-[0_0_0_10px_rgba(125,211,192,0.1),0_0_36px_rgba(60,66,105,0.42),0_0_56px_rgba(125,211,192,0.12)]'
            : 'shadow-[0_0_0_8px_rgba(155,142,201,0.08),0_0_28px_rgba(60,66,105,0.35),0_0_48px_rgba(45,212,191,0.08)]'
          }`}
        style={{
          transform: `scale(${scale})`,
          background:
            'radial-gradient(circle at 32% 28%, #c8d9e6 0%, #6fc2b0 28%, #5c6499 56%, #3d4268 100%)',
        }}
      />
    </div>
  )
}