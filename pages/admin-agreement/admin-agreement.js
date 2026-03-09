var auth = require('../../utils/auth')

var DEFAULT_TEXT = '我是餐饮店协议'

Page({
  data: {
    agreementText: ''
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    var text = wx.getStorageSync('agreement_text') || DEFAULT_TEXT
    this.setData({ agreementText: text })
  },

  onInput: function (e) {
    this.setData({ agreementText: e.detail.value })
  },

  onSave: function () {
    var text = this.data.agreementText.trim()
    if (!text) {
      wx.showToast({ title: '协议内容不能为空', icon: 'none' })
      return
    }
    wx.setStorageSync('agreement_text', text)
    wx.showToast({ title: '保存成功', icon: 'success' })
  },

  onReset: function () {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要恢复为默认协议内容吗？',
      success: function (res) {
        if (res.confirm) {
          wx.setStorageSync('agreement_text', DEFAULT_TEXT)
          that.setData({ agreementText: DEFAULT_TEXT })
          wx.showToast({ title: '已恢复默认', icon: 'success' })
        }
      }
    })
  }
})
