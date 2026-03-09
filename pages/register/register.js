var api = require('../../utils/api')
var util = require('../../utils/util')

// 手机号正则：中国大陆手机号
var PHONE_REG = /^1[3-9]\d{9}$/

Page({
  data: {
    phone: '',
    verifyCode: '',
    countdown: 0,
    timer: null,
    loginType: 'wechat'
  },

  onUnload: function () {
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  onTabChange: function (e) {
    var type = e.currentTarget.dataset.type
    this.setData({ loginType: type })
  },

  onPhoneInput: function (e) {
    this.setData({ phone: e.detail.value })
  },

  onCodeInput: function (e) {
    this.setData({ verifyCode: e.detail.value })
  },

  onSendCode: function () {
    var phone = this.data.phone
    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({
        title: '请输入正确的11位手机号',
        icon: 'none'
      })
      return
    }

    if (this.data.countdown > 0) {
      return
    }

    // Mock: 验证码为1234
    wx.showToast({
      title: '验证码已发送',
      icon: 'success'
    })

    this.setData({ countdown: 60 })
    var that = this
    var timer = setInterval(function () {
      that.countdownTick()
    }, 1000)
    this.setData({ timer: timer })
  },

  countdownTick: function () {
    var countdown = this.data.countdown - 1
    if (countdown <= 0) {
      clearInterval(this.data.timer)
      this.setData({
        countdown: 0,
        timer: null
      })
    } else {
      this.setData({ countdown: countdown })
    }
  },

  onPhoneLogin: function () {
    var phone = this.data.phone
    var code = this.data.verifyCode

    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({
        title: '请输入正确的11位手机号',
        icon: 'none'
      })
      return
    }

    if (!code) {
      wx.showToast({
        title: '请输入验证码',
        icon: 'none'
      })
      return
    }

    if (code !== '1234') {
      wx.showToast({
        title: '验证码错误',
        icon: 'none'
      })
      return
    }

    // 创建或查找用户
    var userInfo = {
      id: 'user_' + util.generateId(),
      phone: phone,
      nickname: '用户' + phone.slice(-4),
      avatar: '/images/avatars/default.png',
      role: 'guest',
      points: 0,
      permissions: {},
      addresses: [],
      favorites: [],
      preferences: {
        spicy: '不辣',
        sweet: '正常',
        oily: '正常',
        defaultDineType: 'dine_in',
        allergens: []
      },
      registerTime: util.formatTime(new Date())
    }

    // 检查是否已有用户数据
    var existingUser = api.getUserInfo()
    if (existingUser && existingUser.phone === phone) {
      userInfo = existingUser
    }

    api.saveUserInfo(userInfo)
    var app = getApp()
    app.globalData.userInfo = userInfo
    app.globalData.role = userInfo.role || 'guest'
    app.globalData.permissions = userInfo.permissions || {}

    wx.showToast({
      title: '登录成功',
      icon: 'success'
    })

    setTimeout(function () {
      wx.navigateBack()
    }, 1000)
  },

  onWechatLogin: function () {
    // wx.getUserProfile has been removed since base library 2.27.1
    // Use direct creation with default info for mock/demo purposes
    var userInfo = {
      id: 'user_' + util.generateId(),
      nickname: '微信用户',
      avatar: '/images/avatars/default.png',
      role: 'guest',
      points: 0,
      permissions: {},
      addresses: [],
      favorites: [],
      preferences: {
        spicy: '不辣',
        sweet: '正常',
        oily: '正常',
        defaultDineType: 'dine_in',
        allergens: []
      },
      registerTime: util.formatTime(new Date())
    }

    // 检查是否已有用户数据
    var existingUser = api.getUserInfo()
    if (existingUser) {
      userInfo = existingUser
    }

    api.saveUserInfo(userInfo)
    var app = getApp()
    app.globalData.userInfo = userInfo
    app.globalData.role = userInfo.role || 'guest'
    app.globalData.permissions = userInfo.permissions || {}

    wx.showToast({
      title: '登录成功',
      icon: 'success'
    })

    setTimeout(function () {
      wx.navigateBack()
    }, 1000)
  }
})
