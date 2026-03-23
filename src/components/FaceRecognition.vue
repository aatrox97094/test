<template>
  <div class="face-recognition-modal" v-if="visible">
    <div class="modal-overlay" @click="handleClose">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3 class="modal-title">人脸识别验证</h3>
          <button class="close-btn" @click="handleClose">×</button>
        </div>
        
        <div class="modal-body">
          <div class="camera-container">
            <video 
              ref="videoRef" 
              class="camera-video"
              autoplay 
              muted
              playsinline
            ></video>
            <canvas 
              ref="canvasRef" 
              class="capture-canvas"
              style="display: none;"
            ></canvas>
          </div>
          
          <div class="recognition-status">
            <div v-if="isLoading" class="loading-indicator">
              <div class="spinner"></div>
              <p>正在识别中...</p>
            </div>
            
            <div v-else-if="recognitionResult" class="result-message" :class="recognitionResult.success ? 'success' : 'error'">
              <p>{{ recognitionResult.message }}</p>
            </div>
            
            <div v-else class="instruction">
              <p>请将面部对准摄像头</p>
              <p class="hint">确保光线充足，面部清晰可见</p>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button 
            class="capture-btn" 
            @click="capturePhoto"
            :disabled="isLoading"
          >
            {{ isLoading ? '识别中...' : '开始识别' }}
          </button>
          <button class="cancel-btn" @click="handleClose">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { faceRecognitionLogin, getUserPhoto } from '@/api/faceRecognition'

interface RecognitionResult {
  success: boolean
  message: string
  confidence?: number
}

const props = defineProps<{
  visible: boolean
  userName?: string
}>()

const emit = defineEmits<{
  close: []
  success: [result: RecognitionResult]
  error: [error: string]
}>()

const videoRef = ref<HTMLVideoElement>()
const canvasRef = ref<HTMLCanvasElement>()
const isLoading = ref(false)
const recognitionResult = ref<RecognitionResult | null>(null)
let stream: MediaStream | null = null

// 启动摄像头
const startCamera = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: 'user'
      }
    })
    
    if (videoRef.value) {
      videoRef.value.srcObject = stream
    }
  } catch (error) {
    console.error('无法访问摄像头:', error)
    emit('error', '无法访问摄像头，请检查权限设置')
  }
}

// 停止摄像头
const stopCamera = () => {
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
    stream = null
  }
}

// 拍照
const capturePhoto = async () => {
  if (!videoRef.value || !canvasRef.value) return
  
  isLoading.value = true
  recognitionResult.value = null
  
  try {
    const video = videoRef.value
    const canvas = canvasRef.value
    const context = canvas.getContext('2d')
    
    if (!context) {
      throw new Error('无法获取画布上下文')
    }
    
    // 设置画布尺寸
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    
    // 绘制视频帧到画布
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    
    // 获取图像数据
    const imageData = canvas.toDataURL('image/jpeg', 0.8)
    
    // 调用腾讯云人脸识别API
    await recognizeFace(imageData)
    
  } catch (error) {
    console.error('人脸识别失败:', error)
    recognitionResult.value = {
      success: false,
      message: '识别失败，请重试'
    }
  } finally {
    isLoading.value = false
  }
}

// 调用后端人脸识别登录API（搜索人员库）
const recognizeFace = async (imageData: string): Promise<void> => {
  try {
    // 将base64数据转换为API需要的格式
    const base64Data = imageData.split(',')[1] // 移除data:image/jpeg;base64,前缀
    
    // 获取用户名
    const userName = props.userName || 'Admin'
    
    // 调用后端API进行人脸识别登录（搜索人员库）
    const response = await faceRecognitionLogin(base64Data, userName)
    
    if (response.data.success) {
      const result = response.data.data
      const similarity = result.similarity
      const confidence = Math.round(similarity)
      
      recognitionResult.value = {
        success: true,
        message: `人脸识别成功，相似度: ${confidence}%`,
        confidence: confidence
      }
      emit('success', recognitionResult.value)
    } else {
      recognitionResult.value = {
        success: false,
        message: response.data.message || '人脸识别失败'
      }
    }
    
  } catch (error: any) {
    console.error('人脸识别API调用失败:', error)
    recognitionResult.value = {
      success: false,
      message: error.message || '人脸识别服务异常，请稍后重试'
    }
  }
}

// 注意：getReferenceImage 函数已移除，现在直接使用人员库搜索

// 处理关闭
const handleClose = () => {
  stopCamera()
  emit('close')
}

// 组件挂载时启动摄像头
onMounted(async () => {
  if (props.visible) {
    await nextTick()
    await startCamera()
  }
})

// 组件卸载时停止摄像头
onUnmounted(() => {
  stopCamera()
})

// 监听visible变化
watch(() => props.visible, async (newVisible) => {
  if (newVisible) {
    await nextTick()
    await startCamera()
  } else {
    stopCamera()
  }
})
</script>

<style scoped>
.face-recognition-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
}

.modal-content {
  position: relative;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow: hidden;
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.modal-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: white;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.modal-body {
  padding: 24px;
}

.camera-container {
  position: relative;
  width: 100%;
  height: 300px;
  border-radius: 12px;
  overflow: hidden;
  background: #f3f4f6;
  margin-bottom: 20px;
}

.camera-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.capture-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.recognition-status {
  text-align: center;
  min-height: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e7eb;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.result-message {
  padding: 12px;
  border-radius: 8px;
  font-weight: 500;
}

.result-message.success {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.result-message.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.instruction {
  color: #6b7280;
}

.instruction p {
  margin: 4px 0;
}

.hint {
  font-size: 14px;
  color: #9ca3af;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  background: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.capture-btn, .cancel-btn {
  flex: 1;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 16px;
}

.capture-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.capture-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.capture-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cancel-btn {
  background: white;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.cancel-btn:hover {
  background: #f9fafb;
  color: #374151;
}

/* 响应式设计 */
@media (max-width: 640px) {
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .camera-container {
    height: 250px;
  }
  
  .modal-header, .modal-body, .modal-footer {
    padding: 16px;
  }
}
</style>
