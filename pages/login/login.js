var auth = require('../../utils/auth')

Page({
  data: {
    staffNo: '',
    password: ''
  },

  onStaffNoInput: function (e) {
    this.setData({ staffNo: e.detail.value })
  },

  onPasswordInput: function (e) {
    this.setData({ password: e.detail.value })
  },

  onLogin: function () {
    var staffNo = this.data.staffNo.trim()
    var password = this.data.password

    if (!staffNo) {
      wx.showToast({
        title: '请输入工号',
        icon: 'none'
      })
      return
    }

    if (!password) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      })
      return
    }

    var result = auth.staffLogin(staffNo, password)

    if (result.success) {
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
      setTimeout(function () {
        wx.navigateBack()
      }, 1000)
    } else {
      wx.showToast({
        title: result.message || '登录失败',
        icon: 'none'
      })
    }
  }
})
