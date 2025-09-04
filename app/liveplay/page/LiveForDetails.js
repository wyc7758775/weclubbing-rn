import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    Linking,
    NativeModules,
    Platform,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../core/NavView";
import storage from "../../core/storage";
import util from "../../core/util";
import PropTypes from "prop-types";
import api from "../../core/api";
import Display from "../../core/Display";
import {addToMyCollect,cancelCollect} from "../../pages/myFavorite/assets/apis";
import Toast from "react-native-root-toast";
import styles from "../../core/styles";
import press from "../../core/press";
import TextView from "../../component/TextView";
import constant from "../../core/constant";
import ImageCache from "../../component/ImageCache";
import ArrowRight from "../../component/ArrowRight";
import NomalEmpty from "../../empty/NomalEmpty";
import MerchantPastDuePopupTips from "../../merchantCheckin/MerchantPastDuePopupTips";
import ShareModule from "../../component/shareModule";
import PopupWindow from "../../component/PopupWindow";
import DropDownMenu from "../../component/DropDownMenu";
import ShareMerchantSelected from "../../merchant/ShareMerchantSelected";
import MultiView from "../../component/multiview";
import React from "react";
import StatusBarAndroid from "../../component/StatusBarAndroid";
import StatusBarIos from "../../component/StatusBar";
import LiveRecordedItem from "../view/LiveRecordedItem";
import liveUtil from "../liveUtil";
import liveApi from "../service";
import imUtil from "../../message/util/imUtil";
import FooterView from "../../component/FooterView";
import CheckinConstant from "../../merchantCheckin/CheckinConstant";

const LivePlayViewNativeModulePlay = NativeModules.LivePlayView;
const LivePlayViewNativeModulePush = NativeModules.LivePushView;

const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height
class LiveForDetails extends NavView {

    constructor(props) {
        super(props);
        let navParams = this.props.navigation ? this.props.navigation.state.params : this.props

        // 必传, 商家code
        this.code = null;
        if (navParams.code) {
            this.code = navParams.code;
        }

        this.userId = null;
        if (navParams.userId) {
            this.userId = navParams.userId;
        }

        // 直播时传过来
        this.isLiveStatus = false;
        if (navParams.isLiveStatus) {
            this.isLiveStatus = navParams.isLiveStatus;
        }

        //默认跳转的页面
        this.defSelectPageName = null;
        if (navParams.defSelectPageName) {
            this.defSelectPageName = navParams.defSelectPageName;
        }

        //从名片跳转过来，使用不同样式
        this.fromClerkStyle = false;
        if (navParams.fromClerkStyle) {
            this.fromClerkStyle = navParams.fromClerkStyle;
        }

        this.liveCallBack = null;
        this.focusClick = 0;
        if (navParams && navParams.liveCallBack) {
            this.liveCallBack = navParams.liveCallBack;
        }

        this.allowUnfollow = false;
        if (navParams && navParams.allowUnfollow) {
            this.allowUnfollow = navParams.allowUnfollow;
        }

        this.merchantData = null;
        if (navParams && navParams.merchantData) {
            this.merchantData = navParams.merchantData;
        }

        this.chatroomId = null;
        this.pageCallback = null;
        this.beginToLivePlay = 0;
        this.liveType = 'push';
        this.liveTitle = '';
        this.liveImage = '';
        this.watchPeopleNumber = 0;
        this.voiceControlCallback = null;
        const { chatroomId, pageCallback, beginToLivePlay, liveType, liveTitle, liveImage, watchPeopleNumber, voiceControlCallback } = this.props.navigation.state.params;
        if (chatroomId){
            this.chatroomId = chatroomId;
        }
        if (pageCallback){
            this.pageCallback = pageCallback;
        }
        if (beginToLivePlay){
            this.beginToLivePlay = beginToLivePlay;
        }
        if (liveType){
            this.liveType = liveType;
        }
        if (liveTitle){
            this.liveTitle = liveTitle;
        }
        if (liveImage){
            this.liveImage = liveImage;
        }
        if (watchPeopleNumber){
            this.watchPeopleNumber = watchPeopleNumber;
        }
        if (voiceControlCallback){
            this.voiceControlCallback = voiceControlCallback;
        }

        this.state = {
            pageSelectIndex: 0,
            data: null,
            list:[],
            slectedIndex:-1,
            errorData: false,        //企业数据是否正常
            role: null,
            titleBgColor: "#ffffff00",
            statusBgColor: "#ffffff",
            bShowFloatTabBar: false,
            isRefreshing: false,
            isFocus: false,
            shareShow: false,
            shareShowPreSowing: false,
            shareData: null,
            shareContent: '',
            shareImage: null,
            isStaff: false,
            coverStatus: 'loading',
            status: 'content',
            sliderActiveIndex: 0,
            merchantStatus: null,
            preData:null, //预播信息


            /**
             * 判断自己的商家主页是否有商品
             * @modifiedBy 韦斌
             * @modifyTime 2020/8/12 17:23
             */
            isCommodity: false,
            merchantCode: '',

            addCollectParams: {
                contentCode: this.code,
                type: 'company'
            },
        };

        if (this.code) {
            storage.getItem(
                "merchant" + this.code,
                (error, str) => {
                    let data = null;
                    try {
                        if (str) {
                            data = util.jsonParse(str);
                        }
                    } catch (e) {
                    }
                    if (this.loadMerchant) {
                        this.loadMerchant(data);
                    }
                }
            );
        }

        this.phoneList = [];
        this.titleHeight = 0;

        this.index = 1;
        this.limit = 10;
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.isWatch = 0;
    }

    static defaultProps = {
        onPressOpenDetail: null,
    };

    props: {
        onPressOpenDetail: PropTypes.func,
    };

    componentWillMount() {

    }

    componentDidMount() {
        this.focusStore = DeviceEventEmitter.addListener('FocusStore', this.focusStoreLoad);
        this.load();
    }

    componentWillUnmount() {
        this.focusStore.remove();
        if (this.isWatch == 1 && this.pageCallback){
            this.pageCallback({type:'start'});
        }
        if (this.voiceControlCallback){
            this.voiceControlCallback();
        }
    }

    //先加载本地数据
    loadMerchant = (data) => {
        if (data) {
            this.setState({data: data});
        }
    }

    load = () => {
        if (this.code) {
            this.liveLoad();
            let paramsMerchantInfo = {merchantCode: this.code};
            if (api.d.user) {
                paramsMerchantInfo.userId = api.d.user.id;
            }
            api.merchantInfoEvent(paramsMerchantInfo, this.merchantInfoSuccess, this.merchantInfoError);
            api.bizUserMerchantVisit(this.code);
            //请求企业状态
            api.merchantStatus(this.code, this.merchantStatusSuccess, this.merchantStatusError);
            if (this.chatroomId){
                this.setState({status:'loading'});
                liveApi.recordingPrecastNext(this.chatroomId,this.recordingPrecastNextSuccess, this.recordingPrecastNextError);
            }
        }
    }

    liveLoad  = () => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.index = 1;
        if (this.chatroomId){
            this.setState({status:'loading'});
            liveApi.recordingHistoryPage(this.index,this.limit,this.chatroomId,this.recordingHistoryListSuccess, this.recordingHistoryListError);
        }
    }

    livaLoadMore = () => {
        if (this.isLoadMore || this.isRefreshing) {
            return
        }
        this.isLoadMore = true;
        this.index = this.index + 1;
        if (this.chatroomId){
            liveApi.recordingHistoryPage(this.index,this.limit,this.chatroomId,this.recordingHistoryListSuccess, this.recordingHistoryListError);
        }
    }

    recordingHistoryListSuccess  = (status, resultCode, message, data) => {
        if (data){
            let cuIndex = -1;
            let list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1 && this.index == 1) {
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
            list.map((item,index)=>{
                if (item && item.isPlay == 1){
                    cuIndex = index;
                }
            })
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.more = false;
            if (data.list.length === 0) {
                if (this.FooterView) {
                    this.FooterView.setLoadding(false)
                    this.FooterView.setEnd(true)
                }
            }
            this.setState({list:list,status:'content'});
        } else {
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            if (this.FooterView) {
                this.FooterView.setLoadding(false)
                this.FooterView.setEnd(true)
            }
            this.setState({status:'content'});
        }
    }

    recordingHistoryListError  = (status, resultCode, message, data) => {
        console.warn('Error', message, data);
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
        }
        this.setState({status:'content'});
    }

    merchantStatusSuccess = (status, resultCode, message, data) => {
        if (data) {
            this.setState({merchantStatus: data});
        }
    }

    merchantStatusError = (status, resultCode, message, data) => {
    }

    focusStoreLoad = () => {
        if (this.code) {
            api.merchantInfoEvent({merchantCode: this.code}, this.merchantInfoSuccess, this.merchantInfoError);
        }
    }

    merchantInfoSuccess = (status, resultCode, message, data) => {
        if (data && data.merchant) {
            var merchantData = data.merchant;

            // 是否关注
            let isFavorites = false;
            if (merchantData.isFavorites && merchantData.isFavorites == 0) {
                isFavorites = false;
            }
            if (merchantData.isFavorites && merchantData.isFavorites == 1) {
                isFavorites = true;
            }

            this.setState({data: merchantData, isFocus: isFavorites, role: data.role});
            if (merchantData.phone && merchantData.phone.length > 0) {
                this.phoneList = [];
                var arr = merchantData.phone.split(',');
                for (var i = 0; i < arr.length; i++) {
                    var item = arr[i];
                    if (item.length > 0) {
                        this.phoneList.push(item);
                    }
                }
            }
            //保存本地数据
            if (merchantData.code) {
                storage.setItem(
                    'merchant' + merchantData.code,
                    JSON.stringify(merchantData),
                    (error) => {
                    }
                );
            }
            //检测是否是自己的企业或者是旗下精英
            if (api.d.user) {
                if (data.role == '0' || data.role == '1' || data.role == '2') {
                    this.setState({isStaff: true});
                }
            }
        } else {
            this.setState({errorData: true});
        }
        this.setState({coverStatus: "finish"});
    }

    merchantInfoError = (status, resultCode, message, data) => {
        this.setState({coverStatus: "finish"});
    }

    recordingPrecastNextSuccess = (status, resultCode, message, data) => {
        if (data){
            this.setState({preData:data});
        }
    }

    recordingPrecastNextError = (status, resultCode, message, data) => {
        console.warn('Error',message, data);
    }

    //上拉刷新
    _onRefresh() {
        if (this.isRefreshing|| this.isLoadMore) {
            return;
        }
        this.load;
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if (this.isRefreshing || this.isLoadMore || this.more) {
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if (y + height >= contentHeight - 20) {
            this.livaLoadMore();
        }
    }

    apiAddToMyCollect = () => {
        const {addCollectParams} = this.state
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFocus: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    cancelCollection = () => {
        const {addCollectParams} = this.state
        cancelCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFocus: false})
            Toast.show('取消成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    clickOnTheFocus = () => {
        // if (this.state.isFocus) {
        //     Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        //     return
        // }
        let focus = !this.state.isFocus;
        if (focus) {
            this.apiAddToMyCollect();
        }else {
            this.cancelCollection();
        }
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        NativeModules.UIManager.measure(e.target, (x, y, width, height, pageX, pageY)=>{
            this.tabHeight = pageY;
        })
    }

    ///打电话
    showLine = () => {
        this.setState({showLine: true});
    }
    showLineOff = (line) => {
        this.setState({showLine: false});
        if (this.phoneList.length > 0 && this.phoneList[line]) {
            this.callPhone(this.phoneList[line]);
        }
    }

    btnOpenMerchantExhibition = () => {
        if (this.code) {
            this.openView('MerchantExhibition', {code: this.code});
        }
    }

    btnOpenEventList = () => {
        if ( this.merchantData && this.merchantData.merchantType && this.merchantData.merchantType != '365' && this.code) {
            this.openView('MerchantEventList', {code: this.code, sceneDT:this.code, scene:'merchant'});
        }
    }

    btnCallPhone = () => {
        if (this.phoneList.length == 1) {
            this.callPhone(this.phoneList[0]);
        } else if (this.phoneList.length > 0) {
            this.showLine();
        }
    }

    callPhone = (phone) => {
        Linking.canOpenURL("tel:" + phone).then(supported => {
            if (supported) {
                return Linking.openURL("tel:" + phone);
            }
        }).catch((err) => {
        });
    }

    _keyExtractor = (item, index) => {
        return "index" + index;
    }

    headBgView  = () => {
        return(
            <View style={{width:screenW,height:Display.w1(164),backgroundColor:global_mainColor.mainColor}}>

            </View>
        );
    }

    btnOpenEnterprise = () => {
        if ( this.merchantData && this.merchantData.merchantType && this.merchantData.merchantType != '365') {
            let goBackKey = this.props.navigation && this.props.navigation.state && this.props.navigation.state.key  ? this.props.navigation.state.key : null ;
            // this.openView("GuideRealEstate",{
            //     userId:this.userId,
            //     code:this.code,
            //     isLiveStatus:true,
            //     liveWH:{'winWidth':screenW,'winHeight':screenH},
            //     goBackKey:goBackKey,
            //     scene:'live',
            //     sceneDT:this.code
            // });

            util.touchRouterWechat(this.code,'home',  {
                userId:this.userId,
                code:this.code,
                isLiveStatus:true,
                liveWH:{'winWidth':screenW,'winHeight':screenH},
                goBackKey:goBackKey,
                scene:'live',
                sceneDT:this.code
            });

            // this.pageCallback({type:'down'});
            this.beginToLivePlay = 0;
            this.isWatch = 1;
        }
    }

    liveInTheView = () => {
        let liveData = null;
        try {
            if (this.state.data && this.state.merchantStatus) {
                liveData = Object.assign(this.state.data, this.state.merchantStatus);
            }
        } catch (e) {

        }
        return(
            <View style={[styles.centerView,{width:screenW,padding:Display.w1(16),paddingBottom: 0}]}>
                <TouchableOpacity style={[styles.line,styles.flex,{backgroundColor:'#ffffff',padding:Display.w1(16),borderRadius:12}]}
                                  onPress={()=>{
                                      if (this.isLiveStatus) {
                                          this.exitView();
                                      } else {
                                          if (this.state.data && this.state.data.userId && this.state.data.code && liveData) {
                                              util.QueryEnterpriseLiveBroadcastList(liveData, 0);
                                          }
                                      }
                                  }}
                >
                    <View>
                        <ImageCache width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(this.liveImage)} borderRadius={12}/>
                    </View>
                    <View style={[styles.flex,{marginLeft:Display.w1(8)}]}>
                        <View style={[styles.line,styles.middle,{width:'100%'}]}>
                            <TextView numberOfLines={1} style={[styles.fontTitle16,{maxWidth:Display.w1(200),marginTop:2}]}>{this.liveTitle}</TextView>
                            <View style={styles.flex}/>
                        </View>
                        <View style={[styles.line,styles.middle,{width:'100%',marginTop:12}]}>
                            <TextView numberOfLines={1} style={[styles.fontNomal12,{color:global_mainColor.mainColor,fontWeight:'500'}]}>{'直播中'}</TextView>
                            <View style={[styles.centerView,{marginLeft:Display.w1(6)}]}>
                                <Image source={require("../image/icon_live_blue_GIF.gif")} style ={{width:Display.w1(16),height:Display.w1(10)}}/>
                            </View>
                        </View>
                        <View style={styles.flex}/>
                        <View style={[styles.line,styles.middle,{width:'100%',marginTop:2}]}>
                            {
                                this.watchPeopleNumber > 0 ?
                                    <TextView style={[styles.fontNomal10]}>{this.watchPeopleNumber + '人观看'}</TextView> : null
                            }
                            <View style={styles.flex}/>
                            <View style={[styles.centerView,{width:Display.w1(56),height:Display.w1(20),borderRadius:10,borderWidth:0.5,borderColor:global_mainColor.mainColor}]}>
                                <TextView style={[styles.fontBlue10,{fontWeight:'500'}]}>{'进入直播'}</TextView>
                            </View>
                        </View>
                    </View>
                </TouchableOpacity>
            </View>
        );
    }

    preSowingView = () => {
        const { preData } = this.state;
        if (preData == null || preData == undefined || preData.title == null){
            return null;
        }
        let bgUrl = preData.bgUrl ? preData.bgUrl : '';
        let title = preData.title ? preData.title : '';
        let beginTime = '';
        if (preData.beginTime) {
            beginTime = imUtil.timestampTransformSecondsDate(preData.beginTime*1000);
        }
        return(
            <View style={[styles.centerView,{width:screenW,padding:Display.w1(16),paddingBottom: 0}]}>
                <View style={[styles.line,styles.flex,{backgroundColor:'#ffffff',padding:Display.w1(16),borderRadius:12}]}>
                    <View>
                        <ImageCache width={Display.w1(60)} height={Display.w1(60)} source={api.toSource(bgUrl)} borderRadius={12}/>
                    </View>
                    <View style={[styles.flex,{marginLeft:Display.w1(8)}]}>
                        <View style={[styles.line,styles.middle,{width:'100%'}]}>
                            <TextView numberOfLines={1} style={[styles.fontTitle16,{maxWidth:Display.w1(200),marginTop:2}]}>{title}</TextView>
                        </View>
                        <TextView numberOfLines={1} style={[styles.fontNomal12,{marginTop:12,color:'#A0A0A0',fontWeight:'500'}]}>{'开播：' + beginTime}</TextView>
                        <View style={styles.flex}/>
                        <View style={[styles.line,styles.middle,{width:'100%',marginTop:2}]}>
                            <View style={styles.flex}/>
                            <TouchableOpacity style={[styles.centerView,{width:Display.w1(36),height:Display.w1(20),borderRadius:10,borderWidth:0.5,borderColor:global_mainColor.mainColor}]} onPress={()=>{this.setState({shareShowPreSowing:true})}}>
                                <TextView style={[styles.fontBlue10,{fontWeight:'500'}]}>{'分享'}</TextView>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    //企业基本信息框
    renderMerchantBasicInfoView = () => {
        let headimg = util.getMerchantInfoHeadimg(this.state.data);

        var merchantName = this.state.data ? this.state.data.name : "企业名称";

        var tags = "";
        if (this.state.data && this.state.data.tagName) {
            tags = this.state.data.tagName;
        }

        let merchantTypeIconView = null;
        if (this.state.data && this.state.data.merchantTypeStatus == CheckinConstant.auditStatusPass) {
            if (this.state.data.merchantType == CheckinConstant.ultimate) {
                merchantTypeIconView = <Image style={{
                    width: Display.w1(24),
                    height: Display.w1(13),
                    marginLeft: Display.w1(4),
                    resizeMode: 'contain'
                }} source={require('../../img/merchant/ultimate.png')}/>
            }else if (this.state.data.merchantType == CheckinConstant.channel) {
                merchantTypeIconView = <Image style={{
                    width: Display.w1(24),
                    height: Display.w1(13),
                    marginLeft: Display.w1(4),
                    resizeMode: 'contain'
                }} source={require('../../img/merchant/channel.png')}/>
            }else if (this.state.data.merchantType == CheckinConstant.mainStore  || this.state.data.merchantType == CheckinConstant.branchStore) {
                merchantTypeIconView = <Image style={{
                    width: Display.w1(24),
                    height: Display.w1(13),
                    marginLeft: Display.w1(4),
                    resizeMode: 'contain'
                }} source={require('../../img/merchant/main_store.png')}/>
            }
        }

        let isMineStore = false;
        if (this.state.data && api.d.user && this.state.data.userId == api.d.user.id) {
            isMineStore = true;
        }

        return (
            <View style={{backgroundColor: 'transparent', marginTop: -Display.w1(71)}}>
                {
                    this.state.data ?
                        <View style={{
                            width: Display.w1(343),
                            marginLeft: Display.w1(16),
                            paddingTop: Display.w1(16),
                            backgroundColor: 'transparent'
                        }}>
                            <View style={{
                                backgroundColor: '#fff',
                                borderRadius: 12,
                                paddingLeft: Display.w1(12),
                                paddingRight: Display.w1(12)
                            }}>
                                <TouchableOpacity style={[styles.line, {marginTop: Display.w1(16)}]} onPress={press.onPress(this.btnOpenEnterprise)}>
                                    <ImageCache width={Display.w1(36)} height={Display.w1(36)}
                                                source={api.toSource(headimg)}/>
                                    <View style={{paddingLeft: Display.w1(8), flex:1, paddingRight:Display.w1(16)}}>
                                        <View style={styles.editLine}>
                                            <TextView style={[styles.fontTitle16, {
                                                maxWidth: Display.w1(208),
                                                color: "#323232"
                                            }]} numberOfLines={1} selectable={true}>{merchantName}</TextView>
                                            {merchantTypeIconView}
                                        </View>
                                        <View style={[styles.line, styles.middle, {marginTop: Display.w1(8)}]}>
                                            <TextView style={{fontSize: 12, color: "#808080"}}>{tags}</TextView>
                                            {/*<TextView style={{fontSize:12, color:"#808080", marginLeft:Display.w1(16)}}>10.75万关注</TextView>*/}
                                            <View style={styles.flex}/>
                                            {
                                                this.fromClerkStyle ?
                                                    <View style={[styles.line, styles.middle]}>
                                                        <TouchableOpacity style={[styles.middle, styles.line]} onPress={press.onPress(this.btnOpenMerchantExhibition)}>
                                                            <TextView style={{marginRight:Display.w1(5), fontSize:12, color:global_mainColor.mainColor}}>企业展示</TextView>
                                                            <ArrowRight width={Display.w1(6)} height={Display.w1(11)} stroke={global_mainColor.mainColor}/>
                                                        </TouchableOpacity>
                                                    </View>
                                                    :
                                                    null
                                            }
                                        </View>
                                    </View>
                                </TouchableOpacity>
                                <View style={{
                                    width: Display.w1(319),
                                    height: 1,
                                    backgroundColor: '#eeeeee',
                                    marginTop: Display.w1(18)
                                }}/>
                                <View style={[styles.line, styles.centerView, {height: Display.w1(41)}]}>
                                    {
                                        !isMineStore && this.merchantData && this.merchantData.merchantType && this.merchantData.merchantType != '365' ?
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onLogin(this.clickOnTheFocus)}>
                                                {
                                                    this.state.isFocus ?
                                                        <Image style={{width: Display.w1(18), height: Display.w1(18)}} source={require('../../img/merchant/merchantFavariteCancel.png')}/>
                                                        :
                                                        <Image style={{width: Display.w1(18), height: Display.w1(18), tintColor: '#808080'}} source={require('../../img/merchant/merchantFavarite.png')}/>
                                                }
                                                <TextView style={{marginLeft: Display.w1(5), fontSize: 12, color: this.state.isFocus ? '#FF2D55' : '#808080'}}>{this.state.isFocus ? '已收藏' : '收藏企业'}</TextView>
                                            </TouchableOpacity>
                                            : null
                                    }
                                    {
                                        this.phoneList.length > 0 ?
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onPress(this.btnCallPhone)}>
                                                <Image style={{width: Display.w1(18), height: Display.w1(18), tintColor: '#808080'}} source={require('../../img/merchant/checkinPhone.png')}/>
                                                <TextView style={{marginLeft: Display.w1(5), fontSize: 12, color: '#808080'}}>致电联系</TextView>
                                            </TouchableOpacity>
                                            :
                                            null
                                    }
                                    {
                                        this.fromClerkStyle ?
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onPress(this.btnOpenEventList)}>
                                                <Image style={{width: Display.w1(18), height: Display.w1(18), tintColor: '#808080'}} source={require('../../img/merchant/icon_shping.png')}/>
                                                <TextView style={{marginLeft: Display.w1(5), fontSize: 12, color: '#808080'}}>商品列表</TextView>
                                            </TouchableOpacity>
                                            :
                                            <TouchableOpacity style={[styles.flex, styles.centerView, styles.line]} onPress={press.onPress(this.btnOpenMerchantExhibition)}>
                                                <TextView style={{ marginRight: Display.w1(5), fontSize: 12, color: '#808080'}}>企业展示</TextView>
                                                <ArrowRight width={Display.w1(6)} height={Display.w1(11)}/>
                                            </TouchableOpacity>
                                    }
                                </View>
                                {/*未认证图标*/}
                                {
                                    this.state.data && this.state.data.certified == 0 ?
                                        <View style={[styles.absolute, {
                                            right: Display.w1(6),
                                            top: Display.w1(6)
                                        }]}>
                                            <Image style={{
                                                width: Display.w1(56),
                                                height: Display.w1(56)
                                            }}
                                                   source={require('../../img/merchant/merchantNotPass.png')}/>
                                        </View>
                                        : null
                                }
                            </View>
                        </View>
                        : null

                }
                <View>
                    {
                        this.state.merchantStatus && this.state.merchantStatus.live ?
                            this.liveInTheView() : null
                    }
                    {this.state.preData ? this.preSowingView() : null}
                </View>
            </View>
        );
    }

    recordScreenPlay = (playData,index,type) => {
        this.openPlayView(playData);
    }

    openPlayView = (data) => {
        if (this.liveType == 'push'){
            if (this.beginToLivePlay == 1){
                liveUtil.AlertGeneralPopup("提示",'当前正在直播中，前往观看录播视频会关闭当前直播，是否前往','取消','前往',()=>{
                    let param = {};
                    param.bool = true;
                    if(Platform.OS === "ios"){
                        LivePlayViewNativeModulePush.stopPush();
                    }else {
                        NativeModules.LivePlayNativeModule.jsToJava("stopPush",param,events=>{

                        });
                    }
                    this.jumpToWatch(data);
                },()=>{

                });
            }else {
                this.jumpToWatch(data);
            }
        } else {
            if (this.beginToLivePlay == 1){
                liveUtil.AlertGeneralPopup("提示",'当前正在观看直播中，前往观看录播视频会关闭当前直播，是否前往','取消','前往',()=>{
                    let stopParam = {};
                    stopParam.bool = true;
                    if (Platform.OS === "ios") {
                        LivePlayViewNativeModulePlay.stopPlay();
                    } else {
                        NativeModules.LivePlayNativeModule.jsToJava("stopPlay", stopParam, events => {
                        });
                    }
                    this.jumpToWatch(data);
                },()=>{

                });
            }else {
                this.jumpToWatch(data);
            }
        }
    }

    jumpToWatch = (data) => {
        if (data && data.video_url){
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:"AliyunPlayView",options:{url:data.video_url}});
            this.pageCallback({type:'down'});
            this.beginToLivePlay = 0;
            this.isWatch = 1;
        }
    }

    flatListItem=(data)=>{
        let item = data.item;
        return(
            <View key={'id'+item.id}>
                <LiveRecordedItem data={item}
                                  itemIndex={data.index}
                                  slectedIndex={this.state.slectedIndex}
                                  recordScreenPlay={this.recordScreenPlay}
                                  liveType={this.liveType}
                                  beginToLivePlay={this.beginToLivePlay}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index" + index;
    }

    liveHeadView = () => {
        return(
            <View>
                {this.headBgView()}
                {this.renderMerchantBasicInfoView()}
            </View>
        );
    }

    footView = () => {
        return (
            <View>
                {
                    this.state.list.length > 0 ?
                        <FooterView ref={(ref) => {
                            this.FooterView = ref;
                        }} callback={this.livaLoadMore}></FooterView> : null
                }
            </View>
        )
    }

    renderContentView = () => {
        return (
            <View style={{backgroundColor: 'transparent', flex: 1}}>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.footView}
                    ListHeaderComponent={this.liveHeadView}
                    scrollEventThrottle={50}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.state.status != "loading" && this.state.list.length == 0?
                                    <NomalEmpty noticeString={'暂无录播内容'}/>:null
                            }
                        </TouchableOpacity>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={this.isRefreshing}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    onScroll={this._onScroll.bind(this)}
                />
                {/*浮动标题栏*/}
                <View style={[styles.absolute, {top: 0}]}
                      onLayout={(e) => {
                          let {height, y} = e.nativeEvent.layout;
                      }}
                >
                    <StatusBarAndroid/>
                    <StatusBarIos/>
                    <View style={[styles.line, styles.middle, {height: Display.w1(44), width: constant.WINDOW.width}]}>
                        <TouchableOpacity style={[styles.center, {height: '100%', paddingHorizontal: Display.w1(16)}]}
                                          onPress={() => {
                                              this.exitView();
                                          }}>
                            <Image
                                style={{resizeMode: 'contain', width: Display.w1(10), height: Display.w1(16),tintColor:'#ffffff'}}
                                source={require("../../img/merchant/back.png")}></Image>
                        </TouchableOpacity>
                        <View style={[styles.centerView,styles.flex]}>
                            <TextView style={{fontSize: 18, color: '#ffffff',marginRight:Display.w1(26)}}>直播详情</TextView>
                        </View>
                    </View>
                </View>
                {/*浮动tab栏*/}
                {/*{this.renderFloatTabView()}*/}
                {/*企业过期提示*/}
                {
                    this.state.data && this.state.data.status !== undefined && this.state.data.status !== null && api.d.user && api.d.user.merchantCode == this.code ?
                        <MerchantPastDuePopupTips merchantData={this.state.data}/>
                        : null
                }
                {
                    this.state.showLine ?
                        <PopupWindow visible={this.state.showLine} mOpacity={1}
                                     backgroundColor="#40404030">
                            <View style={[styles.absolute, {width: constant.WINDOW.width, bottom: 0}]}>
                                <DropDownMenu callback={this.showLineOff} mText={this.phoneList} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        : null
                }
            </View>
        );
    }

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView}/>
        );
    };

}

export default LiveForDetails;
