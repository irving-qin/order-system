Component({
  properties: {
    dish: {
      type: Object,
      value: {
        id: '',
        name: '',
        description: '',
        thumbnail: '',
        price: 0,
        tags: [],
        hotTag: null,
        salesCount: 0
      }
    },
    quantity: {
      type: Number,
      value: 0
    },
    isFavorite: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    onAdd: function () {
      this.setData({
        quantity: this.data.quantity + 1
      });
      this.triggerEvent('add', { dish: this.data.dish });
    },

    onMinus: function () {
      if (this.data.quantity > 0) {
        this.setData({
          quantity: this.data.quantity - 1
        });
        this.triggerEvent('minus', { dish: this.data.dish });
      }
    },

    onImageTap: function () {
      this.triggerEvent('detail', { dish: this.data.dish });
    },

    onFavoriteTap: function () {
      this.triggerEvent('favorite', { dish: this.data.dish });
    }
  }
});
