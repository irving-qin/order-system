var auth = require('../../utils/auth')
var api = require('../../utils/api')

var PHONE_REG = /^1\d{10}$/

Page({
  data: {
    loginType: 'staffNo',      // 'staffNo' or 'phone'
    phoneLoginMode: 'password', // 'password' or 'verifyCode'
    staffNo: '',
    phone: '',
    password: '',
    verifyCode: '',
    countdown: 0
  },

  onUnload: function () {
    if (this._timer) {
      clearInterval(this._timer)
    }
  },

  onHide: function () {
    if (this._timer) {
      clearInterval(this._timer)
      this._timer = null
    }
  },

  // =================== Tab Switching ===================

  onTabChange: function (e) {
    var type = e.currentTarget.dataset.type
    this.setData({
      loginType: type,
      password: '',
      verifyCode: ''
    })
  },

  onPhoneModeChange: function (e) {
    var mode = e.currentTarget.dataset.mode
    this.setData({
      phoneLoginMode: mode,
      password: '',
      verifyCode: ''
    })
  },

  // =================== Input Handlers ===================

  onStaffNoInput: function (e) {
    this.setData({ staffNo: e.detail.value })
  },

  onPhoneInput: function (e) {
    this.setData({ phone: e.detail.value })
  },

  onPasswordInput: function (e) {
    this.setData({ password: e.detail.value })
  },

  onVerifyCodeInput: function (e) {
    this.setData({ verifyCode: e.detail.value })
  },

  // =================== Send Verify Code ===================

  onSendCode: function () {
    var phone = this.data.phone
    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (this.data.countdown > 0) return

    wx.showToast({ title: '验证码已发送', icon: 'success' })
    this.setData({ countdown: 60 })

    var that = this
    this._timer = setInterval(function () {
      var cd = that.data.countdown - 1
      if (cd <= 0) {
        clearInterval(that._timer)
        that.setData({ countdown: 0 })
      } else {
        that.setData({ countdown: cd })
      }
    }, 1000)
  },

  // =================== Login ===================

  onLogin: function () {
    if (this.data.loginType === 'staffNo') {
      this._loginByStaffNo()
    } else {
      if (this.data.phoneLoginMode === 'password') {
        this._loginByPhonePassword()
      } else {
        this._loginByPhoneVerifyCode()
      }
    }
  },

  // ---- Staff No + Password Login ----
  _loginByStaffNo: function () {
    var staffNo = this.data.staffNo.trim()
    var password = this.data.password

    if (!staffNo) {
      wx.showToast({ title: '请输入工号', icon: 'none' })
      return
    }
    if (!password) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }

    var result = auth.staffLogin(staffNo, password)

    if (result.success) {
      // Check if must change password (first login)
      if (result.mustChangePassword) {
        wx.showModal({
          title: '首次登录',
          content: '检测到您使用默认密码登录，为保障账户安全，请修改密码后再继续使用。',
          showCancel: false,
          confirmText: '去修改密码',
          success: function () {
            wx.navigateTo({
              url: '/pages/change-password/change-password?staffNo=' + staffNo
            })
          }
        })
        return
      }

      this._handleLoginResult(result)
    } else {
      wx.showToast({ title: result.message || '登录失败', icon: 'none' })
    }
  },

  // ---- Phone + Password Login ----
  _loginByPhonePassword: function () {
    var phone = this.data.phone.trim()
    var password = this.data.password

    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!password) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }

    // Find user by phone
    var user = this._findUserByPhone(phone)
    if (!user) {
      wx.showToast({ title: '该手机号未注册', icon: 'none' })
      return
    }
    if (user.disabled) {
      wx.showToast({ title: '该账户已被禁用', icon: 'none' })
      return
    }
    if (user.role !== 'staff' && user.role !== 'owner') {
      wx.showToast({ title: '该账户无员工权限', icon: 'none' })
      return
    }
    if (user.password !== password) {
      wx.showToast({ title: '密码错误', icon: 'none' })
      return
    }

    // Login success
    var userInfo = {
      id: user.id,
      name: user.name || user.nickname,
      nickname: user.nickname,
      avatar: user.avatar || '',
      phone: user.phone,
      staffNo: user.staffNo,
      role: user.role,
      permissions: user.permissions || {}
    }

    var app = getApp()
    app.globalData.userInfo = userInfo
    app.globalData.role = user.role
    app.globalData.permissions = user.permissions || {}
    wx.setStorageSync('userInfo', userInfo)

    this._handleLoginResult({ success: true, user: userInfo })
  },

  // ---- Phone + Verify Code Login ----
  _loginByPhoneVerifyCode: function () {
    var phone = this.data.phone.trim()
    var verifyCode = this.data.verifyCode

    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!verifyCode) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    // Mock verify code is always 1234
    if (verifyCode !== '1234') {
      wx.showToast({ title: '验证码错误', icon: 'none' })
      return
    }

    // Find user by phone
    var user = this._findUserByPhone(phone)
    if (!user) {
      wx.showToast({ title: '该手机号未注册', icon: 'none' })
      return
    }
    if (user.disabled) {
      wx.showToast({ title: '该账户已被禁用', icon: 'none' })
      return
    }
    if (user.role !== 'staff' && user.role !== 'owner') {
      wx.showToast({ title: '该账户无员工权限', icon: 'none' })
      return
    }

    // Login success
    var userInfo = {
      id: user.id,
      name: user.name || user.nickname,
      nickname: user.nickname,
      avatar: user.avatar || '',
      phone: user.phone,
      staffNo: user.staffNo,
      role: user.role,
      permissions: user.permissions || {}
    }

    var app = getApp()
    app.globalData.userInfo = userInfo
    app.globalData.role = user.role
    app.globalData.permissions = user.permissions || {}
    wx.setStorageSync('userInfo', userInfo)

    this._handleLoginResult({ success: true, user: userInfo })
  },

  // ---- Find user by phone ----
  _findUserByPhone: function (phone) {
    if (!phone) return null

    // Search mock data
    try {
      var mockUser = require('../../mock/user')
      var users = (mockUser && mockUser.users) || []
      for (var i = 0; i < users.length; i++) {
        if (users[i].phone === phone) {
          return users[i]
        }
      }
    } catch (e) {}

    // Search stored users
    var storedUsers = wx.getStorageSync('users') || []
    for (var j = 0; j < storedUsers.length; j++) {
      if (storedUsers[j].phone === phone) {
        return storedUsers[j]
      }
    }

    return null
  },

  // ---- Handle login result ----
  _handleLoginResult: function (result) {
    if (result.success) {
      wx.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(function () {
        wx.navigateBack()
      }, 1000)
    } else {
      wx.showToast({ title: result.message || '登录失败', icon: 'none' })
    }
  }
})