import {
    DeviceEventEmitter,
    FlatList,
    Image,
    PanResponder,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import Display from "../../../core/Display";
import constant from "../../../core/constant";
import NavView from "../../../core/NavView";
import React from "react";
import api from "../../../core/api";
import MerchantTypePermission from "../../../core/util/MerchantTypePermission";
import CheckinConstant from "../../../merchantCheckin/CheckinConstant";
import util from "../../../core/util";
import operaFile from "../../../huanxinim/operaFile";
import Toast from "react-native-root-toast";
import styles from "../../../core/styles";
import ImageCache from "../../../component/ImageCache";
import TextView from "../../../component/TextView";
import press from "../../../core/press";
import MerchantTypeConstant from "../../../core/util/MerchantTypeConstant";
import ActionAdd from "../../../component/ActionAdd";
import SearchBar from "../../../search/SearchBar";
import TitleBar from "../../../component/TitleBar";
import NomalEmpty from "../../../empty/NomalEmpty";
import {Header} from "react-navigation";
import MultiView from "../../../component/multiview";
import imUtil from "../../util/imUtil";


const ROWHEIGHT = Display.w1(80);
export default class IMMyGroupList extends NavView {
    constructor(props) {
        super(props);

        this.MerchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.MerchantData)
        {
            this.MerchantData = this.props.navigation.state.params.MerchantData;
        }

        this.itemHeight = constant.WINDOW.width/12 +64;
        this.state = {
            letters: [],
            scrollIndex:[],
            clerklist:[],
            searchCity:null,
            groupsListData:[],
            showLettersBg:false,
            status:'content',
            cunrrentIndex:-1,
            loadIndex:26,
            showAdd:false,
            showIndex:false,
            canCreateProxy:false,
            merchantData:null,
            showPartner:false,
            showAttachment:false,
        };

        this.imageArr = [];
        this.businessimageArr = [];
        this.count = 0;
        this.currentIndex = -1;
        this.gruoptype = 0;
    }

    static defaultProps = {
        callback: null,
    };

    props : {
        callback:PropTypes.func,
    };

    componentWillMount(){

        this.groupCreatedSuccessfully = DeviceEventEmitter.addListener('GroupCreatedSuccessfully',this.GroupCreatedSuccessfully);
        this.groupNameChange = DeviceEventEmitter.addListener('groupNameChange',this.GroupCreatedSuccessfully);

        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
            onPanResponderMove: this.onLetterScroll,
            onPanResponderRelease: this.onLetterRelease,
        });
    }
    componentDidMount(){
        this.load();
        this.LoadLocalImage();
        this.LoadLocalBusinessManager();
        this.whetherProxyGroupCanCreated();
    }

    componentWillUnmount(){
        this.timer && clearTimeout(this.timer);
        this.groupCreatedSuccessfully && this.groupCreatedSuccessfully.remove();
        this.groupNameChange && this.groupNameChange.remove();
    }

    whetherProxyGroupCanCreated =()=>{
        if (api.d.user && api.d.user.merchantCode) {
            api.merchantInfo(api.d.user.merchantCode, (status, resultCode, message, data) => {
                let isChannelPermission = MerchantTypePermission.merchantHavePermission(api.d.user.merchantType, CheckinConstant.channel);
                let merchantStatus = util.getMerchantStatus(data);
                let canCreateProxy = false;
                if (isChannelPermission) {
                    canCreateProxy = true;
                    // this.openView('MerchantsChannelSelectAgency', {type: 0});
                } else if (merchantStatus && merchantStatus.status == 3) {
                    // Toast.show('您的品牌厂商权限已过期，无法创建', {
                    //     duration: Toast.durations.SHORT,
                    //     position: Toast.positions.BOTTOM
                    // });
                }else {
                    // Toast.show('您还不是品牌厂商，请升级为品牌厂商', {
                    //     duration: Toast.durations.SHORT,
                    //     position: Toast.positions.BOTTOM
                    // });
                }
                if (merchantStatus && merchantStatus.status) {
                    if (merchantStatus.status != 1){

                    }
                }
                this.setState({ merchantData: data , canCreateProxy: canCreateProxy});
            });
        }
    }


    LoadLocalImage =()=>{
        imUtil.loadLocalImage((imageList)=>{
            this.imageArr = imageList;
        });
    }

    LoadLocalBusinessManager =()=>{
        imUtil.loadLocalBusinessManager((imageList)=>{
            this.businessimageArr = imageList;
        });
    }


    load =()=>{
        this.setState({status:'loading'});
        // 加入的所有群聊
        api.huanXinImGroupJoinedgroups(api.d.user.id,this.GroupJoinedgroupsSuccess, this.GroupJoinedgroupsError);
        // 有没有合伙人团队
        api.clerk_mine_list(0,5,'',this.clerkListSuccess);
        // 是不是365名片
        if(api.d.user && api.d.user.merchantCode){
            api.merchantInfo(api.d.user.merchantCode, (status, resultCode, message, data)=>{
                if (data.merchantType==365) {
                    this.setState({showAttachment:true});
                }
            });
        }
    }

    GroupCreatedSuccessfully =()=>{
        // this.setState({status:'loading'});
        this.load();
    }

    GroupJoinedgroupsSuccess = (status, resultCode, message, data) => {
        console.log('data====',data)
        if (data && data.length > 0){
            this.setState({groupsListData:data,showAdd:false,status:'content'});
        }else {
            this.setState({status:'content',groupsListData:[]});
        }
    };

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        this.setState({status:'content',groupsListData:[]});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    clerkListSuccess = (status, resultCode, message, data) => {
        let arr = [];
        if(data){
            for (let i = 0; i < data.length; i++) {
                let dataSou = data[i];
                arr.push(dataSou);
            }
        }
        this.setState({clerklist:arr});
    };

    onStartShouldSetPanResponder=(evt, gestureState)=>{
        return true;
    }

    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }


    onLetterRelease =(e)=>{
        //this.setState({showLettersBg:false});
    }

    setSelectDoctor =(name)=>{
        if (name) {
            this.load();
        }
        DeviceEventEmitter.emit('MessageCallbackRefresh',null);
    }

    callbackToRefresh =()=>{
        this.load();
    }

    _chatNameClick=(datas)=> {

        api.HuanXinImUserInfo(datas.owner,  (status, resultCode, message, data) => {
            let imageUserArr = this.imageArr;
            if(datas.type == 3){
                imageUserArr = this.businessimageArr;
            }
            api.load('groupId' + datas.groupId,(error, clerkData) =>{
                this.openView('IMGroupChatPage', {data:datas,imageArr:imageUserArr, checkListArr:clerkData,networkStatus:this.state.changeNetworkStatus,merchantData:data,selectDoctorCallBack:((data)=>{
                        this.setSelectDoctor(data);
                    })});
            });

        });
    }

    _renderListRow=(data)=> {

        let headimg  = 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';
        let datas = data.item;
        let groupType = '';
        let ImgWidth = Display.w1(42);
        let ImgHeight = Display.w1(16);
        let groupTypeImg = require('../../../message/image/yourCommunityGroup.png');
        let mygroup = false;
        if (datas.type == 1){
            if (datas.owner == api.d.user.id) {
                ImgWidth = Display.w1(62);
                groupTypeImg = require('../../../message/image/MyYourCommunity.png');
            }else {
                groupType = '企业群';
                groupTypeImg = require('../../../message/image/YourCommunity.png');
            }
        } else if (datas.type == 2){
            if (datas.owner == api.d.user.id) {
                ImgWidth = Display.w1(62);
                groupTypeImg = require('../../../message/image/MyGroupOfAgents.png');
            } else {
                groupType = '代理群';
                groupTypeImg = require('../../../message/image/TheAgentOf.png');
            }
        }else if (datas.type == 3){
            if (datas.owner == api.d.user.id) {
                ImgWidth = Display.w1(72);
                groupTypeImg = require('../../../message/image/MyThePartnershipCrowd.png');
            } else {
                groupType = '合伙人群';
                ImgWidth = Display.w1(50);
                groupTypeImg = require('../../../message/image/ThePartnershipCrowd.png');
            }
        }

        return (
            <TouchableOpacity
                style={[styles.line,styles.middle,{
                    height: ROWHEIGHT,
                    width: constant.WINDOW.width,
                    padding: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,
                }]}
                onPress={()=> {
                    this._chatNameClick(datas);
                }}>
                <View>
                    {
                        datas.headimg ?
                            <ImageCache thumbnailRatio={1.2} width={Display.w1(40)} height={Display.w1(40)} borderRadius={Display.w1(6)} source={api.toSource(datas.headimg)} />
                            :<Image style={{tintColor:"#A0A0A0",width:Display.w1(40),height:Display.w1(40),borderRadius:Display.w1(6)}} source={api.toSource(headimg)} />
                    }
                </View>
                <View style={[styles.line,styles.middle,{marginLeft:Display.w1(10),maxWidth:Display.w1(245), height: Display.w1(30)}]}>
                    <TextView style={{color:"#323232", fontSize:14}} numberOfLines={2}>{datas.name ? datas.name : ''}</TextView>
                    <View style={[styles.centerView,{padding:2}]}>
                        <Image source={groupTypeImg} style={[{ marginLeft: 5, width: ImgWidth, height: ImgHeight, resizeMode:'contain' }]}/>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    addGroup = () => {
        this.openView("IMChooseaFriend");
    }

    rightView = () => {
        return(
            <View style={[styles.middle,styles.line]}>
                <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(this.addGroup)}>
                    <Image source={require("../../../img/huanxinIM/IMAdd.png")} style ={{ width:Display.w1(18),height:Display.w1(18)}}/>
                </TouchableOpacity>
            </View>
        );
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [ROWHEIGHT, 0, this.itemHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    _keyExtractor = (item, index) => ("item"+index);

    addNote = () =>{
        this.setState({showAdd:!this.state.showAdd});
    }

    clickCenleShow  = () =>{
        this.setState({showAdd:false});
    }

    rightAddView = () =>{
        if((api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA)) || this.state.clerklist.length > 0){
            return(
                <ActionAdd onPress={this.addNote} width={Display.w1(16)} height={Display.w1(16)} marginRight={5} stroke='#323232'/>
            )
        }else {
            return null;
        }
    }

    createSubordinateStaff = () =>{
        const { merchantData } = this.state;
        api.huanXinImGroupJoinedgroups(api.d.user.id,(status, resultCode, message, data) => {

            if (data == null || data == undefined){
                return;
            }

            if (data.length > 0){

                let isEnterprise = false;
                let groudData = {};
                let groudCount = 0;
                for (let i = 0; i < data.length; i++)  {
                    let datasou = data[i];
                    if (datasou.type == 1 && datasou.owner == api.d.user.id){
                        groudData = datasou;
                        isEnterprise = true;
                        groudCount = groudCount + 1;
                    }
                }
                // console.warn(merchantData.merchantType,'groudCount==='+groudCount);
                // if (isEnterprise){
                //     if (merchantData && merchantData.merchantType) {
                //        let hasBool = imUtil.hasRaderPermission(merchantData.merchantType);
                //        // 3万以上的可创建4个企业群，普通的只能一个
                //        if (hasBool && groudCount <= 4) {
                //            if (groudCount >= 4) {
                //                Toast.show('企业群创建已达上限', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                //            } else {
                //                this.createGroupChat();
                //            }
                //        } else {
                //            Toast.show('已有企业群，暂且只能创建一个', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                //        }
                //     }
                //
                // } else {
                //     this.createGroupChat();
                // }
                if (isEnterprise){
                    Toast.show('已有企业群，暂且只能创建一个', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }{
                    this.createGroupChat();
                }
            }else {
                this.createGroupChat();
            }

        }, (status, resultCode, message, data) => {
             console.warn(data);
        });
    }

    createGroupChat = () =>{
        const { merchantData } = this.state;
        let ret = this;
        if (merchantData && merchantData.name && merchantData.bgUrls) {
            let params = {
                groupname:merchantData.name,
                owner:api.d.user.id,//群主的环信ID
                desc:"未设置",//群描述
                headimg:merchantData.bgUrls[0],
                public:true, //是否公开群
                maxusers:2000, //最大人数，默认200，最大2000
                members_only:true, // 申请入群是否需要审核
                allowinvites:false, // 是否允许群成员邀请别人入群
                tags:"未设置",//群标签1
                type:1
            };
            let jsondata = JSON.stringify(params);
            api.huanXinImGroupCreate(jsondata,(status, resultCode, message, data) => {
                Toast.show('创建群成功', {duration: 4000, position: Toast.positions.BOTTOM});
                let groudData = {groupId:message,name:merchantData.name};
                ret.openView('IMGroupChatPage',{data:groudData,MerchantData:merchantData,selectDoctorCallBack:(()=>{
                        ret.callbackToRefresh();
                    })});
            }, (status, resultCode, message, data) => {
                Toast.show(message + '', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }
    }


    clickAddGroup = (type) =>{
        if (type == 1) {
            // IMCreateGroup IMinvitationBranch IMSelectInvitedMerchants
            if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA || api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PASTDUE)){
                this.openView('IMSelectInvitedMerchants',{pageType:'create',returnCallback:()=>{
                                // console.warn('jinlai')
                    }});
            }else {
                Toast.show('您还未入驻企业，请入驻', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }

        }else if (type == 2){

            // api.clerk_mine_list(0,10000,'',(status, resultCode, message, data) => {
            //
            //     if(data){
            //         let dataArr = [];
            //         for (let i = 1; i < data.length; i++) {
            //             data[i]['selected'] = false;
            //             if (data[i].role == 1){
            //                 dataArr.push(data[i]);
            //             }
            //         }
            //         if (dataArr.length > 0){
            //             this.openView('IMCreatePartnerGroup',{pageType:'create'});
            //         } else {
            //             Toast.show('您还不是事业合伙人，无法创建', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            //         }
            //     }else{
            //
            //     }
            //
            // });

            this.openView('IMCreatePartnerGroup',{pageType:'create'});

        }else {
            //     if (api.d.user && api.d.user.merchantCode) {
            //         api.merchantInfo(api.d.user.merchantCode, (status, resultCode, message, data) => {
            //             let isChannelPermission = MerchantTypePermission.merchantHavePermission(api.d.user.merchantType, CheckinConstant.channel)
            //             let merchantStatus = util.getMerchantStatus(data);
            //             console.warn(isChannelPermission)
            //             console.warn(merchantStatus)
            //             if (isChannelPermission) {
            //                 this.openView('MerchantsChannelSelectAgency', {type: 0});
            //             } else if (merchantStatus && merchantStatus.status == 3) {
            //                 Toast.show('您的品牌厂商权限已过期，无法创建', {
            //                     duration: Toast.durations.SHORT,
            //                     position: Toast.positions.BOTTOM
            //                 });
            //             }else {
            //                 Toast.show('您还不是品牌厂商，请升级为品牌厂商', {
            //                     duration: Toast.durations.SHORT,
            //                     position: Toast.positions.BOTTOM
            //                 });
            //             }
            //         });
            //     }
            this.openView('MerchantsChannelSelectAgency', {type: 0});
        }
    }

    search = (txt) =>{
        if (txt && txt != null && txt != ''){
            let searchArr = [];
            for (let i = 0;i<this.state.groupsListData.length;i++) {
                let groupData = this.state.groupsListData[i];
                if (groupData && groupData.name && groupData.name != ''){
                    if (groupData.name.indexOf(txt) != -1){
                        searchArr.push(groupData);
                    }
                }
            }
            this.setState({groupsListData:searchArr,showAdd:false});
        } else {
            this.load();
        }
    }

    searchView = () => {
        return(
            <View style={[styles.padding4,styles.left10,{width:constant.WINDOW.width - Display.w1(120), height:40}]}>
                <SearchBar search={this.search} placeholderString={'请输入需要搜索的群名称'} autoFocus={false}/>
            </View>
        );
    }

    //刷新
    _onRefresh = () =>{
        this.load();
    }


    renderView = () => {
        let showView = false;
        if(api.d.user && (api.d.user.merchantTypeStatus == MerchantTypeConstant.MERCHANT_STATUS_PSAA)){
            showView = true;
        }
        return(
            <View style={[ {flex: 1,
                flexDirection: 'column',
                backgroundColor: '#F4F4F4'}]}
            >
                <TitleBar leftView={this.getBackView()} titleView={this.searchView()} rightView={this.rightAddView()}/>
                <FlatList
                    ref={listView => this._listView = listView}
                    renderItem={this._renderListRow}
                    initialNumToRender={40}
                    data={this.state.groupsListData}
                    // getItemLayout={this._getItemLayout}
                    style={{backgroundColor: '#FFFFFF'}}
                    keyExtractor={this._keyExtractor}
                    removeClippedSubviews={false}
                    windowSize={200}
                    state={this.state}
                    refreshControl={
                        <RefreshControl
                            refreshing={false}
                            onRefresh={this._onRefresh.bind(this)}
                        />
                    }
                    ListEmptyComponent={
                        <View style={[ {flex: 1,
                            flexDirection: 'column'}]}
                        >
                            {
                                this.state.groupsListData.length == 0 && this.state.status == 'content' ?
                                    <NomalEmpty noticeString={"抱歉，没有找到哦～"}/> : null
                            }
                        </View>
                    }
                />
                {
                    this.state.showAdd ? <TouchableOpacity style={[styles.absolute,{width:'100%',height:'100%',backgroundColor:'#ffffff',opacity:0.1,marginTop:Header.HEIGHT}]} onPress={press.onPress(this.clickCenleShow)}></TouchableOpacity> : null
                }
                {
                    this.state.showAdd ?
                        <TouchableOpacity style={[styles.absolute,styles.bottom,styles.center,{width:constant.WINDOW.width,marginTop:Header.HEIGHT+Display.w1(15),marginRight:5}]} onPress={press.onPress(this.clickCenleShow)}>
                            <View style={[styles.middle,{width:Display.w1(160),maxHeight:Display.w1(156),margin:Display.w1(5),
                                borderRadius:6,
                                backgroundColor:'#fff',
                                shadowColor: "rgba(0, 0, 0, 0.16)",
                                shadowOffset: {
                                    width: 0,
                                    height: 1
                                },
                                shadowRadius: 2,
                                shadowOpacity: 1,
                                elevation:5}]}>
                                {
                                    showView && !this.state.showAttachment ?
                                        <TouchableOpacity style={[styles.centerView,styles.line,{width:Display.w1(160),height:Display.w1(100) / 2}]} onPress={press.onPress(this.clickAddGroup,1)}>
                                            <Image source={require("../../../message/image/icon_enterprise.png")} style ={{ width:Display.w1(18),height:Display.w1(18),marginRight:Display.w1(14)}}/>
                                            <TextView style={{color:"#37424D", fontSize:16}}>{'创建企业群'}</TextView>
                                        </TouchableOpacity> : null
                                }
                                <View style={{width:Display.w1(100),height:0.5,backgroundColor:'#EEEEEE'}}></View>
                                {
                                    this.state.clerklist.length > 0 || showView ?
                                        <TouchableOpacity style={[styles.centerView,styles.line,{width:Display.w1(160),height:Display.w1(100) / 2}]} onPress={press.onPress(this.clickAddGroup,2)}>
                                            <Image source={require("../../../message/image/icon_team.png")} style ={{ width:Display.w1(18),height:Display.w1(18),marginRight:Display.w1(14),marginLeft:Display.w1(16)}}/>
                                            <TextView style={{color:"#37424D", fontSize:16}}>{'创建合伙人群'}</TextView>
                                        </TouchableOpacity> : null
                                }
                                {
                                    this.state.canCreateProxy && showView ? <View style={{width:Display.w1(100),height:0.5,backgroundColor:'#EEEEEE'}}></View> : null
                                }
                                {
                                    this.state.canCreateProxy && showView ? <TouchableOpacity style={[styles.centerView,styles.line,{width:Display.w1(160),height:Display.w1(140) / 3}]} onPress={press.onPress(this.clickAddGroup,3)}>
                                        <Image source={require("../../../message/image/icon_store.png")} style ={{ width:Display.w1(18),height:Display.w1(18),marginRight:Display.w1(14)}}/>
                                        <TextView style={{color:"#37424D", fontSize:16}}>{'创建代理群'}</TextView>
                                    </TouchableOpacity> : null
                                }
                            </View>
                        </TouchableOpacity> : null
                }
            </View>
        )
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}
