import { useEffect } from 'react'
import { AudioCapture } from './audio-capture'

export function Capture(): null {
  useEffect(() => {
    const capture = new AudioCapture({
      frame: (id, pcm, level) => { window.flowApi.sendPcm(id, pcm); window.flowApi.sendAudioLevel(level) },
      started: id => window.flowApi.reportCaptureStarted(id),
      finished: id => window.flowApi.finishPcm(id),
      ready: ready => window.flowApi.reportCaptureStatus(ready)
    })
    let pending = Promise.resolve()
    const starts = new Map<string, { canceled: boolean }>()
    const unsubscribe = window.flowApi.onCapture(command => {
      const start = command.type === 'start' ? { canceled: false } : undefined
      if (start) starts.set(command.id, start)
      if (command.type === 'stop') {
        const queued = starts.get(command.id)
        if (queued) queued.canceled = true
      }
      if (command.type === 'release') for (const queued of starts.values()) queued.canceled = true
      pending = pending.then(async () => {
        if (command.type === 'prepare') await capture.prepare()
        else if (command.type === 'standby') await capture.standby()
        else if (command.type === 'release') await capture.release()
        else if (start) await capture.start(command.id, () => !start.canceled)
        else await capture.stop(command.id)
      }).catch(async error => {
        await capture.release()
        if (command.type === 'start' || command.type === 'stop') {
          await window.flowApi.reportRecordingError(error instanceof Error ? error.message : 'Microphone failed', command.id)
          window.flowApi.finishPcm(command.id)
        }
      }).finally(() => { if (start) starts.delete(command.id) })
    })
    window.flowApi.reportCaptureReady()
    return () => { unsubscribe(); void capture.release() }
  }, [])
  return null
}
