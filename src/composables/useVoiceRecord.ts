/**
 * 语音录音 Composable
 * 职责：单例 recorder + 状态机 + 防重复触发
 * 使用者：聊天页面
 */
import { ref, onUnmounted } from 'vue'

type RecordState = 'idle' | 'starting' | 'recording' | 'stopping'

let recorderInstance: ReturnType<typeof uni.getRecorderManager> | null = null
let listenersInited = false
let recordState: RecordState = 'idle'
let pressToken = 0

export function useVoiceRecord() {
    const isRecording = ref(false)

    // 单例 recorder + 只注册一次监听
    function initRecorder() {
        // #ifdef MP-WEIXIN
        if (!recorderInstance) {
            recorderInstance = uni.getRecorderManager()
        }

        if (!listenersInited && recorderInstance) {
            recorderInstance.onStart(() => {
                recordState = 'recording'
                isRecording.value = true
            })

            recorderInstance.onStop((res) => {
                recordState = 'idle'
                isRecording.value = false
                if (res.tempFilePath) {
                    onRecordComplete?.(res)
                } else {
                    uni.showToast({ title: '录音失败/时间过短', icon: 'none' })
                }
            })

            recorderInstance.onError((err) => {
                recordState = 'idle'
                isRecording.value = false
                console.error('[voiceRecord] onError', err)
                uni.showToast({ title: err.errMsg || '录音失败', icon: 'none' })
                onRecordError?.(err)
            })

            listenersInited = true
        }
        // #endif
    }

    let onRecordComplete: ((res: any) => void) | null = null
    let onRecordError: ((err: any) => void) | null = null

    function setCallbacks(complete?: (res: any) => void, error?: (err: any) => void) {
        onRecordComplete = complete || null
        onRecordError = error || null
        // 初始化 recorder（设置回调后）
        initRecorder()
    }

    // 安全停止（生命周期兜底）
    function safeStop() {
        // #ifdef MP-WEIXIN
        if (recorderInstance && (recordState === 'recording' || recordState === 'starting')) {
            try {
                recorderInstance.stop()
            } catch (e) {
                console.error('[voiceRecord] safeStop error:', e)
            }
        }
        // #endif
        recordState = 'idle'
        isRecording.value = false
    }

    // 按住开始
    async function handlePressStart() {
        // #ifdef H5
        const loc = typeof location !== 'undefined' ? location : {} as Location
        const isLocal = (loc as any).hostname === 'localhost' || (loc as any).hostname === '127.0.0.1'
        const isHttps = (loc as any).protocol === 'https:'
        if (!isHttps && !isLocal) {
            uni.showToast({ title: 'H5录音需要HTTPS环境，请在小程序内使用', icon: 'none' })
            return
        }
        const hasMR = typeof MediaRecorder !== 'undefined' && MediaRecorder.prototype && typeof MediaRecorder.prototype.start === 'function'
        const nav = typeof navigator !== 'undefined' ? navigator : {} as Navigator
        const hasGUM = !!((nav as any).mediaDevices && typeof (nav as any).mediaDevices.getUserMedia === 'function')
        if (!hasMR && !hasGUM) {
            uni.showToast({ title: '当前环境不支持录音', icon: 'none' })
            return
        }
        uni.showToast({ title: 'H5暂不支持录音，请在小程序内使用', icon: 'none' })
        return
        // #endif

        // #ifdef MP-WEIXIN
        pressToken++
        const currentToken = pressToken

        // 状态机：禁止重复 start
        if (recordState !== 'idle') {
            return
        }

        recordState = 'starting'

        // 先关键盘、关面板
        uni.hideKeyboard && uni.hideKeyboard()

        // 请求权限
        try {
            await new Promise<void>((resolve, reject) => {
                uni.authorize({
                    scope: 'scope.record',
                    success: () => resolve(),
                    fail: (err) => reject(err)
                })
            })
        } catch (err: any) {
            recordState = 'idle'
            uni.showToast({ title: '未开启麦克风权限，请到设置中开启', icon: 'none' })
            return
        }

        // token 校验（防乱序）
        if (currentToken !== pressToken) {
            recordState = 'idle'
            return
        }

        // 再次校验状态
        if (recordState !== 'starting') {
            return
        }

        initRecorder()

        if (!recorderInstance) {
            recordState = 'idle'
            return
        }

        try {
            recorderInstance.start({
                format: 'mp3',
                duration: 60000,
                sampleRate: 16000,
                numberOfChannels: 1,
                encodeBitRate: 96000,
                frameSize: 50
            })
        } catch (e: any) {
            recordState = 'idle'
            console.error('[voiceRecord] start error:', e)
            uni.showToast({ title: e.errMsg || '录音失败', icon: 'none' })
        }
        // #endif
    }

    // 松开结束
    function handlePressEnd() {
        // #ifdef MP-WEIXIN
        pressToken++

        if (recordState === 'starting' || recordState === 'recording') {
            recordState = 'stopping'
            if (recorderInstance) {
                recorderInstance.stop()
            }
        }
        // #endif
    }

    // 取消
    function handlePressCancel() {
        // #ifdef MP-WEIXIN
        pressToken++

        if (recordState === 'starting' || recordState === 'recording') {
            recordState = 'stopping'
            if (recorderInstance) {
                recorderInstance.stop()
            }
        }
        // #endif
        recordState = 'idle'
        isRecording.value = false
    }

    // 生命周期兜底
    onUnmounted(() => {
        safeStop()
    })

    return {
        isRecording,
        handlePressStart,
        handlePressEnd,
        handlePressCancel,
        setCallbacks,
        safeStop
    }
}
