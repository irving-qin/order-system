var api = require('../../utils/api')
var util = require('../../utils/util')
var mockUser = require('../../mock/user')

Page({
  data: {
    points: 0,
    pointsLog: [],
    showRules: false
  },

  onLoad: function () {
    this.loadPointsData()
  },

  loadPointsData: function () {
    var userInfo = api.getUserInfo()
    var points = 0
    var userId = ''
    if (userInfo) {
      points = userInfo.points || 0
      userId = userInfo.id || ''
    }

    // Load points log from per-user storage key, then fall back to mock data
    var allLogs = (userId ? wx.getStorageSync('pointsLog_' + userId) : null) || mockUser.pointsLog || []
    var userLogs = []
    for (var i = 0; i < allLogs.length; i++) {
      if (allLogs[i].userId === userId) {
        var log = allLogs[i]
        log.timeDisplay = util.formatTime(log.createTime)
        log.amountDisplay = log.amount > 0 ? ('+' + log.amount) : ('' + log.amount)
        log.iconType = log.type // earn, use, expire
        userLogs.push(log)
      }
    }

    this.setData({
      points: points,
      pointsLog: userLogs
    })
  },

  onToggleRules: function () {
    this.setData({
      showRules: !this.data.showRules
    })
  }
})
