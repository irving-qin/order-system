var api = require('../../utils/api')
var util = require('../../utils/util')
var mockUser = require('../../mock/user')

Page({
  data: {
    target: 'staff',
    feedbackType: '',
    content: '',
    images: [],
    history: [],
    showHistory: false,
    types: ['菜品建议', '服务改进', '环境卫生', '其他']
  },

  onLoad: function () {
    this.loadHistory()
  },

  loadHistory: function () {
    var userInfo = api.getUserInfo()
    if (!userInfo) return

    var userId = userInfo.id
    var allFeedbacks = wx.getStorageSync('feedbacks') || mockUser.feedbacks || []
    var userFeedbacks = []

    for (var i = 0; i < allFeedbacks.length; i++) {
      if (allFeedbacks[i].userId === userId) {
        var fb = allFeedbacks[i]
        fb.timeDisplay = util.formatTime(fb.createTime)
        fb.targetLabel = fb.target === 'staff' ? '店员' : '老板'
        fb.statusLabel = this.getStatusLabel(fb.status)
        fb.statusClass = fb.status
        userFeedbacks.push(fb)
      }
    }

    this.setData({ history: userFeedbacks })
  },

  getStatusLabel: function (status) {
    var map = {
      'submitted': '已提交',
      'read': '已阅读',
      'replied': '已回复'
    }
    return map[status] || '已提交'
  },

  onTargetChange: function (e) {
    var target = e.currentTarget.dataset.target
    this.setData({ target: target })
  },

  onTypeSelect: function (e) {
    var type = e.currentTarget.dataset.type
    this.setData({
      feedbackType: this.data.feedbackType === type ? '' : type
    })
  },

  onContentInput: function (e) {
    this.setData({ content: e.detail.value })
  },

  onChooseImage: function () {
    var that = this
    var remaining = 3 - that.data.images.length
    if (remaining <= 0) {
      wx.showToast({ title: '最多上传3张图片', icon: 'none' })
      return
    }
    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var tempFilePaths = res.tempFiles.map(function (file) {
          return file.tempFilePath
        })
        var images = that.data.images.concat(tempFilePaths)
        that.setData({ images: images })
      }
    })
  },

  onDeleteImage: function (e) {
    var index = e.currentTarget.dataset.index
    var images = this.data.images
    images.splice(index, 1)
    this.setData({ images: images })
  },

  onSubmit: function () {
    if (!this.data.content.trim()) {
      wx.showToast({ title: '请输入反馈内容', icon: 'none' })
      return
    }

    var userInfo = api.getUserInfo()
    if (!userInfo) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    var feedback = {
      id: 'fb_' + util.generateId(),
      userId: userInfo.id,
      userName: userInfo.nickname || userInfo.name || '匿名用户',
      target: this.data.target,
      type: this.data.feedbackType || '其他',
      content: this.data.content.trim(),
      images: this.data.images,
      status: 'submitted',
      reply: null,
      createTime: util.formatTime(new Date())
    }

    // Save to storage
    var feedbacks = wx.getStorageSync('feedbacks') || mockUser.feedbacks || []
    feedbacks.unshift(feedback)
    wx.setStorageSync('feedbacks', feedbacks)

    // Clear form
    this.setData({
      feedbackType: '',
      content: '',
      images: []
    })

    wx.showToast({ title: '反馈已提交', icon: 'success' })
    this.loadHistory()
  },

  onToggleHistory: function () {
    this.setData({
      showHistory: !this.data.showHistory
    })
  }
})
