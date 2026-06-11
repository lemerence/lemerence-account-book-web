<template>
  <view class="page">
    <view class="voice-panel">
      <text class="mic">语</text>
      <text class="title">语音记账</text>
      <text class="hint">收入、支出、日期、项目自动归纳</text>
    </view>

    <view class="record-panel panel">
      <view :class="['record-button', recording && 'recording']" @tap="toggleRecord">
        {{ recording ? '停止录音' : '开始录音' }}
      </view>
      <text class="record-status">{{ recordStatus }}</text>
      <view v-if="audioPath" class="secondary-button upload-button" @tap="uploadAudio">上传录音识别</view>
    </view>

    <view class="panel input-panel">
      <textarea v-model="voiceText" class="voice-input" placeholder="例如：昨天买菜花了36块5" />
      <view class="secondary-button" @tap="parseText">识别关键信息</view>
    </view>

    <view v-if="parsed" class="section-title">确认结果</view>
    <view v-if="parsed" class="panel result-panel">
      <view class="result-row">
        <text>类型</text>
        <text>{{ parsed.type === 'INCOME' ? '收入' : '支出' }}</text>
      </view>
      <view class="result-row">
        <text>金额</text>
        <input v-model="parsed.amount" type="digit" class="result-input" />
      </view>
      <view class="result-row">
        <text>日期</text>
        <picker mode="date" :value="parsed.recordDate" @change="parsed.recordDate = $event.detail.value">
          <text>{{ parsed.recordDate }}</text>
        </picker>
      </view>
      <view class="result-row">
        <text>项目</text>
        <input v-model="parsed.projectName" class="result-input" />
      </view>
      <view class="result-row">
        <text>分类</text>
        <text>{{ parsed.categoryName }}</text>
      </view>
      <view class="confidence">
        置信度 {{ Math.round(parsed.confidence * 100) }}%
      </view>
      <view v-for="hint in parsed.hints" :key="hint" class="parse-hint">{{ hint }}</view>
    </view>

    <view v-if="parsed" class="primary-button submit" @tap="confirm">确认保存</view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '../../services/api'

const voiceText = ref('昨天买菜花了36块5')
const parsed = ref(null)
const recording = ref(false)
const audioPath = ref('')
const recordStatus = ref('也可以直接输入文字进行识别')

let recorder = null
let recognition = null

// #ifdef MP-WEIXIN
recorder = uni.getRecorderManager()

if (recorder) {
  bindRecorderEvent(recorder, 'onStart', () => {
    recording.value = true
    recordStatus.value = '录音中'
  })
  bindRecorderEvent(recorder, 'onStop', (res) => {
    recording.value = false
    audioPath.value = res.tempFilePath || ''
    recordStatus.value = '录音完成，正在识别...'
    uploadAudio()
  })
  bindRecorderEvent(recorder, 'onError', (error) => {
    recording.value = false
    recordStatus.value = '录音失败'
    uni.showToast({ title: error.errMsg || '录音失败', icon: 'none' })
  })
}
// #endif

function bindRecorderEvent(target, eventName, handler) {
  if (typeof target[eventName] === 'function') {
    target[eventName](handler)
    return
  }
  target[eventName] = handler
}

// #ifndef MP-WEIXIN
initWebSpeech()
// #endif

function initWebSpeech() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) {
    recordStatus.value = '当前浏览器不支持语音识别，可使用文字识别'
    return
  }
  recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN'
  recognition.continuous = false
  recognition.interimResults = false
  recognition.onstart = () => {
    recording.value = true
    recordStatus.value = '识别中，请说话'
  }
  recognition.onresult = async (event) => {
    const text = event.results?.[0]?.[0]?.transcript || ''
    if (text) {
      voiceText.value = text
      recordStatus.value = '识别完成'
      await parseText()
    }
  }
  recognition.onerror = (event) => {
    recording.value = false
    recordStatus.value = '识别失败，可使用文字识别'
    uni.showToast({ title: event.error || '识别失败', icon: 'none' })
  }
  recognition.onend = () => {
    recording.value = false
  }
  recordStatus.value = '点击开始录音，或直接输入文字识别'
}

async function parseText() {
  if (!voiceText.value.trim()) {
    uni.showToast({ title: '请先输入语音文本', icon: 'none' })
    return
  }
  try {
    parsed.value = await api.parseVoiceText(voiceText.value)
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

function toggleRecord() {
  // #ifdef H5
  if (!recognition) {
    uni.showToast({ title: '当前浏览器不支持语音识别', icon: 'none' })
    return
  }
  if (recording.value) {
    recognition.stop()
    return
  }
  recognition.start()
  return
  // #endif

  // #ifdef MP-WEIXIN
  if (!recorder) {
    uni.showToast({ title: '当前环境不支持录音', icon: 'none' })
    return
  }
  if (recording.value) {
    recorder.stop()
    return
  }
  recorder.start({
    duration: 60000,
    sampleRate: 16000,
    numberOfChannels: 1,
    encodeBitRate: 48000,
    format: 'mp3'
  })
  // #endif
}

async function uploadAudio() {
  if (!audioPath.value) {
    uni.showToast({ title: '请先录音', icon: 'none' })
    return
  }
  try {
    recordStatus.value = '录音上传中，正在识别...'
    const result = await api.recognizeVoice(audioPath.value)
    parsed.value = result.parsed
    if (result.text) {
      voiceText.value = result.text
    }
    recordStatus.value = '识别完成，请确认结果'
  } catch (error) {
    recordStatus.value = '识别失败，也可以直接输入文字识别'
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

async function confirm() {
  try {
    await api.confirmVoice({
      type: parsed.value.type,
      amount: Number(parsed.value.amount),
      categoryId: parsed.value.categoryId,
      categoryName: parsed.value.categoryName,
      recordDate: parsed.value.recordDate,
      projectName: parsed.value.projectName,
      remark: parsed.value.rawText,
      source: 'voice',
      rawText: parsed.value.rawText,
      confidence: parsed.value.confidence
    })
    uni.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => uni.switchTab({ url: '/pages/index/index' }), 500)
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.voice-panel {
  padding: 48rpx 30rpx;
  border-radius: 30rpx;
  background: linear-gradient(135deg, #2f67d8, #123f99);
  color: #ffffff;
  text-align: center;
}

.mic,
.title,
.hint {
  display: block;
}

.mic {
  width: 96rpx;
  height: 96rpx;
  margin: 0 auto;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  font-weight: 800;
}

.title {
  margin-top: 16rpx;
  font-size: 38rpx;
  font-weight: 800;
}

.hint {
  margin-top: 12rpx;
  font-size: 24rpx;
  opacity: 0.78;
}

.input-panel {
  margin-top: 28rpx;
  padding: 24rpx;
}

.record-panel {
  margin-top: 28rpx;
  padding: 26rpx;
  text-align: center;
}

.record-button {
  width: 220rpx;
  height: 220rpx;
  margin: 0 auto;
  border-radius: 50%;
  background: #1d55b7;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 800;
}

.record-button.recording {
  background: #e15b54;
}

.record-status {
  display: block;
  margin-top: 18rpx;
  color: #71809a;
  font-size: 24rpx;
}

.upload-button {
  margin-top: 22rpx;
}

.voice-input {
  width: 100%;
  height: 180rpx;
  margin-bottom: 24rpx;
  color: #10203f;
  font-size: 30rpx;
}

.result-panel {
  padding: 0 26rpx 24rpx;
}

.result-row {
  min-height: 92rpx;
  border-bottom: 1rpx solid #edf2fb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  font-weight: 700;
}

.result-input {
  width: 400rpx;
  text-align: right;
  font-size: 28rpx;
}

.confidence,
.parse-hint {
  margin-top: 18rpx;
  color: #71809a;
  font-size: 24rpx;
}

.submit {
  margin-top: 34rpx;
}
</style>
