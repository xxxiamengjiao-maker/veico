import { useState, useRef, useEffect } from 'react'
import './App.css'

type RecordingStatus = 'idle' | 'recording' | 'processing' | 'playing'

interface ASRResult {
  text: string
  language: string
  emotion: string
  duration: number
}

interface Address {
  city: string
  district: string
  detail: string
}

interface AddressExtractResult {
  success: boolean
  message: string
  address_1: Address | null
  address_2: Address | null
}

interface MeetingPoint {
  name: string
  address: string
  location: {
    lng: number
    lat: number
  }
  distance_1: number
  distance_2: number
  total_distance: number
}

interface MeetingPointResult {
  success: boolean
  message?: string
  meeting_point?: MeetingPoint
  recommendations?: any[]
}

interface ProcessAudioResponse {
  timestamp: string
  message: string
  asr_result: ASRResult
  address_extract: AddressExtractResult
  meeting_point: MeetingPointResult | null
  status: {
    asr: string
    address_extract: string
    meeting_point: string
  }
}

function App() {
  const [status, setStatus] = useState<RecordingStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [recordingTime, setRecordingTime] = useState<number>(0)
  const [recognizedText, setRecognizedText] = useState<string>('')
  const [asrResult, setAsrResult] = useState<ASRResult | null>(null)
  const [addressExtract, setAddressExtract] = useState<AddressExtractResult | null>(null)
  const [meetingPoint, setMeetingPoint] = useState<MeetingPointResult | null>(null)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  const startRecording = async () => {
    try {
      setErrorMessage('')
      setRecognizedText('')
      setAsrResult(null)
      setAddressExtract(null)
      setMeetingPoint(null)
      
      // 请求麦克风权限，使用更高质量的音频配置
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        }
      })
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      })
      
      audioChunksRef.current = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop())
        
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        
        // 调试信息：显示音频文件大小
        console.log('录音完成:', {
          size: audioBlob.size,
          sizeKB: (audioBlob.size / 1024).toFixed(2) + ' KB',
          type: audioBlob.type,
          duration: recordingTime
        })
        
        // 检查录音是否太短
        if (recordingTime < 2) {
          setErrorMessage('录音时间太短，请至少录制 2 秒以上')
          setStatus('idle')
          return
        }
        
        // 检查文件大小
        if (audioBlob.size < 1000) {
          setErrorMessage('录音文件太小，可能没有录制到声音，请检查麦克风权限')
          setStatus('idle')
          return
        }
        
        await uploadAudio(audioBlob)
      }
      
      mediaRecorderRef.current = mediaRecorder
      // 每 100ms 收集一次数据，确保数据不会丢失
      mediaRecorder.start(100)
      setStatus('recording')
      setRecordingTime(0)
      
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
      
    } catch (error) {
      console.error('录音失败:', error)
      setErrorMessage('无法访问麦克风，请检查浏览器权限设置')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
      setStatus('processing')
      
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }

  const uploadAudio = async (audioBlob: Blob) => {
    try {
      // 先让用户预览录制的音频（调试用）
      const previewUrl = URL.createObjectURL(audioBlob)
      console.log('录音预览 URL:', previewUrl)
      console.log('你可以在浏览器控制台复制这个 URL 来听录制的音频')
      
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')
      
      console.log('开始上传音频到后端...')
      
      // 尝试调用后端 API
      let useDemoMode = false
      let response: Response | null = null
      
      try {
        response = await fetch('/api/process-audio', {
          method: 'POST',
          body: formData,
        })
        
        if (!response.ok) {
          useDemoMode = true
        }
      } catch (err) {
        // 无法连接到后端，使用演示模式
        console.log('无法连接到后端服务器，使用演示模式...')
        useDemoMode = true
      }
      
      let result: ProcessAudioResponse
      
      if (useDemoMode) {
        // 演示模式：使用模拟数据
        console.log('🎭 演示模式：显示模拟数据')
        await new Promise(resolve => setTimeout(resolve, 1500)) // 模拟处理时间
        
        result = {
          timestamp: new Date().toISOString(),
          message: '演示模式（使用模拟数据）',
          asr_result: {
            text: '我现在在北京海淀区，我朋友在朝阳区，帮我找一个餐厅',
            language: 'zh',
            emotion: 'neutral',
            duration: 9
          },
          address_extract: {
            success: true,
            message: '成功提取两个地址',
            address_1: {
              city: '北京市',
              district: '海淀区',
              detail: ''
            },
            address_2: {
              city: '北京市',
              district: '朝阳区',
              detail: ''
            }
          },
          meeting_point: {
            success: true,
            meeting_point: {
              name: '紫光园(新街口南大街店)',
              address: '北京市西城区新街口南大街12号',
              location: {
                lng: 116.370418,
                lat: 39.940668
              },
              distance_1: 6500,
              distance_2: 5200,
              total_distance: 11700
            },
            message: '成功找到相遇地点（演示数据）'
          },
          status: {
            asr: 'success',
            address_extract: 'success',
            meeting_point: 'success'
          }
        }
        
        // 显示演示模式提示
        setErrorMessage('🎭 演示模式：显示模拟数据（实际功能需要后端服务支持）')
        setTimeout(() => setErrorMessage(''), 5000)
      } else {
        // 正常模式：解析后端响应
        console.log('后端处理成功，接收响应...')
        result = await response!.json()
        console.log('完整处理结果:', result)
      }
      
      // 保存识别结果
      if (result.asr_result) {
        setRecognizedText(result.asr_result.text)
        setAsrResult(result.asr_result)
        console.log('识别的文本:', result.asr_result.text)
      }
      
      // 保存地址提取结果
      if (result.address_extract) {
        setAddressExtract(result.address_extract)
        console.log('地址提取结果:', result.address_extract)
      }
      
      // 保存相遇地点结果
      if (result.meeting_point) {
        setMeetingPoint(result.meeting_point)
        console.log('相遇地点结果:', result.meeting_point)
      }
      
      // 显示结果
      setStatus('idle')
      
    } catch (error) {
      console.error('处理音频失败:', error)
      setErrorMessage(error instanceof Error ? error.message : '处理音频时发生错误')
      setStatus('idle')
    }
  }

  const handleAudioEnded = () => {
    setStatus('idle')
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="app-container">
      <div className="card">
        <h1 className="title">相遇地点推荐</h1>
        <p className="subtitle">告诉我你和朋友的位置，我来帮你找最佳相遇地点</p>
        
        <div className="content">
          <div className="status-indicator">
            {status === 'idle' && (
              <div className="status-text">
                <span className="icon">🎤</span>
                <p>点击下方按钮开始录音</p>
                <p className="hint">建议录制至少 3-5 秒，清晰说出你们的位置信息</p>
              </div>
            )}
            
            {status === 'recording' && (
              <div className="status-text recording">
                <div className="recording-indicator">
                  <span className="recording-dot"></span>
                  <span className="recording-label">录音中</span>
                </div>
                <p className="timer">{formatTime(recordingTime)}</p>
              </div>
            )}
            
            {status === 'processing' && (
              <div className="status-text">
                <div className="spinner"></div>
                <p>正在处理中...</p>
              </div>
            )}
            
            {status === 'playing' && (
              <div className="status-text">
                <span className="icon">🔊</span>
                <p>正在播放推荐结果</p>
              </div>
            )}
          </div>
          
          {errorMessage && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              <p>{errorMessage}</p>
            </div>
          )}
          
          {recognizedText && (
            <div className="result-container">
              <h3 className="result-title">📝 识别结果</h3>
              <div className="result-text">{recognizedText}</div>
              {asrResult && (
                <div className="result-meta">
                  <span>语言: {asrResult.language}</span>
                  <span>时长: {asrResult.duration}秒</span>
                  <span>情感: {asrResult.emotion}</span>
                </div>
              )}
            </div>
          )}
          
          {addressExtract && (
            <div className="result-container">
              <h3 className="result-title">📍 位置信息</h3>
              {addressExtract.success ? (
                <div className="address-container">
                  {addressExtract.address_1 && (
                    <div className="address-card">
                      <div className="address-label">你的位置</div>
                      <div className="address-detail">
                        <span className="address-city">{addressExtract.address_1.city}</span>
                        <span className="address-district">{addressExtract.address_1.district}</span>
                      </div>
                      {addressExtract.address_1.detail && (
                        <div className="address-extra">{addressExtract.address_1.detail}</div>
                      )}
                    </div>
                  )}
                  {addressExtract.address_2 && (
                    <div className="address-card">
                      <div className="address-label">朋友的位置</div>
                      <div className="address-detail">
                        <span className="address-city">{addressExtract.address_2.city}</span>
                        <span className="address-district">{addressExtract.address_2.district}</span>
                      </div>
                      {addressExtract.address_2.detail && (
                        <div className="address-extra">{addressExtract.address_2.detail}</div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="error-message-inline">
                  <span className="error-icon">⚠️</span>
                  <span>{addressExtract.message}</span>
                </div>
              )}
            </div>
          )}
          
          {meetingPoint && meetingPoint.success && meetingPoint.meeting_point && (
            <div className="result-container meeting-point-container">
              <h3 className="result-title">🎯 推荐相遇地点</h3>
              <div className="meeting-point-card">
                <div className="meeting-point-name">{meetingPoint.meeting_point.name}</div>
                <div className="meeting-point-address">{meetingPoint.meeting_point.address}</div>
                <div className="distance-info">
                  <div className="distance-item">
                    <span className="distance-label">你的距离</span>
                    <span className="distance-value">{(meetingPoint.meeting_point.distance_1 / 1000).toFixed(2)} km</span>
                  </div>
                  <div className="distance-item">
                    <span className="distance-label">朋友的距离</span>
                    <span className="distance-value">{(meetingPoint.meeting_point.distance_2 / 1000).toFixed(2)} km</span>
                  </div>
                  <div className="distance-item total">
                    <span className="distance-label">总距离</span>
                    <span className="distance-value">{(meetingPoint.meeting_point.total_distance / 1000).toFixed(2)} km</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="button-container">
            {status === 'idle' && !recognizedText && (
              <button 
                className="btn btn-primary" 
                onClick={startRecording}
              >
                开始录音
              </button>
            )}
            
            {status === 'idle' && recognizedText && (
              <button 
                className="btn btn-primary" 
                onClick={startRecording}
              >
                重新录音
              </button>
            )}
            
            {status === 'recording' && (
              <button 
                className="btn btn-stop" 
                onClick={stopRecording}
              >
                停止录音
              </button>
            )}
            
            {(status === 'processing' || status === 'playing') && (
              <button 
                className="btn btn-disabled" 
                disabled
              >
                {status === 'processing' ? '处理中...' : '播放中...'}
              </button>
            )}
          </div>
          
          <audio 
            ref={audioRef} 
            onEnded={handleAudioEnded}
            style={{ display: 'none' }}
          />
        </div>
      </div>
    </div>
  )
}

export default App
