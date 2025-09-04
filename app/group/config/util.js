
import util from "../../core/util";

export function checkNumber(v) {
    var s = v + "";
    s = s.replace(/[^\d.]/g, "");
    //必须保证第一位为数字而不是.
    s = s.replace(/^\./g, "");
    //保证只有出现一个.而没有多个.
    s = s.replace(/\.{2,}/g, ".");
    //保证.只出现一次，而不能出现两次以上
    s = s.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
    return s;
}

// 获取sku中的最大价格和最小价格
export function getMaxAndMin(sku) {
  let minTempData = Math.min.apply(Math, 
    sku.map(function(o) {
      return o.price
    })
  )
  let maxTempData = Math.max.apply(Math, 
    sku.map(function(o) {
      return o.price
    })
  )
  stringPrice = minTempData !== maxTempData ?  `${util.fen2yuan(minTempData, true)}-${util.fen2yuan(maxTempData, true)}` :  util.fen2yuan(minTempData, true)
  return stringPrice
}