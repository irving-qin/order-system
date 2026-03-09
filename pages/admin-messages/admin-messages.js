var auth = require('../../utils/auth')
var api = require('../../utils/api')
var util = require('../../utils/util')

Page({
  data: {
    messages: [],
    filteredMessages: [],
    currentTab: 'staff',
    showReply: false,
    replyingMessage: null,
    replyContent: '',
    role: ''
  },

  onLoad: function () {
    if (!auth.checkAdminAccess()) {
      return
    }
    var role = auth.getRole()
    this.setData({ role: role })
    this.loadMessages()
  },

  onShow: function () {
    if (auth.isStaff() || auth.isOwner()) {
      this.loadMessages()
    }
  },

  /**
   * Load feedbacks from API
   */
  loadMessages: function () {
    var that = this

    api.getFeedbacks('').then(function (feedbacks) {
      // Add display fields
      for (var i = 0; i < feedbacks.length; i++) {
        feedbacks[i].displayTime = util.formatTime(feedbacks[i].createTime)
        feedbacks[i].isUnread = feedbacks[i].status === 'submitted' || feedbacks[i].status === 'pending'
        if (feedbacks[i].replyTime) {
          feedbacks[i].displayReplyTime = util.formatTime(feedbacks[i].replyTime)
        }
      }

      that.setData({ messages: feedbacks })
      that.filterMessages()
    })
  },

  /**
   * Tab change handler
   */
  onTabChange: function (e) {
    var tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })
    this.filterMessages()
  },

  /**
   * Filter messages based on current tab
   */
  filterMessages: function () {
    var messages = this.data.messages
    var tab = this.data.currentTab
    var role = this.data.role

    var filtered = []
    for (var i = 0; i < messages.length; i++) {
      if (role === 'staff' && messages[i].target !== 'staff') {
        continue
      }
      if (messages[i].target === tab) {
        filtered.push(messages[i])
      }
    }

    this.setData({ filteredMessages: filtered })
  },

  /**
   * Mark message as read
   */
  onMarkRead: function (e) {
    var msgId = e.currentTarget.dataset.id
    var that = this

    api.updateFeedbackStatus(msgId, 'read', null).then(function () {
      wx.showToast({ title: '已标记已读', icon: 'success' })
      that.loadMessages()
    })
  },

  /**
   * Show reply input for a message
   */
  onReply: function (e) {
    var msgId = e.currentTarget.dataset.id
    var msg = null
    for (var i = 0; i < this.data.messages.length; i++) {
      if (this.data.messages[i].id === msgId) {
        msg = this.data.messages[i]
        break
      }
    }

    this.setData({
      showReply: true,
      replyingMessage: msg,
      replyContent: ''
    })
  },

  /**
   * Reply content input handler
   */
  onReplyInput: function (e) {
    this.setData({ replyContent: e.detail.value })
  },

  /**
   * Submit reply
   */
  onSubmitReply: function () {
    var msg = this.data.replyingMessage
    if (!msg) return

    var content = this.data.replyContent.trim()
    if (!content) {
      wx.showToast({ title: '请输入回复内容', icon: 'none' })
      return
    }

    var that = this
    api.updateFeedbackStatus(msg.id, 'replied', content).then(function () {
      wx.showToast({ title: '回复成功', icon: 'success' })
      that.setData({
        showReply: false,
        replyingMessage: null,
        replyContent: ''
      })
      that.loadMessages()
    })
  },

  /**
   * Cancel reply
   */
  onReplyCancel: function () {
    this.setData({
      showReply: false,
      replyingMessage: null,
      replyContent: ''
    })
  }
})
