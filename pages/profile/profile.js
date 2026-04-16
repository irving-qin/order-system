var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

var PHONE_REG = /^1[3-9]\d{9}$/

Page({
  data: {
    userInfo: null,
    isLoggedIn: false,
    role: 'guest',
    points: 0,
    showPreferences: false,
    preferences: {
      spicy: '',
      spicyLevel: 0,
      sweet: '',
      oily: '',
      defaultDineType: 'dine_in',
      allergens: []
    },
    birthdaySet: false,
    birthday: '',
    spicyOptions: ['不辣', '微辣', '中辣', '重辣'],
    sweetOptions: ['少糖', '正常', '多糖'],
    oilyOptions: ['少油', '正常', '多油'],
    dineTypeOptions: ['堂食', '外卖'],
    dineTypeValues: ['dine_in', 'takeout'],
    allergenOptions: ['花生', '虾', '蛋', '鱼', '乳制品', '大豆', '麸质', '坚果'],
    showNicknamePopup: false,
    editNickname: '',

    // Phone setting popup
    showPhonePopup: false,
    editPhone: '',
    editPhoneCode: '',
    phoneCountdown: 0,
    phoneTimer: null,

    // Agreement popup
    showAgreement: false,
    agreementText: '我是餐饮店协议',

    // Inline login form
    loginType: 'wechat',
    phone: '',
    verifyCode: '',
    countdown: 0,
    loginTimer: null
  },

  onShow: function () {
    this.refreshUserInfo()
    this.loadAgreementText()
  },

  onUnload: function () {
    if (this.data.loginTimer) {
      clearInterval(this.data.loginTimer)
    }
    if (this.data.phoneTimer) {
      clearInterval(this.data.phoneTimer)
    }
  },

  refreshUserInfo: function () {
    var app = getApp()
    var userInfo = app.globalData.userInfo || api.getUserInfo()
    if (userInfo) {
      var storedPrefs = wx.getStorageSync('preferences')
      var defaultPrefs = {
        spicy: '',
        spicyLevel: 0,
        sweet: '',
        oily: '',
        defaultDineType: 'dine_in',
        allergens: []
      }
      var preferences = storedPrefs || userInfo.preferences || defaultPrefs
      // Ensure allergens array exists
      if (!preferences.allergens) {
        preferences.allergens = []
      }
      var birthday = userInfo.birthday || wx.getStorageSync('birthday') || ''
      var birthdaySet = !!birthday

      this.setData({
        userInfo: userInfo,
        isLoggedIn: true,
        role: userInfo.role || 'guest',
        points: userInfo.points || api.getPointsBalance(),
        preferences: preferences,
        birthday: birthday,
        birthdaySet: birthdaySet
      })
    } else {
      this.setData({
        userInfo: null,
        isLoggedIn: false,
        role: 'guest',
        points: 0,
        birthdaySet: false,
        birthday: ''
      })
    }
  },

  onLogin: function () {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  onBirthdaySet: function () {
    if (this.data.birthdaySet) {
      return
    }
    var that = this
    wx.showModal({
      title: '设置生日',
      content: '生日一经绑定不可修改，是否继续？',
      confirmText: '选择日期',
      success: function (res) {
        if (res.confirm) {
          that.showDatePicker()
        }
      }
    })
  },

  showDatePicker: function () {
    var that = this
    // Use a date picker via page interaction
    // Since wx doesn't have a direct date picker API in JS, we use the picker component in wxml
    // Set a flag to show the picker
    that.setData({ showBirthdayPicker: true })
  },

  onBirthdayChange: function (e) {
    var birthday = e.detail.value
    var oldBirthday = this.data.birthday

    // If already set, don't allow change (business rule: birthday can only be set once)
    if (oldBirthday) {
      wx.showToast({
        title: '生日已绑定，不可修改',
        icon: 'none'
      })
      return
    }

    this._saveBirthday(birthday)
  },

  _saveBirthday: function (birthday) {
    var userInfo = this.data.userInfo
    if (userInfo) {
      userInfo.birthday = birthday
      api.saveUserInfo(userInfo)
      var app = getApp()
      app.globalData.userInfo = userInfo
    }
    wx.setStorageSync('birthday', birthday)
    this.setData({
      birthday: birthday,
      birthdaySet: true,
      showBirthdayPicker: false
    })
    wx.showToast({
      title: '生日已保存',
      icon: 'success'
    })
  },

  onPreferencesTap: function () {
    this.setData({
      showPreferences: !this.data.showPreferences
    })
  },

  onSpicySliderChange: function (e) {
    var level = e.detail.value
    var preferences = this.data.preferences
    preferences.spicyLevel = level
    preferences.spicy = this.data.spicyOptions[level]
    this.setData({ preferences: preferences })
    wx.setStorageSync('preferences', preferences)
    this.savePreferencesToUser(preferences)
  },

  onSweetChange: function (e) {
    var index = e.detail.value
    var preferences = this.data.preferences
    preferences.sweet = this.data.sweetOptions[index]
    this.setData({ preferences: preferences })
    wx.setStorageSync('preferences', preferences)
    this.savePreferencesToUser(preferences)
  },

  onOilyChange: function (e) {
    var index = e.detail.value
    var preferences = this.data.preferences
    preferences.oily = this.data.oilyOptions[index]
    this.setData({ preferences: preferences })
    wx.setStorageSync('preferences', preferences)
    this.savePreferencesToUser(preferences)
  },

  onAllergenToggle: function (e) {
    var allergen = e.currentTarget.dataset.allergen
    var preferences = this.data.preferences
    var allergens = preferences.allergens || []
    var index = allergens.indexOf(allergen)
    if (index > -1) {
      allergens.splice(index, 1)
    } else {
      allergens.push(allergen)
    }
    preferences.allergens = allergens
    this.setData({ preferences: preferences })
    wx.setStorageSync('preferences', preferences)
    this.savePreferencesToUser(preferences)
  },

  onDefaultDineChange: function (e) {
    var index = e.detail.value
    var preferences = this.data.preferences
    preferences.defaultDineType = this.data.dineTypeValues[index]
    this.setData({ preferences: preferences })
    wx.setStorageSync('preferences', preferences)
    this.savePreferencesToUser(preferences)
  },

  savePreferencesToUser: function (preferences) {
    var userInfo = this.data.userInfo
    if (userInfo) {
      userInfo.preferences = preferences
      api.saveUserInfo(userInfo)
      var app = getApp()
      app.globalData.userInfo = userInfo
    }
  },

  // =================== Avatar ===================

  onChangeAvatar: function () {
    if (!this.data.isLoggedIn) return
    var that = this
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        var tempFiles = res.tempFiles
        if (!tempFiles || tempFiles.length === 0) return
        var tempPath = tempFiles[0].tempFilePath

        var userInfo = that.data.userInfo
        userInfo.avatar = tempPath
        api.saveUserInfo(userInfo)
        var app = getApp()
        app.globalData.userInfo = userInfo

        that.setData({ userInfo: userInfo })
        wx.showToast({ title: '头像已更新', icon: 'success' })
      }
    })
  },

  // =================== Nickname ===================

  onShowNicknameEdit: function () {
    if (!this.data.isLoggedIn) return
    this.setData({
      showNicknamePopup: true,
      editNickname: this.data.userInfo.nickname || this.data.userInfo.name || ''
    })
  },

  onNicknameInput: function (e) {
    this.setData({ editNickname: e.detail.value })
  },

  onCancelNickname: function () {
    this.setData({ showNicknamePopup: false, editNickname: '' })
  },

  onConfirmNickname: function () {
    var nickname = this.data.editNickname.trim()
    if (!nickname) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' })
      return
    }

    var userInfo = this.data.userInfo
    userInfo.nickname = nickname
    api.saveUserInfo(userInfo)
    var app = getApp()
    app.globalData.userInfo = userInfo

    this.setData({
      userInfo: userInfo,
      showNicknamePopup: false,
      editNickname: ''
    })
    wx.showToast({ title: '昵称已更新', icon: 'success' })
  },

  // =================== Phone Setting ===================

  onShowPhoneEdit: function () {
    if (!this.data.isLoggedIn) return
    this.setData({
      showPhonePopup: true,
      editPhone: '',
      editPhoneCode: ''
    })
  },

  onEditPhoneInput: function (e) {
    this.setData({ editPhone: e.detail.value })
  },

  onEditPhoneCodeInput: function (e) {
    this.setData({ editPhoneCode: e.detail.value })
  },

  onEditPhoneSendCode: function () {
    var phone = this.data.editPhone
    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (this.data.phoneCountdown > 0) return

    wx.showToast({ title: '验证码已发送', icon: 'success' })
    this.setData({ phoneCountdown: 60 })
    var that = this
    var timer = setInterval(function () {
      var cd = that.data.phoneCountdown - 1
      if (cd <= 0) {
        clearInterval(that.data.phoneTimer)
        that.setData({ phoneCountdown: 0, phoneTimer: null })
      } else {
        that.setData({ phoneCountdown: cd })
      }
    }, 1000)
    this.setData({ phoneTimer: timer })
  },

  onCancelPhone: function () {
    this.setData({ showPhonePopup: false, editPhone: '', editPhoneCode: '' })
    if (this.data.phoneTimer) {
      clearInterval(this.data.phoneTimer)
      this.setData({ phoneCountdown: 0, phoneTimer: null })
    }
  },

  onConfirmPhone: function () {
    var phone = this.data.editPhone.trim()
    var code = this.data.editPhoneCode.trim()

    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!code) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    if (code !== '1234') {
      wx.showToast({ title: '验证码错误', icon: 'none' })
      return
    }

    var that = this
    var currentUser = this.data.userInfo

    // If same phone, no change needed
    if (currentUser.phone === phone) {
      wx.showToast({ title: '手机号未变更', icon: 'none' })
      return
    }

    // Check if another user has this phone
    var existingPhoneUser = this._findUserByPhone(phone)

    if (existingPhoneUser && existingPhoneUser.id !== currentUser.id) {
      // Phone belongs to another account, offer merge
      wx.showModal({
        title: '发现已有账户',
        content: '手机号 ' + phone + ' 已关联账户「' + existingPhoneUser.nickname + '」，是否与当前账户「' + currentUser.nickname + '」合并？\n\n合并后地址、收藏、积分等数据将合为一体。',
        confirmText: '合并账户',
        cancelText: '不合并',
        confirmColor: '#07C160',
        success: function (res) {
          if (res.confirm) {
            var merged = that._mergeAccounts(currentUser, existingPhoneUser)
            that._completePhoneBind(merged)
          } else {
            that._showPhoneKeepChoice(currentUser, existingPhoneUser, phone)
          }
        }
      })
      return
    }

    // No conflict, just bind the phone
    currentUser.phone = phone
    that._completePhoneBind(currentUser)
  },

  _showPhoneKeepChoice: function (currentUser, phoneUser, phone) {
    var that = this
    var items = [
      '保留手机号账户「' + phoneUser.nickname + '」',
      '保留当前账户并绑定此手机号'
    ]
    wx.showActionSheet({
      itemList: items,
      success: function (res) {
        if (res.tapIndex === 0) {
          that._completePhoneBind(phoneUser)
        } else {
          // Keep current, bind new phone (remove phone from old user)
          var oldUser = JSON.parse(JSON.stringify(phoneUser))
          oldUser.phone = ''
          api.saveUserInfo(oldUser)
          currentUser.phone = phone
          that._completePhoneBind(currentUser)
        }
      }
    })
  },

  _completePhoneBind: function (userInfo) {
    api.saveUserInfo(userInfo)
    var app = getApp()
    app.globalData.userInfo = userInfo
    app.globalData.role = userInfo.role || 'guest'
    app.globalData.permissions = userInfo.permissions || {}

    this.setData({
      showPhonePopup: false,
      editPhone: '',
      editPhoneCode: ''
    })
    if (this.data.phoneTimer) {
      clearInterval(this.data.phoneTimer)
      this.setData({ phoneCountdown: 0, phoneTimer: null })
    }

    this.refreshUserInfo()
    wx.showToast({ title: '手机号已绑定', icon: 'success' })
  },

  navigateTo: function (e) {
    var url = e.currentTarget.dataset.url
    if (!this.data.isLoggedIn) {
      wx.navigateTo({
        url: '/pages/register/register'
      })
      return
    }
    wx.navigateTo({
      url: url
    })
  },

  // =================== Inline Login ===================

  onLoginTabChange: function (e) {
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
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (this.data.countdown > 0) return

    wx.showToast({ title: '验证码已发送', icon: 'success' })
    this.setData({ countdown: 60 })
    var that = this
    var timer = setInterval(function () {
      var cd = that.data.countdown - 1
      if (cd <= 0) {
        clearInterval(that.data.loginTimer)
        that.setData({ countdown: 0, loginTimer: null })
      } else {
        that.setData({ countdown: cd })
      }
    }, 1000)
    this.setData({ loginTimer: timer })
  },

  onPhoneLogin: function () {
    var phone = this.data.phone
    var code = this.data.verifyCode

    if (!phone || !PHONE_REG.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!code) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    if (code !== '1234') {
      wx.showToast({ title: '验证码错误', icon: 'none' })
      return
    }

    var that = this
    var currentUser = api.getUserInfo()
    var existingPhoneUser = this._findUserByPhone(phone)

    // Check if user is disabled
    if (existingPhoneUser && existingPhoneUser.disabled) {
      wx.showToast({ title: '该账户已被禁用', icon: 'none' })
      return
    }

    // Check if user is deleted
    if (existingPhoneUser && existingPhoneUser.deleted) {
      wx.showToast({ title: '该账户已被删除', icon: 'none' })
      return
    }

    // Case 1: Phone already belongs to an existing account
    if (existingPhoneUser) {
      // Sub-case: Currently logged in as a different user (e.g. WeChat) → ask to merge
      if (currentUser && currentUser.id !== existingPhoneUser.id) {
        wx.showModal({
          title: '发现已有账户',
          content: '手机号 ' + phone + ' 已关联账户「' + existingPhoneUser.nickname + '」，是否与当前账户「' + currentUser.nickname + '」合并？\n\n合并后地址、收藏、积分等数据将合为一体。',
          confirmText: '合并账户',
          cancelText: '不合并',
          confirmColor: '#07C160',
          success: function (res) {
            if (res.confirm) {
              var merged = that._mergeAccounts(currentUser, existingPhoneUser)
              that._completeLogin(merged)
            } else {
              // Not merge → choose which to keep
              that._showKeepChoice(currentUser, existingPhoneUser)
            }
          }
        })
        return
      }
      // Sub-case: Same user or no current session → just log in
      that._completeLogin(existingPhoneUser)
      return
    }

    // Case 2: Phone not found
    if (currentUser) {
      // Bind phone to current WeChat-only user
      currentUser.phone = phone
      that._completeLogin(currentUser)
    } else {
      // Create new user
      that._completeLogin({
        id: 'user_' + util.generateId(),
        phone: phone,
        nickname: '用户' + phone.slice(-4),
        avatar: '/images/avatars/default.png',
        role: 'guest',
        points: 0,
        balance: 0,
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
      })
    }
  },

  onWechatLogin: function () {
    var currentUser = api.getUserInfo()
    if (currentUser) {
      this._completeLogin(currentUser)
    } else {
      this._completeLogin({
        id: 'user_' + util.generateId(),
        phone: '',
        nickname: '微信用户',
        avatar: '/images/avatars/default.png',
        role: 'guest',
        points: 0,
        balance: 0,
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
      })
    }
  },

  // ---- Keep-one dialog when user declines merge ----

  _showKeepChoice: function (currentUser, phoneUser) {
    var that = this
    var items = [
      '保留手机号账户「' + phoneUser.nickname + '」',
      '保留当前账户「' + currentUser.nickname + '」'
    ]
    wx.showActionSheet({
      itemList: items,
      success: function (res) {
        if (res.tapIndex === 0) {
          that._completeLogin(phoneUser)
        } else {
          that._completeLogin(currentUser)
        }
      },
      fail: function () {
        // Cancelled → do nothing, stay on login screen
      }
    })
  },

  // ---- Merge two accounts into one ----

  _mergeAccounts: function (userA, userB) {
    // Primary = phoneUser (userB), secondary = wechatUser (userA)
    var primary = JSON.parse(JSON.stringify(userB))

    // Merge addresses (deduplicate by id)
    var addrMap = {}
    var addrsA = userA.addresses || []
    var addrsB = primary.addresses || []
    var i
    for (i = 0; i < addrsB.length; i++) {
      addrMap[addrsB[i].id] = addrsB[i]
    }
    for (i = 0; i < addrsA.length; i++) {
      if (!addrMap[addrsA[i].id]) {
        addrMap[addrsA[i].id] = addrsA[i]
      }
    }
    var mergedAddrs = []
    for (var ak in addrMap) {
      if (addrMap.hasOwnProperty(ak)) mergedAddrs.push(addrMap[ak])
    }
    // Cap at 10
    if (mergedAddrs.length > 10) mergedAddrs = mergedAddrs.slice(0, 10)
    primary.addresses = mergedAddrs

    // Merge favorites (deduplicate)
    var favSet = {}
    var favsA = userA.favorites || []
    var favsB = primary.favorites || []
    for (i = 0; i < favsB.length; i++) favSet[favsB[i]] = true
    for (i = 0; i < favsA.length; i++) favSet[favsA[i]] = true
    primary.favorites = Object.keys(favSet)

    // Sum points and balance (balance capped at < 50,000,000)
    primary.points = (primary.points || 0) + (userA.points || 0)
    var mergedBalance = (primary.balance || 0) + (userA.balance || 0)
    if (mergedBalance < 0) mergedBalance = 0
    if (mergedBalance >= 50000000) mergedBalance = 49999999
    primary.balance = mergedBalance

    // Merge preferences: keep primary's, but merge allergens
    var prefA = userA.preferences || {}
    var prefB = primary.preferences || {}
    var allergenSet = {}
    var allA = prefA.allergens || []
    var allB = prefB.allergens || []
    for (i = 0; i < allB.length; i++) allergenSet[allB[i]] = true
    for (i = 0; i < allA.length; i++) allergenSet[allA[i]] = true
    prefB.allergens = Object.keys(allergenSet)
    primary.preferences = prefB

    // Keep birthday if either has one
    if (!primary.birthday && userA.birthday) {
      primary.birthday = userA.birthday
    }

    // Keep phone from primary (it's the phone account)
    // Keep avatar: if primary is default and secondary isn't, use secondary's
    if (primary.avatar === '/images/avatars/default.png' && userA.avatar && userA.avatar !== '/images/avatars/default.png') {
      primary.avatar = userA.avatar
    }

    return primary
  },

  // ---- Complete login: save user, reset form, refresh ----

  _completeLogin: function (userInfo) {
    api.saveUserInfo(userInfo)
    var app = getApp()
    app.globalData.userInfo = userInfo
    app.globalData.role = userInfo.role || 'guest'
    app.globalData.permissions = userInfo.permissions || {}

    wx.showToast({ title: '登录成功', icon: 'success' })

    this.setData({ phone: '', verifyCode: '', countdown: 0 })
    if (this.data.loginTimer) {
      clearInterval(this.data.loginTimer)
      this.setData({ loginTimer: null })
    }

    this.refreshUserInfo()
  },

  // ---- Find existing user by phone ----

  _findUserByPhone: function (phone) {
    if (!phone) return null

    // Search mock data
    try {
      var mockUser = require('../../mock/user')
      var users = (mockUser && mockUser.users) || []
      for (var i = 0; i < users.length; i++) {
        if (users[i].phone === phone) {
          return JSON.parse(JSON.stringify(users[i]))
        }
      }
    } catch (e) {}

    // Search stored users
    var storedUsers = wx.getStorageSync('allUsers') || []
    for (var j = 0; j < storedUsers.length; j++) {
      if (storedUsers[j].phone === phone) {
        return storedUsers[j]
      }
    }

    return null
  },

  // =================== Agreement ===================

  loadAgreementText: function () {
    var text = wx.getStorageSync('agreement_text')
    if (text) {
      this.setData({ agreementText: text })
    }
  },

  onShowAgreement: function () {
    this.loadAgreementText()
    this.setData({ showAgreement: true })
  },

  onCloseAgreement: function () {
    this.setData({ showAgreement: false })
  },

  onStaffLogin: function () {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  onLogout: function () {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: function (res) {
        if (res.confirm) {
          auth.logout()
          that.refreshUserInfo()
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  }
})
