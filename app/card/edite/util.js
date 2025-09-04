 export const isAuthority = (styleId, data) => {
  // 智控 - 旗舰 - 品牌 - 普通
  if (['mainStore', 'branchStore'].includes(data.merchantType)) {
      return true
  }
  else if (['ultimate'].includes(data.merchantType)) {
      if (['card_control', 'card_51', 'card_52'].includes(styleId)) {
          this.setState({
              popContent: '智控'
          })
          return false
      }
      return true
  }
  else if (['channel'].includes(data.merchantType)) {
      if (['card_black', 'card_violet', 'card_control', 'card_51', 'card_52'].includes(styleId)) {
          this.setState({
              popContent: '旗舰'
          })
          return false
      }
      return true
  }
  else if (['merchant'].includes(data.merchantType)) {
      if(!['card_blue'].includes(styleId)) {
          this.setState({
              popContent: styleId === 'card_yellow' ? '品牌' : '旗舰'
          })
          return false
      }
      return true
  }
}