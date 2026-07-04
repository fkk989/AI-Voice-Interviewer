import { useEffect, useState } from 'react'

type UseMicLevelOptions = {
  active: boolean
}

export function useMicLevel({ active }: UseMicLevelOptions) {
  const [level, setLevel] = useState(0)

  useEffect(() => {
    if (!active) {
      return
    }

    let animationFrameId = 0
    let isMounted = true
    let audioContext: AudioContext | null = null
    let mediaStream: MediaStream | null = null

    const start = async () => {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
        audioContext = new AudioContext()
        const source = audioContext.createMediaStreamSource(mediaStream)
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 512
        analyser.smoothingTimeConstant = 0.8
        source.connect(analyser)

        const dataArray = new Uint8Array(analyser.frequencyBinCount)

        const updateLevel = () => {
          analyser.getByteTimeDomainData(dataArray)

          let sumSquares = 0
          for (let i = 0; i < dataArray.length; i += 1) {
            const centered = (dataArray[i] - 128) / 128
            sumSquares += centered * centered
          }

          const rms = Math.sqrt(sumSquares / dataArray.length)
          const normalized = Math.min(1, Math.max(0, rms * 4.5))

          if (isMounted) {
            setLevel((current) => current * 0.75 + normalized * 0.25)
            animationFrameId = requestAnimationFrame(updateLevel)
          }
        }

        animationFrameId = requestAnimationFrame(updateLevel)
      } catch {
        if (isMounted) {
          setLevel(0)
        }
      }
    }

    start()

    return () => {
      isMounted = false
      cancelAnimationFrame(animationFrameId)

      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop())
      }

      if (audioContext) {
        void audioContext.close()
      }
    }
  }, [active])

  return active ? level : 0
}
