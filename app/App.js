"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';

import {BackHandler, DeviceEventEmitter, Platform, View, Easing, Animated, AppState} from 'react-native';

import { StackNavigator } from 'react-navigation';

// 初始化IndexDB
import IndexDB from './core/indexDB/index'


import Help from './Help';
import HtmlContent from './HtmlContent';
import MineLearningHtml from './study/MineLearningHtml';
import Scan from './Scan';

import Main from './Main';
import otherRouter from "./router/index";
import MineChangePassword from './MineChangePassword';
import NewAddress from "./NewAddress";
import MineAddressView from "./MineAddressView";
import AddDefaultTabBar from "./AddDefaultTabBar";

import MineProfile from './MineProfile';
import MineResetPassword from './MineResetPassword';
import MineResetPayPassword from './MineResetPayPassword';
import MineWallet from './wallet/MineWallet';
import MineQrcode from "./MineQrcode";
import EnterpriseQrCode from "./EnterpriseQrCode";
import MineQrcodePicture from "./MineQrcodePicture";
import MerchantClerkQrcode from "./card/MerchantClerkQrcode";
import Setting from "./Setting";
import CitySelect from "./CitySelect";
import SearchBusinessCard from "./search/SearchBusinessCard";
import ShareQrcode from "./ShareQrcode";

import Location from "./Location";
import LocationFullScreen from "./LocationFullScreen";
import LocationSelect from "./LocationSelect";
import MineAddress from "./MineAddress";

import MineNickName from "./MineNickName";
import MFlatList from "./component/MFlatList";
import PayPasswordSet from "./PayPasswordSet"
import TimeSelectView from "./TimeSelectView";
import MediaPageView from "./component/MediaPageView";
import api from "./core/api";
import MineRemoveAccount from "./MineRemoveAccount";
import AppUtils from "./AppUtils";
import CustomerServicePage from "./CustomerServicePage";
import MineLearningGardenManager from "./study/MineLearningGardenManager";
import MineMoreLearning from "./study/MineMoreLearning";
import MineLearningGarden from "./study/MineLearningGarden";
import MerchantAlbumManager from "./MerchantAlbumManager";
import MineMerchantManage from "./MineMerchantManage";
import MainMerchant from "./MainMerchant";
import MerChantHomeBank from "./MerChantHomeBank";
import MerChantBankTagList from "./MerChantBankTagList";
import TagListMerChant from "./TagListMerChant";
import MineMerchantManageEditItem from "./MineMerchantManageEditItem";
import MainRelatedbusinesses from "./MainRelatedbusinesses";


import MerchantCredentialManage from "./MerchantCredentialManage";
import MerchantCertificate from "./MerchantCertificate";
import SearchHistory from "./search/SearchHistory";
import MerchantAlbum from "./MerchantAlbum";
import SearchAllContentPage from "./search/SearchAllContentPage";
import SearchMerchantBusinessCard from "./search/SearchMerchantBusinessCard";
import CustomerOrderDetail from "./order/CustomerOrderDetail";
import MerchantOrderDetail from "./order/MerchantOrderDetail";
import EventOrderPaySuccess from "./order/EventOrderPaySuccess";
import MerChantHomeActivity from "./MainHome/component/MerChantHomeActivity";
import MerchantStockManager from "./MerchantStockManager";
import MerchantActNewComplete from "./MerchantActNewComplete";
import MerchantOrderManager from "./order/MerchantOrderManager";
import MerchantOrderManagerFinish from "./order/MerchantOrderManagerFinish";
import OrderNumberSubmit from "./order/OrderNumberSubmit";
import MerchantProductAttendList from "./MerchantProductAttendList";
import ExpressDetail from "./ExpressDetail";
import MerchantDynamicPage from "./merchantNews/MerchantDynamicPage";
import MerchantClerk from "./card/MerchantClerk";
import MerchantClerkBrowsingHistory from "./card/MerchantClerkBrowsingHistory";
import MerchantClerkFavoritePersonMine from "./card/MerchantClerkFavoritePersonMine";
import MerchantClertEdit from "./card/MerchantClertEdit";
import MerchantClertDetail from "./card/MerchantClertDetail";
import MerchantClerkSearch from "./card/MerchantClerkSearch";
import MerchantCardHolderDetails from "./card/MerchantCardHolderDetails";
import MerchantsChannelRelevantOnSale from "./channel/ChannelSourceManagement/MerchantsChannelRelevantOnSale";

import MerchantNewsAdd from "./merchantNews/MerchantNewsAdd";
import MerchantExhibition from "./merchantNews/MerchantExhibition";
import MerchantClerkManager from "./card/MerchantClerkManager";
import MerchantClerkApplyList from "./card/MerchantClerkApplyList";
import MerchantClertApply from "./card/MerchantClertApply";
import MerchantClertNoteList from "./card/MerchantClertNoteList";
import MerchantClertNoteNew from "./card/MerchantClertNoteNew";
import MerChantBankTagListSelect from "./MerChantBankTagListSelect";

import MerchantsChannelAgentApplyList from "./channel/MerchantsChannelAgentApplyList";
import MerchantsChannelSourceManagement from "./channel/ChannelSourceManagement/MerchantsChannelSourceManagement";
import MerchantsChannelSourceApply from "./channel/ChannelSourceManagement/MerchantsChannelSourceApply";
import MerchantsChannelCooperator from "./channel/MerchantsChannelCooperator";
import MerchantsChannelPendingNotice from "./channel/MerchantsChannelPendingNotice";
import MerchantsChannelAgentManagement from "./channel/MerchantsChannelAgentManagement";
import MerchantsChannelBusinessStars from "./channel/MerchantsChannelBusinessStars";
import MerchantsChannelSelectAgency from "./channel/MerchantsChannelSelectAgency";
import MerchantsChannelProxyRecord from "./channel/MerchantsChannelProxyRecord";
import GroupGoodsManagement from "./pages/goodsManage/GroupGoodsManagement";
import GroupApplicationForAgencyApply from "./group/GroupApplicationForAgencyApply"
import GroupCommanderSourcePlaza from "./group/GroupCommanderSourcePlaza";
import GroupSourcePlazaExample from "./group/GroupSourcePlazaExample";

import MainClerk from "./pages/mainClerk/MainClerk";
import IMMessageNoticeClass from "./huanxinim/IMMessageNoticeClass";
import IMSingleChatPage from "./message/page/IMSingleChatPage";
import IMGroupChatPage from "./message/page/IMGroupChatPage";
import ChatExample from "./message/page/ChatExample";
import IMChooseaFriend from "./huanxinim/IMChooseaFriend";
import IMSendTheBabyPage from "./huanxinim/IMSendTheBabyPage";
import IMMerchantClerksManager from "./huanxinim/IMMerchantClerksManager";
import AgentGroupChatSettings from "./huanxinim/AgentGroupChatSettings";
import SelectTheCardList from "./huanxinim/SelectTheCardList";
import IMCreateAgroupList from "./huanxinim/IMCreateAgroupList";
import IMSelectBusinessList from "./huanxinim/IMSelectBusinessList";
import IMNicknameImageCardList from "./huanxinim/IMNicknameImageCardList";
import WebViewZoom from "./huanxinim/WebViewZoom";
import CameraRecordScreen from "./message/component/shortVideo/CameraRecordScreen";
import shareIm from "./message/shareIm";
import groupList from "./message/shareIm/grouplist";
import IMCheckMoreGroupMember from "./message/page/relation/IMCheckMoreGroupMember";
import IMSessionList from "./message/page/sessionlist/IMSessionList";
import SessionSearchView from './message/page/search/SearchSessionList'

import LivePalyRoomView from "./liveplay/LivePalyRoomView";
import LivePushRoomView from "./liveplay/LivePushRoomView";
import LiveRecordedList from "./liveplay/page/LiveRecordedList";
import PreBroadcastManageList from "./liveplay/page/PreBroadcastManageList";
import LiveInfoEditor from "./liveplay/page/LiveInfoEditor";
import LiveForDetails from "./liveplay/page/LiveForDetails";
import LiveBarrageView from "./liveplay/LiveBarrageView";
import LiveRightsManagement from "./liveplay/LiveRightsManagement";
import LiveManagementListView from "./liveplay/LiveManagementListView";
import LIveStudioSettings from "./liveplay/LIveStudioSettings";

import MyFocusShop from "./workbench/MyFocusShop";
import MyBrowseRecordLists from "./workbench/MyBrowseRecordLists";

import PlayVideoView from "./PlayVideoView";
import Refresh from "./Refresh";
import MineMerchantManageEditAdrr from "./MineMerchantManageEditAdrr";
import MerchantSearchList from "./search/MerchantSearchList";
import SearchProduct from "./search/SearchProduct";
import MineLearningWordPlayerPage from "./MineLearningWordPlayerPage";
import MerchantActivityNewTagSelect from "./MerchantActivityNewTagSelect";
import MerchantClerkOccasionDetail from "./card/MerchantClerkOccasionDetail";

import MerchantClerkOccasionNew from "./card/MerchantClerkOccasionNew";
import MerchantClerkTempNew from "./card/MerchantClerkTempNew";
import MerchantClerkFavorite from "./card/MerchantClerkFavorite";
import MerchantClerkOccasionQrcode from "./card/MerchantClerkOccasionQrcode";
import MerchantClerkOccasionJoin from "./card/MerchantClerkOccasionJoin";
import MerchantClerkOccasionEditInfo from "./card/MerchantClerkOccasionEditInfo";
import MineMerchantManageEditItemSimulation from "./MineMerchantManageEditItemSimulation";
import WalletBankCardNew from "./wallet/WalletBankCardNew";
import BankCardNew from "./wallet/BankCardNew";
import BankCardNewCompany from "./wallet/BankCardNewCompany";
import BankCardNewPersonal from "./wallet/BankCardNewPersonal";
import MineBankCardManager from "./wallet/MineBankCardManager";
import MineBankCardList from "./wallet/MineBankCardList";
import WalletCashWthdrawal from "./wallet/WalletCashWthdrawal";
import WalletPaymentOfOrders from "./wallet/WalletPaymentOfOrders";
import WalletPaymentOfOrdersPayDetail from "./wallet/WalletPaymentOfOrdersPayDetail";
import SettlementOutstandingDetail from "./wallet/SettlementOutstandingDetail";
import WalletWithdrawalCompanyHistory from "./wallet/WalletWithdrawalCompanyHistory";
import WalletSettlementCardHistoryDetail from "./wallet/WalletSettlementCardHistoryDetail";
import WalletSettlementWithdrawalCompany from "./wallet/WalletSettlementWithdrawalCompany";
import WalletSettlementCardHistory from "./wallet/WalletSettlementCardHistory";
import WalletSettlementWaitingBill from "./wallet/WalletSettlementWaitingBill";
import WalletSettlementOutstandingOrder from "./wallet/WalletSettlementOutstandingOrder";
import UserThirdPathPay from "./UserThirdPathPay";
import BankCardCamera from "./wallet/BankCardCamera";
import IdCardCamera from "./wallet/IdCardCamera";
import ProductAfterService from "./order/ProductAfterService";
import ProductAfterServiceReturn from "./order/ProductAfterServiceReturn";
import HelpVersion from "./HelpVersion";
import SubmitLogisticsNumber from "./order/SubmitLogisticsNumber";
import ScanLogistics from "./order/ScanLogistics";
import MerchantReturnLogisticsAgree from "./order/MerchantReturnLogisticsAgree";
import UploadLogisticsInfo from "./order/UploadLogisticsInfo";
import MerchantClerkMineCompany from "./card/MerchantClerkMineCompany";
import AliyunPlayView from "./AliyunPlayView";
import SearchMerchantOnly from "./search/SearchMerchantOnly";
import MerchantChannelSpecificationMgr from "./channel/MerchantChannelSpecificationMgr";

import AgentManagerList from "./group/AgentManagerList";
import TeamManagerDetails from "./group/TeamManagerDetails";
import TeamSalesman from "./group/TeamSalesman";
import TeamSalesmanDetails from "./group/TeamSalesmanDetails";

import GroupGoodsDetail from "./group/GroupGoodsDetail";

import GroupAgentSpecificationMgr from "./group/GroupAgentSpecificationMgr";
//ly
import WalletCashWithDrawalFinish from "./wallet/WalletCashWithDrawalFinish";
import TeamRecruitNormalPoster from "./group/TeamRecruitNormalPoster";
import ShoppingCartPaySuccess from "./shoppingcart/ShoppingCartPaySuccess";
import ShoppingCartSubmit from './shoppingcart/ShoppingCartSubmit';
import ShoppingCartList from "./shoppingcart/ShoppingCartList";
import ShareInvitationPoster from "./ShareInvitationPoster";
import MerchantsChannelSourceAgentManagent from "./channel/MerchantsChannelSourceAgentManagent";
import MineAgent from "./MineAgent";
import MineAgentInvite from "./MineAgentInvite";
import ProductSourceNew from "./channel/ChannelSourceManagement/ProductSourceNew";
import ProductSourceNewVirtual from "./channel/ChannelSourceManagement/ProductSourceNewVirtual";
import ShareAppDowload from "./ShareAppDowload";
import MineAgentGuideIn from "./MineAgentGuideIn";
import MainProduct from "./MainProduct";
import ProductSourceMgr from "./group/ProductSourceMgr";
import ProductSourceList from "./group/ProductSourceList";
import ActivityTypeSelect from "./pages/goodsManage/ActivityTypeSelect";
import ActivityTypeAndProductTypeSelect from "./pages/goodsManage/selfSell/ActivityTypeAndProductTypeSelect";
import ActivityAndProductNew from "./pages/goodsManage/selfSell/ActivityAndProductNew";
import ActivityAndProductNewVirtual from "./pages/goodsManage/selfSell/ActivityAndProductNewVirtual";
import MerchantChannelEnterFiles from "./channel/MerchantChannelEnterFiles";
import TeamSalesmanRecruitPublic from "./group/TeamSalesmanRecruitPublic";
import TeamRecruitSquare from "./group/TeamRecruitSquare";
import TeamRecruitSquareExample from "./group/TeamRecruitSquareExample";
import TeamManageHome from "./group/TeamManageHome";
import ProductNewSpecification from "./pages/goodsManage/ProductNewSpecification";
import ProductNewSpecificationVirtual from "./pages/goodsManage/ProductNewSpecificationVirtual";
import ProductUpdateSellToAgent from "./channel/ProductUpdateSellToAgent";
import TeamRecruitDynamicDetail from "./group/TeamRecruitDynamicDetail";
import SharePoster from "./SharePoster";
import ProductActivityNew from "./pages/goodsManage/ProductActivityNew";
import ProductActivityNewSpecification from "./pages/goodsManage/ProductActivityNewSpecification";
import ProductEdit from "./channel/ChannelSourceManagement/ProductEdit";
import ProductEditVirtual from "./channel/ChannelSourceManagement/ProductEditVirtual";
import ProductEditSpecification from "./group/ProductEditSpecification";
import ProductEditSpecificationVirtual from "./group/ProductEditSpecificationVirtual";
import ActivityEdit from "./pages/goodsManage/ActivityEdit";
import ActivityEditSpecification from "./pages/goodsManage/ActivityEditSpecification";
import TeamRecruitShare from "./group/TeamRecruitShare";
import RelevantGroupSalse from "./channel/ChannelSourceManagement/RelevantGroupSalse";
import RelevantSelfSales from "./channel/ChannelSourceManagement/RelevantSelfSales";
import GroupSourcePlazaSearch from "./group/GroupSourcePlazaSearch";
import ProductNewComplete from "./group/ProductNewComplete";
import ActivityProductAgentChangeList from "./group/ActivityProductAgentChangeList";
import ProductSourceUpdateAgentList from "./group/ProductSourceUpdateAgentList";
import ShoppingCartSubmitAddress from "./shoppingcart/ShoppingCartSubmitAddress";
import ShoppingCartNewOders from "./shoppingcart/ShoppingCartNewOders";
import ShoppingCartCouponSelect from "./shoppingcart/ShoppingCartCouponSelect";
import TeamRecruitManage from "./group/TeamRecruitManage";
import PermissionMerchants from "./permission/PermissionMerchants";
import PermissionMerchantManager from "./permission/PermissionMerchantManager";
import MerchantApplicationAgencyMgr from "./channel/MerchantApplicationAgencyMgr";
import PermissionOrderDeliver from "./permission/PermissionOrderDeliver";
import PermissionOrderFinish from "./permission/PermissionOrderFinish";
import PermissionOrderUnUsed from "./permission/PermissionOrderUnUsed";
import PermissionOrderUnDeliver from "./permission/PermissionOrderUnDeliver";
import PermissionOrderIssue from "./permission/PermissionOrderIssue";
import MerchantHiddenDetail from "./MerchantHiddenDetail";
import MessageNoticeSet from "./noticemessege/MessageNoticeSet";
import MessageService from "./noticemessege/MessageService";
import RadarMessage from "./noticemessege/RadarMessage";
import MessageTipsData from "./noticemessege/MessageTipsData";
import GroupApplicationForAgency from "./group/GroupApplicationForAgency";
import GroupGoodsAlreadyEndPage from "./group/GroupGoodsAlreadyEndPage";
import PageSelfGoods from "./pages/goodsManage/selfSell/pageSelfGoods";
import PageAgentGoods from "./pages/goodsManage/agent/pageAgentGoods";
import MerchantsChannelCooperativeAgent from "./channel/MerchantsChannelCooperativeAgent";
import LogisticsDetail from "./logistics/LogisticsDetail";

import FreightList from "./express/FreightList";
import AddFreight from "./express/AddFreight";
import UseFreight from "./express/UseFreight";
import UpdateFreight from "./express/UpdateFreight";
import ServiceCore from "./aftersale/ServiceCore";
import ServiceIndex from "./aftersale/ServiceIndex"
import JoinList from "./aftersale/JoinList"
import JoinDetailList from "./aftersale/JoinDetailList"
import JoinDetail from "./aftersale/JoinDetail"
import FeedbackList from "./aftersale/FeedbackList"
import FeedbackDetail from "./aftersale/FeedbackDetail"
import FeedbackAdd from "./aftersale/FeedbackAdd"
import InvoiceAdd from "./aftersale/InvoiceAdd"
import InvoiceList from "./aftersale/InvoiceList"
import SearchList from "./aftersale/SearchList"
import MediaCard from "./card/MediaCard"
import WorkCard from "./card/WorkCard"
import GreetingCard from "./card/GreetingCard"
import WorkDetail from "./card/WorkDetail"
import WorkSequenceDragon from "./card/WorkSequenceDragon"
import MerchantAddressAdd from "./group/MerchantAddressAdd";
import MerchantEnterPromoter from "./merchant/MerchantEnterPromoter";
import TeamUserMerchantDetail from "./group/TeamUserMerchantDetail";
import TeamUserMerchantCuRelation from "./group/TeamUserMerchantCuRelation";
import TeamUserMerchantCuBuy from "./group/TeamUserMerchantCuBuy";
import TeamUserRelationSearch from "./group/TeamUserRelationSearch";
import TeamUserAgentBank from "./group/TeamUserAgentBank";
import TeamUserAgentDetail from "./group/TeamUserAgentDetail";
import TeamAgentRelationSearch from "./group/TeamAgentRelationSearch";

import MerchantLivesPage from "./merchant/MerchantLivesPage";
import OrderHandle from "./aftersale/OrderHandle"
import CategoryManager from "./product_category_manager/CategoryManager";
import MerchantHomeCategorySelectPage from "./product_category_manager/MerchantHomeCategorySelectPage";
import ProductCategoryPage from "./product_category_manager/ProductCategoryPage";
import EventCategoryPage from "./product_category_manager/EventCategoryPage";
import MerchantCardCategorySelectPage from "./product_category_manager/MerchantCardCategorySelectPage";
import ShareLiveRoomPoster from "./liveplay/ShareLiveRoomPoster";
import FolderIndex from "./folder/FolderIndex"
import FolderDownload from "./folder/FolderDownload"

import styles from "./core/styles";
import Display from "./core/Display";
import NetInfoListener from "./component/NetInfoListener";
import AlertInputPopups from "./component/AlertInputPopups";
import AlertPushNotice from "./component/AlertPushNotice";
import HtmlMapView from "./HtmlMapView";
import VersionUpdate from "./share/VersionUpdate";

import MerchantNewsEventSelect from "./merchantNews/MerchantNewsEventSelect";
import MerchantNewsTypeManager from "./merchantNews/MerchantNewsTypeManager";
import MerchantNewsManager from "./merchantNews/MerchantNewsManager";
import MerchantNewsDetail from "./merchantNews/MerchantNewsDetail";
import HomeMerchantNewsPage from "./merchantNews/HomeMerchantNewsPage";
import Comlpaints from "./merchantNews/Comlpaints";
import MerchantNewsEdit from "./merchantNews/MerchantNewsEdit";
import MerchantNewsPage from "./merchantNews/MerchantNewsPage";
import MerchantNewsList from "./MerchantHomePage/MerchantNewsList";
import MerchantEventList from "./MerchantHomePage/MerchantEventList";
import BusinessHomePage from "./MerchantHomePage/BusinessHomePage";
import MerchantProductSourcePage from "./MerchantHomePage/MerchantProductSourcePage";
import CustomerOrderManagerIssueTab from './order/CustomerOrderManagerIssueTab'
import MerchantOrderManagerIssueTab from './order/MerchantOrderManagerIssueTab'
//引入顶层提示组件
import TopPush from "./component/topPush/index";
/**
 * 引入数据统计
 * @modifiedBy 韦斌
 * @modifyTime 2020/7/31 11:14
 */
import Statistics from "./huanxinim/Statistics";
import ShareMerchantPoster from "./share/ShareMerchantPoster";
import ChoosePosterProduct from "./share/ChoosePosterProduct";
import PosterEditor from "./share/PosterEditor";
import ProductionPreview from "./share/ProductionPreview";
import MerchantRecommendList from "./merchant/MerchantRecommendList";
// ⬇️ 测试redux
import { Provider } from 'react-redux'
import configureStore from './core/redux/store/Store'

import PushTogether from "./component/topPush/src/PushTogether";
import Html5Advert from "./html5/Html5Advert";
import MerchantRecommendSearch from "./search/MerchantRecommendSearch";
import OrderMerchantManagePage from "./pages/OrderMerchantManage/page/list";
import constant from "./core/constant";
import Toast from "react-native-root-toast";
import RNRestart from "react-native-restart";
import Dialog from "./component/Dialog";
import SwitchTab from "./switch/SwitchTab";
import SwitchButtom from "./switch/SwitchButtom";
import SwitchLoading from "./switch/SwitchLoading";
import TemporaryDetail from './pages/mainClerk/pages/temporaryClerk/temporaryDetail'
import TemporaryEdite from './pages/mainClerk/pages/temporaryClerk/temporaryEdite'
import TemporaryClerkAdd from './pages/mainClerk/pages/temporaryClerk/temporaryClerkAdd'
import RelateMerchantList from './card/edite/relateMerchantList'


import ATong2 from "./card/xiaoatongTest2";
import CustomerData  from  "./customerData/customerData";
import CustomerProfiling  from  "./customerData/customerProfiling";
import MemberManeger from "./customerData/MemberManeger";
import ViewMoreMember from "./customerData/ViewMoreMember";
import SubbranchManeger from "./customerData/SubbranchManeger";
import PartnerDetails from "./customerData/PartnerDetails";
import ViewMoreRecordList from "./customerData/ViewMoreRecordList";
import SearchViewController from "./customerData/SearchViewController";

import AgentDetailsPage from "./customerData/AgentDetailsPage";
import ViewMoreAgentProduceList from "./customerData/ViewMoreAgentProduceList";



import { CardStackStyleInterpolator } from "react-navigation";
import SpecialOfferEventPage from "./MainHome/SpecialOfferEventPage";
import MerchantShortVideoHome from "./shortVideo/MerchantShortVideoHome";
//import { CardStackStyleInterpolator } from "react-navigation/src/views/CardStack";

//import { CardStackStyleInterpolator } from "react-navigation/src/views/CardStack";

//from "react-navigation/src/views/CardStack/CardStackStyleInterpolator";
//import  { forHorizontal } from  "react-navigation/src/views/CardStack/CardStackStyleInterpolator";
//import CardStackStyleInterpolator from "react-navigation/src/views/CardStack/CardStackStyleInterpolator";




const store = configureStore()
class App extends Component {

    constructor(props) {
        super(props);
        // Refresh.location((city) => {
        //     DeviceEventEmitter.emit('firstLocationChange', null);
        // });
        // if (!__DEV__) {
        //     console.reportErrorsAsExceptions = false;
        // }

    }


    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.onBackAndroid);
        this.popUpNotification = DeviceEventEmitter.emit('popUpNotification', this.popUpNotificationReceive);

        //防止安卓原生出错
        try{
            //初始化1
            api.d.fontDisplay = 1;
            //获取安卓设备调整的字体显示大小，针对华为手机
            if(Platform.OS === 'android'){
                ///延迟加载,防止context获取不到
                setTimeout(()=>{
                    AppUtils.getDefaultDisplayDensity(this.displayWidthCheck);
                },300)
                //this.displayWidthCheck();
            }
        }catch (e) {
        }
    }



    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackAndroid);
        this.popUpNotification && this.popUpNotification.remove();
        this.listenerWeaknet && this.listenerWeaknet.remove()
    }

    displayWidthCheck =(display)=>{
        api.load('disPlayWidth',(error,width)=>{
            if(!error){
                var Dimensions = require('Dimensions');
                if(display && display.widthPixels && width && width != Math.floor(display.widthPixels)){
                    api.save('disPlayWidth',Math.floor(display.widthPixels),(error)=>{
                        if(!error){
                            //最多能连续刷三次
                            api.load('restartTime',(error,time)=>{
                                console.log('disPlayWidthrestartTime'+time)
                                if(!error){
                                    //重启JSbundle，刷新js常量
                                    //给连续调两次的机会
                                    if(time != null && time != undefined && time > 5){
                                        //清0，不刷了
                                        api.save('restartTime',0)
                                        console.log('disPlayWidthClear')
                                    }else{
                                        let t = 1;
                                        if(time){
                                            t = time + 1;
                                        }
                                        api.save('restartTime',t ,(error)=>{
                                            if(!error){
                                                console.log('disPlayWidthRNRestart')
                                                RNRestart.Restart();
                                            }
                                        })
                                    }
                                }
                            })
                        }
                    })
                }else{
                    if(display && display.widthPixels){
                        api.save('disPlayWidth',Math.floor(display.widthPixels));
                    }
                    api.save('restartTime',0);
                }
            }
        })

        api.load('displayScreen',(error,width)=>{
            if(!error){
                if(display && display.widthScreen && width && width != Math.floor(display.widthScreen)){
                    api.save('displayScreen',Math.floor(display.widthScreen),(error)=>{
                        if(!error){
                            //最多能连续刷三次
                            api.load('restartScreenTime',(error,time)=>{
                                if(!error){
                                    //重启JSbundle，刷新js常量
                                    //给连续调两次的机会
                                    if(time != null && time != undefined && time > 5){
                                        //清0，不刷了
                                        api.save('restartScreenTime',0)
                                    }else{
                                        let t = 1;
                                        if(time){
                                            t = time + 1;
                                        }
                                        api.save('restartScreenTime',t ,(error)=>{
                                            if(!error){
                                                RNRestart.Restart();
                                            }
                                        })
                                    }
                                }
                            })
                        }
                    })
                }else{
                    if(display && display.widthScreen){
                        api.save('displayScreen',Math.floor(display.widthScreen));
                    }
                    api.save('restartScreenTime',0);
                }
            }
        })
    }

    popUpNotificationReceive = () => {

    }

    onBackAndroid = () => {
        if (api.d.scenes && api.d.scenes.length <= 1) {
            //返回到桌面
            if (!this.lastBackPressed || this.lastBackPressed + 1000 < Date.now()) {
                AppUtils.backHome();
            }
            this.lastBackPressed = Date.now();
            return true;
        }
        return false;
    };

    _onLayout = (e) => {
        let { x, y, width, height } = e.nativeEvent.layout;
        api.d.WHEIGHT = height;
    }


    render() {
        const defaultRouter = {

            // PosterEditor: {screen: PosterEditor},
            // ProductionPreview: {screen: ProductionPreview},
            // RedEnvelopeAddAttachment: {screen: RedEnvelopeAddAttachment},
            // IMSendRedEnvelopePage: {screen: IMSendRedEnvelopePage},
            Main: { screen: Main },
            SwitchTab: { screen: SwitchTab },
            Help: { screen: Help },
            HtmlContent: { screen: HtmlContent },
            Html5Advert: { screen: Html5Advert },
            Scan: { screen: Scan },
            MediaPageView: { screen: MediaPageView },

            MineChangePassword: { screen: MineChangePassword },
            TeamManagerDetails: { screen: TeamManagerDetails },
            TeamSalesman: { screen: TeamSalesman },
            AgentManagerList: { screen: AgentManagerList },
            TeamSalesmanDetails: { screen: TeamSalesmanDetails },

            MineProfile: { screen: MineProfile },
            MineResetPassword: { screen: MineResetPassword },
            MineResetPayPassword: { screen: MineResetPayPassword },

            MineWallet: { screen: MineWallet },
            MineQrcode: { screen: MineQrcode },
            EnterpriseQrCode: { screen: EnterpriseQrCode },
            NewAddress: { screen: NewAddress },
            MineAddressView: { screen: MineAddressView },
            AddDefaultTabBar: { screen: AddDefaultTabBar },
            MainRelatedbusinesses: { screen: MainRelatedbusinesses },

            MineNickName: { screen: MineNickName },
            Setting: { screen: Setting },
            SearchBusinessCard: { screen: SearchBusinessCard },
            CitySelect: { screen: CitySelect },
            ShareQrcode: { screen: ShareQrcode },

            Location: { screen: Location },
            LocationSelect: { screen: LocationSelect },
            LocationFullScreen: { screen: LocationFullScreen },
            MineAddress: { screen: MineAddress },
            MFlatList: { screen: MFlatList },
            PayPasswordSet: { screen: PayPasswordSet },

            TimeSelectView: {screen: TimeSelectView},
            MineRemoveAccount: {screen: MineRemoveAccount},
            MineQrcodePicture: {screen: MineQrcodePicture},
            MerchantClerkQrcode: {screen: MerchantClerkQrcode},
            CustomerServicePage: {screen: CustomerServicePage},
            MineLearningGardenManager: {screen: MineLearningGardenManager},
            /**
             @description: 分享单独分出来哦
             @author: 吴雨村
             @time: 2020-09-25 11:39:34
             **/
            CustomerOrderManagerIssueTab: {screen: CustomerOrderManagerIssueTab},
            MerchantOrderManagerIssueTab: {screen: MerchantOrderManagerIssueTab},
            MineMoreLearning: {screen: MineMoreLearning},
            MineLearningGarden: {screen: MineLearningGarden},
            MineLearningHtml: {screen: MineLearningHtml},
            MerchantAlbumManager: {screen: MerchantAlbumManager},
            MineMerchantManage: {screen: MineMerchantManage},
            MainMerchant: {screen: MainMerchant},
            MerChantHomeBank: {screen: MerChantHomeBank},
            MerChantBankTagList: {screen: MerChantBankTagList},
            TagListMerChant: {screen: TagListMerChant},
            MineMerchantManageEditItem: {screen: MineMerchantManageEditItem},
            MerchantCredentialManage: {screen: MerchantCredentialManage},
            MerchantNewsAdd: {screen: MerchantNewsAdd},
            MerchantCertificate: {screen: MerchantCertificate},
            SearchHistory: {screen: SearchHistory},
            MerchantAlbum: {screen: MerchantAlbum},
            SearchAllContentPage: {screen: SearchAllContentPage},
            SearchMerchantBusinessCard: {screen: SearchMerchantBusinessCard},
            // merchantDragonList: {screen: merchantDragonList},
            CustomerOrderDetail: {screen: CustomerOrderDetail},
            MerchantOrderDetail: {screen: MerchantOrderDetail},
            EventOrderPaySuccess: {screen: EventOrderPaySuccess},
            MerChantHomeActivity: {screen: MerChantHomeActivity},
            MerchantStockManager: {screen: MerchantStockManager},
            MerchantActNewComplete: {screen: MerchantActNewComplete},
            MerchantOrderManager: {screen: MerchantOrderManager},
            MerchantOrderManagerFinish: {screen: MerchantOrderManagerFinish},
            OrderNumberSubmit: {screen: OrderNumberSubmit},
            MerchantProductAttendList: {screen: MerchantProductAttendList},
            ExpressDetail: {screen: ExpressDetail},
            MerchantDynamicPage: {screen: MerchantDynamicPage},
            MerchantClerk: {screen: MerchantClerk},
            MerchantClerkBrowsingHistory: {screen: MerchantClerkBrowsingHistory},
            MerchantClerkFavoritePersonMine: {screen: MerchantClerkFavoritePersonMine},
            MerchantClertEdit: {screen: MerchantClertEdit},
            MerchantClertDetail: {screen: MerchantClertDetail},
            MerchantCardHolderDetails: {screen: MerchantCardHolderDetails},
            MerchantClerkSearch: {screen: MerchantClerkSearch},
            MerchantExhibition: {screen: MerchantExhibition},
            MerchantClerkManager: {screen: MerchantClerkManager},
            MerchantClerkApplyList: {screen: MerchantClerkApplyList},
            MerchantClertApply: {screen: MerchantClertApply},
            MerchantClertNoteList: {screen: MerchantClertNoteList},
            MerchantClertNoteNew: {screen: MerchantClertNoteNew},
            MerChantBankTagListSelect: {screen: MerChantBankTagListSelect},
            PlayVideoView: {screen: PlayVideoView},
            MineMerchantManageEditAdrr: {screen: MineMerchantManageEditAdrr},
            MerchantSearchList: {screen: MerchantSearchList},
            SearchProduct: {screen: SearchProduct},
            MineLearningWordPlayerPage: {screen: MineLearningWordPlayerPage},
            MerchantActivityNewTagSelect: {screen: MerchantActivityNewTagSelect},
            MerchantClerkOccasionDetail: {screen: MerchantClerkOccasionDetail},
            GroupSourcePlazaSearch: {screen: GroupSourcePlazaSearch},
            MerchantsChannelAgentApplyList: {screen: MerchantsChannelAgentApplyList},
            MerchantsChannelSourceManagement: {screen: MerchantsChannelSourceManagement},
            MerchantsChannelSourceApply: {screen: MerchantsChannelSourceApply},
            MerchantsChannelCooperator: {screen: MerchantsChannelCooperator},
            MerchantsChannelPendingNotice: {screen: MerchantsChannelPendingNotice},
            MerchantsChannelAgentManagement: {screen: MerchantsChannelAgentManagement},
            MerchantsChannelBusinessStars: {screen: MerchantsChannelBusinessStars},
            MerchantsChannelSelectAgency: {screen: MerchantsChannelSelectAgency},
            MerchantsChannelProxyRecord: {screen: MerchantsChannelProxyRecord},

            GroupGoodsManagement: { screen: GroupGoodsManagement },
            MerchantAddressAdd: { screen: MerchantAddressAdd },
            GroupApplicationForAgencyApply: { screen: GroupApplicationForAgencyApply },
            GroupCommanderSourcePlaza: { screen: GroupCommanderSourcePlaza },
            GroupSourcePlazaExample: { screen: GroupSourcePlazaExample },

            IMSessionList: { screen: IMSessionList },
            MyBusinessCardList: { screen: MainClerk },
            SessionSearchView: { screen: SessionSearchView },
            IMChooseaFriend: { screen: IMChooseaFriend },
            IMCreateAgroupList: { screen: IMCreateAgroupList },
            IMMessageNoticeClass: { screen: IMMessageNoticeClass },
            IMSendTheBabyPage: { screen: IMSendTheBabyPage },
            IMMerchantClerksManager: { screen: IMMerchantClerksManager },
            AgentGroupChatSettings: { screen: AgentGroupChatSettings },
            SelectTheCardList: { screen: SelectTheCardList },
            IMSelectBusinessList: { screen: IMSelectBusinessList },
            IMNicknameImageCardList: { screen: IMNicknameImageCardList },
            LivePalyRoomView: { screen: LivePalyRoomView },
            LivePushRoomView: { screen: LivePushRoomView },
            LiveRecordedList: { screen: LiveRecordedList },
            PreBroadcastManageList: { screen: PreBroadcastManageList },
            LiveInfoEditor: { screen: LiveInfoEditor },
            LiveForDetails: { screen: LiveForDetails },

            LiveBarrageView: { screen: LiveBarrageView },
            LiveRightsManagement: { screen: LiveRightsManagement },
            LIveStudioSettings: { screen: LIveStudioSettings },
            LiveManagementListView: { screen: LiveManagementListView },
            WebViewZoom: { screen: WebViewZoom },
            IMSingleChatPage: {screen: IMSingleChatPage},
            IMGroupChatPage: {screen: IMGroupChatPage},
            shareIm: {screen: shareIm},
            groupList: {screen: groupList},
            CameraRecordScreen: {screen: CameraRecordScreen},
            IMCheckMoreGroupMember: {screen: IMCheckMoreGroupMember},
            ChatExample: {screen: ChatExample},




            MyFocusShop: {screen: MyFocusShop},
            MyBrowseRecordLists: {screen: MyBrowseRecordLists},
            WalletCashWithDrawalFinish:{screen:WalletCashWithDrawalFinish},
            MerchantClerkOccasionNew: { screen: MerchantClerkOccasionNew },
            MerchantClerkTempNew: { screen: MerchantClerkTempNew },
            MerchantClerkFavorite: { screen: MerchantClerkFavorite },
            MerchantClerkOccasionQrcode: { screen: MerchantClerkOccasionQrcode },
            MerchantClerkOccasionJoin: { screen: MerchantClerkOccasionJoin },
            MerchantClerkOccasionEditInfo: { screen: MerchantClerkOccasionEditInfo },
            MineMerchantManageEditItemSimulation: { screen: MineMerchantManageEditItemSimulation },
            WalletBankCardNew: { screen: WalletBankCardNew },
            BankCardNew: { screen: BankCardNew },
            BankCardNewCompany: { screen: BankCardNewCompany },
            BankCardNewPersonal: { screen: BankCardNewPersonal },
            MineBankCardManager: { screen: MineBankCardManager },
            MineBankCardList: { screen: MineBankCardList },
            WalletSettlementCardHistory: { screen: WalletSettlementCardHistory },
            WalletSettlementWithdrawalCompany: { screen: WalletSettlementWithdrawalCompany },
            WalletPaymentOfOrdersPayDetail: { screen: WalletPaymentOfOrdersPayDetail },
            SettlementOutstandingDetail: { screen: SettlementOutstandingDetail },
            WalletWithdrawalCompanyHistory: { screen: WalletWithdrawalCompanyHistory },
            WalletSettlementCardHistoryDetail: { screen: WalletSettlementCardHistoryDetail },
            WalletPaymentOfOrders: { screen: WalletPaymentOfOrders },
            WalletCashWthdrawal: { screen: WalletCashWthdrawal },
            WalletSettlementWaitingBill: { screen: WalletSettlementWaitingBill },
            WalletSettlementOutstandingOrder: { screen: WalletSettlementOutstandingOrder },
            UserThirdPathPay: { screen: UserThirdPathPay },
            BankCardCamera: { screen: BankCardCamera },
            IdCardCamera: { screen: IdCardCamera },
            ProductAfterService: { screen: ProductAfterService },
            ProductAfterServiceReturn: { screen: ProductAfterServiceReturn },
            HelpVersion: { screen: HelpVersion },
            SubmitLogisticsNumber: { screen: SubmitLogisticsNumber },
            ScanLogistics: { screen: ScanLogistics },
            MerchantReturnLogisticsAgree: { screen: MerchantReturnLogisticsAgree },
            UploadLogisticsInfo: { screen: UploadLogisticsInfo },
            MerchantClerkMineCompany: { screen: MerchantClerkMineCompany },
            AliyunPlayView: { screen: AliyunPlayView },
            SearchMerchantOnly: { screen: SearchMerchantOnly },
            MerchantChannelSpecificationMgr: { screen: MerchantChannelSpecificationMgr },

            //Ly
            PushTogether:{screen:PushTogether},
            MerchantLivesPage: { screen: MerchantLivesPage },
            TeamUserMerchantDetail: { screen: TeamUserMerchantDetail },
            TeamUserMerchantCuRelation: { screen: TeamUserMerchantCuRelation },
            TeamUserMerchantCuBuy: { screen: TeamUserMerchantCuBuy },
            TeamUserRelationSearch: { screen: TeamUserRelationSearch },
            TeamUserAgentBank: { screen: TeamUserAgentBank },
            TeamUserAgentDetail: { screen: TeamUserAgentDetail },
            TeamAgentRelationSearch: { screen: TeamAgentRelationSearch },
            MerchantEnterPromoter: { screen: MerchantEnterPromoter },
            LogisticsDetail: { screen: LogisticsDetail },
            MerchantsChannelCooperativeAgent: { screen: MerchantsChannelCooperativeAgent },
            PageAgentGoods: { screen: PageAgentGoods },
            PageSelfGoods: { screen: PageSelfGoods },
            GroupGoodsAlreadyEndPage: { screen: GroupGoodsAlreadyEndPage },
            GroupApplicationForAgency: { screen: GroupApplicationForAgency },
            TeamRecruitNormalPoster: { screen: TeamRecruitNormalPoster },
            PermissionOrderDeliver: { screen: PermissionOrderDeliver },
            PermissionOrderFinish: { screen: PermissionOrderFinish },
            PermissionOrderUnUsed: { screen: PermissionOrderUnUsed },
            PermissionOrderUnDeliver: { screen: PermissionOrderUnDeliver },
            PermissionOrderIssue: { screen: PermissionOrderIssue },
            PermissionMerchantManager: { screen: PermissionMerchantManager },
            PermissionMerchants: { screen: PermissionMerchants },
            TeamRecruitManage: { screen: TeamRecruitManage },
            ShoppingCartNewOders: { screen: ShoppingCartNewOders },
            ShoppingCartPaySuccess: { screen: ShoppingCartPaySuccess },
            ShoppingCartSubmitAddress: { screen: ShoppingCartSubmitAddress },
            ShoppingCartSubmit: { screen: ShoppingCartSubmit },
            ShoppingCartList: { screen: ShoppingCartList },
            ShareInvitationPoster: { screen: ShareInvitationPoster },
            MerchantsChannelSourceAgentManagent: { screen: MerchantsChannelSourceAgentManagent },
            TeamSalesmanRecruitPublic: { screen: TeamSalesmanRecruitPublic },
            TeamRecruitSquare: { screen: TeamRecruitSquare },
            TeamRecruitSquareExample: { screen: TeamRecruitSquareExample },
            TeamManageHome: { screen: TeamManageHome },
            TeamRecruitDynamicDetail: { screen: TeamRecruitDynamicDetail },
            SharePoster: { screen: SharePoster },
            TeamRecruitShare: { screen: TeamRecruitShare },
            ShareAppDowload: { screen: ShareAppDowload },
            RelevantGroupSalse: { screen: RelevantGroupSalse },
            RelevantSelfSales: { screen: RelevantSelfSales },
            MerchantsChannelRelevantOnSale: { screen: MerchantsChannelRelevantOnSale },
            GroupGoodsDetail: { screen: GroupGoodsDetail },
            MineAgent: { screen: MineAgent },
            GroupAgentSpecificationMgr: { screen: GroupAgentSpecificationMgr },
            MineAgentInvite: { screen: MineAgentInvite },
            MineAgentGuideIn: { screen: MineAgentGuideIn },
            MainProduct: { screen: MainProduct },
            ProductSourceNew: { screen: ProductSourceNew },
            ProductSourceNewVirtual: { screen: ProductSourceNewVirtual },
            ProductSourceMgr: { screen: ProductSourceMgr },
            ProductSourceList: { screen: ProductSourceList },
            ActivityTypeSelect: { screen: ActivityTypeSelect },
            ActivityTypeAndProductTypeSelect: { screen: ActivityTypeAndProductTypeSelect },
            ActivityAndProductNew: { screen: ActivityAndProductNew },
            ActivityAndProductNewVirtual: { screen: ActivityAndProductNewVirtual },
            MerchantChannelEnterFiles: { screen: MerchantChannelEnterFiles },
            ProductNewSpecification: { screen: ProductNewSpecification },
            ProductNewSpecificationVirtual: { screen: ProductNewSpecificationVirtual },
            ProductUpdateSellToAgent: { screen: ProductUpdateSellToAgent },
            ProductActivityNew: { screen: ProductActivityNew },
            ProductActivityNewSpecification: { screen: ProductActivityNewSpecification },
            ProductEdit: { screen: ProductEdit },
            ProductEditVirtual: { screen: ProductEditVirtual },
            ProductEditSpecification: { screen: ProductEditSpecification },
            ProductEditSpecificationVirtual: { screen: ProductEditSpecificationVirtual },
            ActivityEdit: { screen: ActivityEdit },
            ActivityEditSpecification: { screen: ActivityEditSpecification },
            ProductNewComplete: { screen: ProductNewComplete },
            ActivityProductAgentChangeList: { screen: ActivityProductAgentChangeList },
            ProductSourceUpdateAgentList: { screen: ProductSourceUpdateAgentList },
            MerchantApplicationAgencyMgr: { screen: MerchantApplicationAgencyMgr },
            MerchantHiddenDetail: { screen: MerchantHiddenDetail },
            MessageNoticeSet: { screen: MessageNoticeSet },
            MessageService: { screen: MessageService },
            RadarMessage: { screen: RadarMessage },
            MerchantRecommendList: { screen: MerchantRecommendList },
            FreightList: { screen: FreightList },
            AddFreight: { screen: AddFreight },
            UseFreight: { screen: UseFreight },
            UpdateFreight: { screen: UpdateFreight },

            ServiceIndex: { screen: ServiceIndex },
            ServiceCore: { screen: ServiceCore },
            JoinList: { screen: JoinList },
            JoinDetailList: { screen: JoinDetailList },
            JoinDetail: { screen: JoinDetail },
            FeedbackList: { screen: FeedbackList },
            FeedbackDetail: { screen: FeedbackDetail },
            FeedbackAdd: { screen: FeedbackAdd },
            InvoiceAdd: { screen: InvoiceAdd },
            InvoiceList: { screen: InvoiceList },
            SearchList: { screen: SearchList },
            MediaCard: { screen: MediaCard },
            WorkCard: { screen: WorkCard },
            GreetingCard: { screen: GreetingCard },
            WorkSequenceDragon: { screen: WorkSequenceDragon },
            WorkDetail: { screen: WorkDetail },
            OrderHandle: { screen: OrderHandle },
            CategoryManager: { screen: CategoryManager },
            MerchantHomeCategorySelectPage: { screen: MerchantHomeCategorySelectPage },
            MerchantCardCategorySelectPage: { screen: MerchantCardCategorySelectPage },
            ProductCategoryPage: { screen: ProductCategoryPage },
            EventCategoryPage: { screen: EventCategoryPage },
            ShareLiveRoomPoster: { screen: ShareLiveRoomPoster },
            FolderIndex: { screen: FolderIndex },
            FolderDownload: { screen: FolderDownload },
            HtmlMapView: { screen: HtmlMapView },
            VersionUpdate: { screen: VersionUpdate },
            MerchantNewsEventSelect: { screen: MerchantNewsEventSelect },
            MerchantNewsTypeManager: { screen: MerchantNewsTypeManager },
            MerchantNewsManager: { screen: MerchantNewsManager },
            MerchantNewsDetail: { screen: MerchantNewsDetail },
            Comlpaints: { screen: Comlpaints },
            HomeMerchantNewsPage: { screen: HomeMerchantNewsPage },
            MerchantNewsEdit: { screen: MerchantNewsEdit },
            MerchantNewsPage: { screen: MerchantNewsPage },
            MerchantNewsList: { screen: MerchantNewsList },
            MerchantEventList: { screen: MerchantEventList },
            // 认证中心
            ShareMerchantPoster: { screen: ShareMerchantPoster },
            /**
             * 数据统计
             * @modifiedBy 韦斌
             * @modifyTime 2020/7/31 11:13
             */
            Statistics: { screen: Statistics },


            /**
             * 选择海报商品
             * @modifiedBy 韦斌
             * @modifyTime 2020/8/3 15:00
             */
            ChoosePosterProduct: { screen: ChoosePosterProduct },
            PosterEditor: { screen: PosterEditor },
            ProductionPreview: { screen: ProductionPreview },
            BusinessHomePage: { screen: BusinessHomePage },
            MerchantProductSourcePage: { screen: MerchantProductSourcePage },
            MerchantRecommendSearch: { screen: MerchantRecommendSearch },
            OrderMerchantManagePage: { screen: OrderMerchantManagePage },
            MessageTipsData: {screen: MessageTipsData},
            ShoppingCartCouponSelect: {screen: ShoppingCartCouponSelect},
            TemporaryDetail:{screen: TemporaryDetail},
            TemporaryEdite: {screen: TemporaryEdite},
            TemporaryClerkAdd: {screen: TemporaryClerkAdd},
            RelateMerchantList: {screen: RelateMerchantList},

             ATong2:{screen:ATong2},
             CustomerData:{screen:CustomerData},
             CustomerProfiling:{screen:CustomerProfiling},

             MemberManeger:{screen:MemberManeger}, //  ttgdd
             ViewMoreMember:{screen:ViewMoreMember},

             SubbranchManeger:{screen:SubbranchManeger},


             PartnerDetails:{screen:PartnerDetails},
             ViewMoreRecordList:{screen:ViewMoreRecordList},
             SearchViewController:{screen:SearchViewController},

            AgentDetailsPage:{screen:AgentDetailsPage},
            ViewMoreAgentProduceList:{screen:ViewMoreAgentProduceList},
            SpecialOfferEventPage:{screen:SpecialOfferEventPage},
        }
        const routers = Object.assign({}, defaultRouter, otherRouter)


        let AppNav = null;

        if(Platform.OS == 'android'){
            AppNav = StackNavigator(
                routers,
                {
                    headerMode: 'none',
                    backBehavior: 'none',
                    transitionConfig: () => ({
                        screenInterpolator: CardStackStyleInterpolator ? CardStackStyleInterpolator.forHorizontal :'', // 设置转场动画
                    }),
                    onTransitionStart: (props, preProps) => {
                        if (props) {
                            api.d.scenes = props.scenes;
                        }
                    },
                    onTransitionEnd: (lastTransition, transition) => {
                        if (lastTransition) {
                            api.d.scenes = lastTransition.scenes;
                        }
                        DeviceEventEmitter.emit('NavView', { func: 'next' });
                    },
                }
            );
        } else {
            AppNav = StackNavigator(
                routers,
                {
                    headerMode: 'none',
                    backBehavior: 'none',
                    onTransitionStart: (props, preProps) => {
                        if (props) {
                            api.d.scenes = props.scenes;
                        }
                    },
                    onTransitionEnd: (lastTransition, transition) => {
                        if (lastTransition) {
                            api.d.scenes = lastTransition.scenes;
                        }
                        DeviceEventEmitter.emit('NavView', { func: 'next' });
                    },
                }
            );
        }

        // console.log('全局路由：', this.props.navigation)
        return (
            <Provider store={store}>
                <View onLayout={this._onLayout} style={{ flex: 1 }}>
                    <AppNav ref={navigatorRef => {
                        global.navigatorRef = navigatorRef // 暂时只用在名片的路由跳转当中
                    }}/>
                    <View style={[styles.absolute, { width: "100%", top: Display.w1(30) }]}>
                        <NetInfoListener></NetInfoListener>
                    </View>
                    <View style={[styles.absolute, {width: "100%"}]}>
                        <AlertInputPopups/>
                        <AlertPushNotice/>
                        <TopPush/>
                    </View>
                    <Dialog/>
                    <SwitchLoading/>
                </View>
            </Provider>
        );
    }


}

export default App;
