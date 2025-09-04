import Ground from './module/workbanch/Ground'
import BusinessManage from './module/workbanch/BusinessManage'
import TeamManage from './module/companyManage/TeamManage'
import TeamClientManage from './module/companyManage/TeamClientManage'
import mainHome from './module/mainHome'
import TestRedux from "./module/example/TestRedux"
import LoginRouter from '../login/LoginRouter';
import PromoterRouter from '../promoter/PromoterRouter';
import IdentityRouter from "../Identity/IdentityRouter";
// 房地产
import RealEstate from "./module/RealEstate"
// 收藏夹
import MyFavorite from '../pages/myFavorite/router'
// 部分名片
import clerk from '../clerk/router'
// 名片编辑
import card from '../card/edite/router'
// 商品管理和货源管理
import GoodManage from '../pages/MerchantManage/router'
// 商品列表类型功能
import ProductList from '../pages/merchantDragonList/router'
// 订单管理（个人、商家）
import OrderManage from '../pages/OrderManage/router'
// 名片部分 -> 好难啊
import ClerkOther from '../pages/mainClerk/router'

//企业订单管理tab页面
//import OlderOrder from "../order/router";
//商品详情
import ProductRouter from "../product/ProductRouter";

//会员系统
import memberSystem from '../member/router';

//直播间
import LiveRouter from '../liveplay/router';

//消息
import ImMessage from '../message/router';

import Switch from "../switch/router";

//短视频
import ShortVideo from '../shortVideo/router';
import merchantCheckin from '../merchantCheckin/router';

export default Object.assign({},
    RealEstate,
    TeamClientManage,
    TeamManage,
    Ground,
    BusinessManage,
    MyFavorite,
    TestRedux ,
    LoginRouter,
    PromoterRouter,
    IdentityRouter,
    clerk,
    card,
    GoodManage,
    ProductList,
    OrderManage,
    mainHome,
    ClerkOther,
    //OlderOrder,
    ProductRouter,
    memberSystem,
    LiveRouter,
    ImMessage,
    Switch,
    ShortVideo,
    merchantCheckin
)
