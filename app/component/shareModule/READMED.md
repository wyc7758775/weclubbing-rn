### 1. 变量（功能组件）
ButtonMain和CoverView

* ButtonMain: 下面可变的按钮，根据实际需求来展示需要分享的按钮种类
* CoverView: 分享微信好友所需要使用的组件，有商家主页和普通商品已经房地产商品封面还有户型详情的区别
* TitleView: 分享的标题也是可变的。如果商品分享有佣金，分享得钱的话，得多少钱也是要展示出来的。

### 2. 配置
assets -> contants
如果需要添加新的地址需要按照之前的要求添加上去

### 3. 模块组件
renders
* MerchantCover: 主页的封面
* ProductCover: 商品的封面
* ShopTitle: 电商的标题

### 4. 其他
1. 关于contants.js中有多处重复的url，这个是为了以后的扩展性，谁知道之后他们的路径会不会拆开，所以多写一些是没有坏处的
2. 对于url的拼接，如果鸡哥接口没有问题，就是只拼接batchId, 如果没有的话，就按照以前的来拼接各种参数。

### 5. 传参定义
海报batchId获取到对象的参数遵循以前的传参名字和方式，小程序需要同时保留以前的方式，因为如果存不到batchId的话会用原来
的方式去生成


# 第二期
### 新增内容
* 把封装参数的逻辑分离到assets的packParams中。以后每次需要配置或者修改分享的参数都在这里进行配置就行。
* 把原生分享的逻辑封装到了ShareWechat中，绝大部分是不用关注这个地方
* 在indes.js中新增了采集接口相关的逻辑
* 调整了一些逻辑，让index.js可以通过ref曝露方法出去给那些单个，临散的分享进行分享。这样外面捞单的分享就可以通过ref来直接调用分享的功能了。


#### 其他页面
1. H5的相关链接 -> （包括朋友圈/链接两种都是H5的链接）
`env`: 表示测试服的链接。 `pro`: 表示正式服的链接
```js
// 1. 电商主页
const SHOPMARCHANTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/index',
    'pro': 'http://h5.vicpalm.com/weclubbing/index'
}
// 2. 房地产主页
const ESTATEMARCHANTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/index',
    'pro': 'http://h5.vicpalm.com/weclubbing/index'
}
// 3. 普通商品
const EVENTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/commodityShare',
    'pro': 'http://h5.vicpalm.com/weclubbing/commodityShare'
}

// 4. 房地产 - 户型
const LAYOUTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/estateType',
    'pro': 'http://h5.vicpalm.com/weclubbing/estateType'
}

// 5. 房地产 - 项目详情
const ESTATEPROJECTURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/commodityShare',
    'pro': 'http://h5.vicpalm.com/weclubbing/commodityShare'
}

// 6. 名片 - 首页
const CLERKURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/cardsIndex',
    'pro': 'http://h5.vicpalm.com/weclubbing/cardsIndex'
}
// 7. 品牌商直播
const PUSHLIVEURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/flvLive',
    'pro': 'http://h5.vicpalm.com/weclubbing/flvLive'
}
// 8. 客户端观看
const PULLLIVEURL = {
    'dev': 'http://h5.vicpalm.com/testprojectonline/flvLive',
    'pro': 'http://h5.vicpalm.com/weclubbing/flvLive'
}
```
2. 小程序链接
```js
const MINIMERCHANT = {
    'estate': 'pages/tabBar_index/business_homepage/business_homepage', // 房地产主页
    'merchant': 'pages/tabBar_index/business_homepage/business_homepage', // 电商主页
    'estateProject': 'pages/tabBar_index/business_detail/business_detail', // 房地产项目
    'shopProduct': 'pages/tabBar_index/business_detail/business_detail', // 普通商品
    'layout': 'estatePackage/pages/houseLayout/houseLayout', // 户型详情页面
    'clerk': 'pages/clerk/show/show',
    'pushLive': 'livePackage/pages/live/live',
    'pullLive': 'livePackage/pages/live/live'
}
```
3. 对应的参数
* 如果url后面只有batchId, 不要惊讶，不要奇怪，这个时候你们需要去通过接口来调用居然传参，来获取下面的参数
* _ 下划线表示 和
```js
let H5房产主页: {
    batchShare: app_userId_时间戳_随机数,
    higherLevelCode: '',
    installApp: true,
    shareCtx: IndustryConstant.APP_NAME,
    sharePath: 'index',
    merchantCode: '',
    homeTemplate: 'streamline',
}
let 小程序房产主页: {
    batchShare: app_userId_时间戳_随机数,
    higherLevelCode: '',
    installApp: true,
    shareId : null,
    shareType: type,
    appUrl: '&merchantCode='+merchantCode,
    userId : '',
    merchantCode: ''
}
let H5房地产项目_小程序房地产项目_H5普通商品_小程序普通商品 = {
    batchShare: app_userId_时间戳_随机数,
    higherLevelCode: '',
    installApp: true,
    eventCode: '',
    if (是全民赚佣) {
        clerk_code: ''
    }
}
let H5户型详情_小程序户型详情 = {
    batchShare: app_userId_时间戳_随机数,
    higherLevelCode: '',
    installApp: true,
    id: '',
    eventCode: ''
}
let H5名片_小程序名片 = {
    batchShare: app_userId_时间戳_随机数,
    higherLevelCode: '',
    installApp: true,
    shareCtx: IndustryConstant.APP_NAME,
    sharePath: "cardsIndex",
    cardId: id, // h5 使用
    workerId: id, // 小程序 使用
    shearId: extendId,
    installApp: true,
    clerk_code: userCode,

}
let H5直播间_小程序直播间 = {
    batchShare: app_userId_时间戳_随机数,
    higherLevelCode: '',
    installApp: true,
    roomId: extraData.roomId,
    channelCode: code,
    merchantCode: code,
    clerk_code: this.userCode
}
```

###其他未整合卡片
1.邀请企业入驻
```
path:/pages/tabBar_enter/settled_in/settled_in
从batchId中获取到对象有以下参数
@higherLevelCode
@recommender
@checkInType
@batchShare
```
#### 海报
1. 商品海报
```
path: pages/tabBar_index/business_detail/business_detail
scene: 'batchId=xxxx’
从batchId中获取到对象有以下参数
@clerk_code
@higherLevelCode
@eventCode
@batchShare
```

2. 邀请业务员海报
```
path: https://www.vicpalm.com/codeRules/clerk_apply/d?batchId="+data
从batchId中获取到对象有以下参数
@user
@id
@role
@batchShare
```

3. 邀请企业入驻海报
```
path: pages/tabBar_enter/settled_in/settled_in
scene:'batchId=xxxx’
从batchId中获取到对象有以下参数
@higherLevelCode
@promoterCode
@type
@batchShare
```

4. 直播间海报二维码
```
path: https://www.vicpalm.com/codeRules/live_life/d?batchId="+data
从batchId中获取到对象有以下参数
@user
@channelCode
@id
@clerk
@batchShare
```
5. 学习园地分享
```
path：pages/tabBar_user_center/learning_garden/learning_garden
H5：https://h5.vicpalm.com/weclubbing/learningClassify
从batchId中获取到对象有以下参数
@shareCtx
@sharePath
@pageId
@url
@type
@higherLevelCode
@installApp
```

5. 动态分享
path: "pages/business/dynamic_detail/dynamic_detail?batchId="+data
H5：http://h5.vicpalm.com/weclubbing/dynamic?batchId=?+data
从batchId中获取到对象有以下参数
@newsId
```

