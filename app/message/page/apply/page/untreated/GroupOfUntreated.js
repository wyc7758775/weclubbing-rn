import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    Platform,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../../core/NavView";
import api from "../../../../../core/api";
import styles from "../../../../../core/styles";
import constant from "../../../../../core/constant";
import Display from "../../../../../core/Display";
import press from "../../../../../core/press";
import TextView from "../../../../../component/TextView";
import Toast from "react-native-root-toast";
import SelectAgencyItem from "../../../../../channel/SelectAgencyItem";
import ButtonText from "../../../../../component/ButtonText";
import TitleBar from "../../../../../component/TitleBar";
import NomalEmpty from "../../../../../empty/NomalEmpty";
import AlertPopups from "../../../../../component/AlertPopups";
import MultiView from "../../../../../component/multiview";
import React from "react";
import ApplyOfView from "../view/ApplyOfView";
import SelectGroupPopover from "../../component/SelectGroupPopover";
import {getMerchantConfig} from "../../../../../pages/mainMine/assets/apis";
import imApi from "../../../../service";
import GroupPopupWindow from "../../../../component/GroupPopupWindow";
import imUtil from "../../../../util/imUtil";
import MessagePushServiceReceive from "../../../../../noticemessege/MessagePushServiceReceive";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


export default class GroupOfUntreated extends NavView {

    constructor(props) {
        super(props);

        this.type = 0;
        this.groupData = null;
        this.selectDoctorCallBack = null;
        this.merchantCode = '';
        if (props && props.merchantCode) {
            this.merchantCode = props.merchantCode;
        }

        this.state = {
            status:"content",
            list:[],
            groupArr:[],
            ids:'',
            selectedText: "全选",
            selectEditList:[],//选择list
            allSelected:false,
            isEmptyList:false,
            refresh:false,
            bShowCusNameInput:false,
            showAlert:false,
            peopleNumber:0,
        };
        this.pageIndex = 0;
        this.pageLimit = 10;
        this.more = true;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.ids = '';
    }

    componentDidMount() {
        //收到监听
        this.load();

    }
    componentWillUnmount(){

    }

    load = async () => {
        try {
            if (this.isRefreshing && this.merchantCode == ''){
                return;
            }

            this.isRefreshing = true;
            this.pageIndex = 0;

            let params = {
                index:this.pageIndex,
                limit:this.pageLimit,
                status:JSON.stringify([0]),
                merchantCode:this.merchantCode,
            };
            this.setState({status:'loading', isEmptyList:false});
            imApi.getMultipleGroupsMerchantGroupApplyPage(params,this.loadSuccess,(data) => {
                this.setState({status:'content', isEmptyList:false, isRefreshing: false});
            });


        } catch (erro) {
            console.warn(erro)
            // this.getStorage()
        } finally {
            this.setState({
                isRefreshing: false
            })
        }
    }

    loadMore = () => {
        if(!this.more){
            return;
        }
        if (this.isLoadMore){
            return;
        }
        this.pageIndex = this.pageIndex + 1;
        this.isLoadMore = true;

        let params = {
            index:this.pageIndex,
            limit:this.pageLimit,
            status:JSON.stringify([0]),
            merchantCode:this.merchantCode,
        };
        this.setState({status:'loading', isEmptyList:false});
        imApi.getMultipleGroupsMerchantGroupApplyPage(params,this.loadSuccess,(data) => {
            this.setState({status:'content', isEmptyList:false, isRefreshing: false});
        });
    }

    loadSuccess =(data)=> {
        if (data) {
            let list = this.state.list;
            let selectEditList = this.state.selectEditList;
            if (data && data.list) {
                if(data.index <= 1){
                    list = data.list;
                    for (let i = 0; i < data.list.length; i++) {
                        selectEditList.push(false);
                    }
                } else if(data.list.length){
                    list = list.concat(data.list);
                    for (let i = 0; i < data.list.length; i++) {
                        selectEditList.push(false);
                    }
                }
            }

            this.pageIndex = data.index;
            this.pageLimit = data.limit;
            this.more = data.index < data.page;
            this.isRefreshing = false;
            this.isLoadMore = false;
            let isEmptyList = list.length > 0 ? false : true;
            this.setState({list:list, status:'content', isEmptyList:isEmptyList,selectEditList:selectEditList});
        }else{
            this.more = false;
            this.isRefreshing = false;
            this.isLoadMore = false;
            this.setState({status:'content'});
        }
    }


    loadError =(status, resultCode, message, data)=> {
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        this.setState({status:'content'});
    }

    //刷新
    _onRefresh = () =>{
        if(this.isLoadMore || this.isRefreshing){
            return;
        }
        this.load();
    }
    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll=(event)=> {
        if(this.isLoadMore || !this.more || this.isRefreshing){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    agreeApply =()=> {
        if (this.selectGroupPopover) {
            let applyIdArr = [];
            for (let i = 0; i < this.state.selectEditList.length; i++) {
                if (this.state.selectEditList[i] && this.state.list[i]) {
                    applyIdArr.push(this.state.list[i].id);
                }
            }
            if (applyIdArr.length > 0) {
                let ids = JSON.stringify(applyIdArr);
                this.ids = ids;
                imApi.getMultipleGroupsMerchantGroupList({owner:api.d.user.id + ''},(groups)=>{
                    if (groups && groups.length > 0) {
                        let data = {
                            showAlert:true,
                            ids:this.ids,
                            groups:groups
                        }
                        this.selectGroupPopover.openAlert(data);
                    }else {
                        if (this.groupPopupRef) {
                            let params = {
                                title: '暂无企业群',
                                content: '是否创建企业群',
                                showAlert: true,
                            }
                            this.groupPopupRef.openAlert(params);
                        }
                    }
                },(status, resultCode, message, data)=>{
                    Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
            } else {
                Toast.show("请选择至少一个成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }
    }

    refusedApply =()=> {
        let applyIdArr = [];
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (this.state.selectEditList[i] && this.state.list[i]) {
                applyIdArr.push(this.state.list[i].id);
            }
        }
        if (applyIdArr.length > 0) {
            let ids = JSON.stringify(applyIdArr);
            if (ids != '') {
                let params = {
                    ids:ids,
                    userId: api.d.user.id,
                    status: 2
                }
                imApi.postMultipleGroupsMerchantGroupApplyAudit(params,(data)=>{
                    this.setState({showInputAlert:false});
                    this.load();
                    if (MessagePushServiceReceive) {
                        MessagePushServiceReceive.messageReq();
                    }
                    Toast.show("已拒绝", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                });
            }

        } else {
            Toast.show("请选择至少一个成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    openSelectAll =()=> {

        //是否已全选
        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (slectedAll) {
                this.state.selectEditList[i] = false;
            }else {
                this.state.selectEditList[i] = true;
            }
        }
        let num = 0;
        if (!slectedAll) {
            num = this.state.selectEditList.length;
        }
        this.setState({refresh:true,peopleNumber:num});
    }

    footView=()=>{

        let slectedAll = true;
        for (let i = 0; i < this.state.selectEditList.length; i++) {
            if (!this.state.selectEditList[i]) {
                slectedAll = false;
                break;
            }
        }

        return(
            <View style={{width:constant.WINDOW.width,height:Display.w1(screenH > 800 && Platform.OS === "ios"  ? 84 : 64),backgroundColor:'#ffffff'}}>
                <View style={[styles.middle,styles.line,{width:constant.WINDOW.width,height:Display.w1(64),borderTopWidth: 1,borderTopColor:'#f4f4f4'}]}>
                    <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(60),height:Display.w1(64),marginLeft:Display.w1(12)}]} onPress={press.onPress(this.openSelectAll)}>
                        {
                            slectedAll ?
                                <Image source={require('../../../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                :
                                <Image source={require('../../../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                        }
                        <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft: 5,marginTop: 2.5}]}>{this.state.selectedText}</TextView>
                    </TouchableOpacity>
                    <View style={[styles.centerView,{wheight:Display.w1(64),marginLeft:Display.w1(12)}]}>
                        <TextView style={[styles.fontTitle14,{color:'#27292B'}]}>{'共计' + this.state.peopleNumber + '人'}</TextView>
                    </View>
                    <View style={styles.flex}/>
                    <View style={[styles.line]}>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(44),backgroundColor:'#F1F2F5',borderTopLeftRadius:Display.w1(22),borderBottomLeftRadius:Display.w1(22)}]} onPress={press.onPress(this.refusedApply)}>
                            <TextView style={[styles.fontTitle15,{color:'#27292B'}]}>{'拒绝'}</TextView>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:Display.w1(44),backgroundColor:'#2E6DFF',borderTopRightRadius:Display.w1(22),borderBottomRightRadius:Display.w1(22)}]} onPress={press.onPress(this.agreeApply)}>
                            <TextView style={[styles.fontTitle15,{color:'#ffffff'}]}>{'同意'}</TextView>
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        )
    }

    selectedItem = (index) => {
        if (this.state.selectEditList[index] !== undefined) {
            this.state.selectEditList[index] = !this.state.selectEditList[index];
            let userIdArr = [];
            for (let i = 0; i < this.state.selectEditList.length; i++) {
                if (this.state.selectEditList[i] && this.state.list[i]) {
                    userIdArr.push(this.state.list[i].userId);
                }
            }
            this.setState({refresh:true,peopleNumber:userIdArr.length});
        }
    }

    flatListItem=(data)=>{
        let item = data.item;
        let slected = this.state.selectEditList[data.index];
        return(
            <View key={'id'+item.id}>
                <ApplyOfView data={item}
                                  allSelected={this.state.allSelected}
                                  onPress={this.selectedItem}
                                  state={'Agent'}
                                  areArr={this.state.groupArr}
                                  type={this.type}
                                  slected={slected}
                                  index={data.index}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index"+item.id;
    }

    renderContentView = () => {
        var str = this.isLoadMore ? "正在加载" : "点击加载更多"
        let more = this.more && this.state.list.length > 0 ? <View style={[styles.center, styles.middle]}><ButtonText onPress={this.loadMore} label={str}/></View> : <View style={{height:Display.w1(15)}}/>;

        return (
            <View style={[styles.container,{backgroundColor:'#f4f4f4'}]}>
                {
                    !this.state.isEmptyList ?
                        <FlatList
                            renderItem={this.flatListItem}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent={more}
                            scrollEventThrottle={50}
                            state={this.state}
                            refreshControl={
                                <RefreshControl
                                    refreshing={false}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                        />
                        :
                        <NomalEmpty noticeString={'努力加载完成，但列表空空如也'}/>
                }
                {this.state.showInputAlert ? <AlertPopups showoPopup={this.state.showInputAlert}  title={'请输入群名称'}  cancelButton={()=>{this.setState({showInputAlert:false})}} confirmButton={this.confirmButton} maxLength={16}/> : null}
                {
                    this.state.list.length > 0 ? this.footView() : null
                }
                { this.groupPopupWindow() }
                <SelectGroupPopover ref={(ref)=>{ this.selectGroupPopover = ref }} selectedPressSure={this.load}/>
            </View>

        )
    }

    confirmButton = (groupName) => {
        if(api.d.user && api.d.user.id && api.d.user.merchantCode && groupName && groupName != ''){

            imUtil.createGroupMerchants(groupName,api.d.user.merchantCode,(data)=>{
                if (data) {
                   if (this.ids != '') {
                       let params = {
                           ids: this.ids,
                           userId: api.d.user.id,
                           groupId: data,
                           status: 1
                       }
                       imApi.postMultipleGroupsMerchantGroupApplyAudit(params,(data)=>{
                           this.setState({showInputAlert:false});
                           this.load();
                           if (MessagePushServiceReceive) {
                               MessagePushServiceReceive.messageReq();
                           }
                           Toast.show("创建成功，已同意入群申请", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                       });
                   }
                } else {
                    Toast.show("创建群失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            },(status, resultCode, message, data)=>{
                Toast.show( message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }
    }

    groupPopupWindow = () => {
        return(
            <GroupPopupWindow
                ref={(ref)=>{ this.groupPopupRef = ref }}
                onPressSure={()=>{
                    this.setState({showInputAlert:true});
                }}
            />
        );
    }

    render() {
        return (
            <View style={[styles.container]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../../../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
