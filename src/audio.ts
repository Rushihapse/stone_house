export function createSound() {
  const audio = new AudioContext()
  const volume = audio.createGain()
  volume.gain.value = 0
  volume.connect(audio.destination)
  let step = 0
  const beatLength = 60 / 112
  let next = audio.currentTime + 0.08
  function tone(time: number, frequency: number, length: number, level: number, type: OscillatorType, end = frequency) {
    const oscillator = audio.createOscillator()
    const envelope = audio.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, time)
    oscillator.frequency.exponentialRampToValueAtTime(end, time + length)
    envelope.gain.setValueAtTime(0.001, time)
    envelope.gain.exponentialRampToValueAtTime(level, time + Math.min(0.025, length / 3))
    envelope.gain.exponentialRampToValueAtTime(0.001, time + length)
    oscillator.connect(envelope).connect(volume)
    oscillator.start(time)
    oscillator.stop(time + length + 0.01)
  }
  const timer = window.setInterval(() => {
    if (audio.state !== 'running') return
    if (next < audio.currentTime) next = audio.currentTime + 0.02
    while (next < audio.currentTime + 0.12) {
      if (step % 2 === 0) tone(next, 106, 0.19, 0.35, 'sine', 42)
      else tone(next, [55,55,65.4,49][Math.floor(step / 8) % 4], 0.29, 0.14, 'triangle')
      tone(next, 2900, 0.045, 0.025, 'triangle', 2100)
      if (step % 8 === 0) for (const frequency of [130.81,155.56,196,233.08]) tone(next,frequency,1.5,0.033,'sine')
      next += beatLength / 2
      step++
    }
  }, 50)
  return {
    resume: () => audio.resume(),
    level: (value: number) => volume.gain.setTargetAtTime(value, audio.currentTime, 0.15),
    close: () => { clearInterval(timer); void audio.close() },
  }
}
