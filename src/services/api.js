const BASE_URL = 'http://localhost:8080'

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${path}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'content-type': 'application/json',
        ...(options.header || {})
      },
      success: (res) => {
        const body = res.data
        if (body && body.success) {
          resolve(body.data)
          return
        }
        reject(new Error(body?.message || '请求失败'))
      },
      fail: reject
    })
  })
}

export const api = {
  getDashboardSummary() {
    return request('/api/dashboard/summary')
  },
  getCategories() {
    return request('/api/categories')
  },
  listTransactions(params = {}) {
    const query = Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&')
    return request(`/api/transactions${query ? `?${query}` : ''}`)
  },
  createTransaction(data) {
    return request('/api/transactions', {
      method: 'POST',
      data
    })
  },
  parseVoiceText(text) {
    return request('/api/voice/parse-text', {
      method: 'POST',
      data: {
        text,
        baseDate: formatDate(new Date())
      }
    })
  },
  recognizeVoice(filePath, text = '') {
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: `${BASE_URL}/api/voice/recognize`,
        filePath,
        name: 'file',
        formData: {
          text
        },
        success: (res) => {
          let body
          try {
            body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data
          } catch (error) {
            reject(new Error('语音识别响应解析失败'))
            return
          }
          if (body?.success) {
            resolve(body.data)
            return
          }
          reject(new Error(body?.message || '语音识别失败'))
        },
        fail: reject
      })
    })
  },
  confirmVoice(data) {
    return request('/api/voice/confirm', {
      method: 'POST',
      data
    })
  }
}

export function formatDate(date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}
