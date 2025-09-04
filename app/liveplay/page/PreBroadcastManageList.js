import React from "react";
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
import NavView from "../../core/NavView";
import styles from "../../core/styles";
import constant from "../../core/constant";
import Display from "../../core/Display";
import press from "../../core/press";
import TextView from "../../component/TextView";
import TitleBar from "../../component/TitleBar";
import NomalEmpty from "../../empty/NomalEmpty";
import MultiView from "../../component/multiview";
import PreBroadcastItem from "../view/PreBroadcastItem";
import liveApi from "../service";
import liveUtil from "../liveUtil";
import AlertPopupBox from "../../component/AlertPopupBox";
import FooterView
    from "../../component/FooterView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class PreBroadcastManageList extends NavView {

    constructor(props) {
        super(props);

        this.chatroomId = null;
        this.pageCallback = null;
        this.beginToLivePlay = 0;
        this.liveTitle = null;
        this.liveImage = null;
        const { chatroomId, pageCallback, beginToLivePlay, liveTitle, liveImage } = this.props.navigation.state.params;
        if (chatroomId) {
            this.chatroomId = chatroomId;
        }
        if (pageCallback){
            this.pageCallback = pageCallback;
        }
        if (beginToLivePlay) {
            this.beginToLivePlay = beginToLivePlay;
        }
        if (liveTitle) {
            this.liveTitle = liveTitle;
        }
        if (liveImage) {
            this.liveImage = liveImage;
        }

        this.itemIndex = -1;
        this.state = {
            status:"content",
            list:[],
            playData:null,
            alertData:null,
            showAlert:false,
            slectedIndex:this.itemIndex,
        };
        this.index = 1;
        this.limit = 10;
        this.more = false;
        this.isLoadMore = false;
        this.isRefreshing = false;
        this.liveData = null;
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () => {
        if (this.isRefreshing) {
            return;
        }
        this.isRefreshing = true;
        this.index = 1;
        if (this.chatroomId){
            this.setState({status:'loading'});
            liveApi.recordingPrecastPage(this.index,this.limit,this.chatroomId,this.recordingPrecastPageSuccess, this.recordingPrecastPageError);
        }
    }

    loadMore = () => {
        if (this.isLoadMore || this.isRefreshing) {
            return
        }
        if (this.FooterView) {
            this.FooterView.setLoadding(true)
        }
        this.isLoadMore = true;
        this.index = this.index + 1;
        if (this.chatroomId){
            liveApi.recordingPrecastPage(this.index,this.limit,this.chatroomId,this.recordingPrecastPageSuccess, this.recordingPrecastPageError);
        }
    }

    recordingPrecastPageSuccess  = (status, resultCode, message, data) => {
        if (data){
            let list = this.state.list;
            if (data && data.list) {
                if(data.index <= 1 && this.index == 1) {
                    list = data.list;
                } else if(data.list.length){
                    list = list.concat(data.list);
                }
            }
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

    recordingPrecastPageError  = (status, resultCode, message, data) => {
        console.warn('Error', message, data);
        this.more = false;
        this.isRefreshing = false;
        this.isLoadMore = false;
        if (this.FooterView) {
            this.FooterView.setLoadding(false)
        }
        this.setState({status:'content'});
    }

    footView = () => {
        return (
            <View>
                {
                    this.state.list.length > 0 ?
                        <FooterView ref={(ref) => {
                            this.FooterView = ref;
                        }} callback={this.loadMore}></FooterView> : null
                }
            </View>
        )
    }


    showCusNameInput = () => {

    }

    btnCusType =(name)=> {

    }

    selectedItem = (data,index) => {
        this.setState({slectedIndex:index,playData:data});
    }

    clickCheck = (data,index) => {
        if (data){
            if (Platform.OS === 'ios') {
                this.props.navigation.push("LiveInfoEditor", {data: data, chatroomId: this.chatroomId, typePage:'check', newSuccessCallback:()=>{
                        this.load();
                    }});
            }else {
                this.openView("LiveInfoEditor", {data: data, chatroomId: this.chatroomId, typePage:'check', newSuccessCallback:()=>{
                        this.load();
                    }});
            }
        }
    }

    popupDownMenu = (num,text,data) => {
        if (text == '删除'){
            this.liveData = data;
            if (data && data.id) {
                let param = {
                    title:'通知',
                    sureText:'删除',
                    type:'delete',
                    content:'是否删除该预播信息？',
                }
                this.setState({alertData:param,showAlert:true});
            }
        }
    }

    alertOnPressSure = () => {
        if (this.liveData && this.liveData.id) {
            liveApi.recordingPrecastDel(this.liveData.id,(status, resultCode, message, data) => {
                //console.warn('删除成功', message, data);
                this.load();
            }, (status, resultCode, message, data) => {
                //console.warn('删除失败', message, data);
            });
        }
        this.setState({showAlert:false});
    }

    alertOnPressCancel = () => {
        this.setState({showAlert:false});
    }

    flatListItem=(data)=>{
        let item = data.item;
        return(
            <View key={'id'+item.id}>
                <PreBroadcastItem data={item}
                                  itemIndex={data.index}
                                  onPress={() => this.selectedItem(data,data.index)}
                                  slectedIndex={this.state.slectedIndex}
                                  recordScreenPlay={this.clickCheck}
                                  popupDownMenu={this.popupDownMenu}
                />
            </View>
        )
    }

    _keyExtractor=(item, index)=>{
        return "index" + index;
    }

    // 确认
    openDetermine =()=> {
        const { playData } = this.state;
    }

    recordingSetPlaySuccess  = (status, resultCode, message, data) => {
        console.warn('设置成功', message, data);
        this.setState({slectedIndex:this.itemIndex},()=>{
            if (this.pageCallback){
                this.pageCallback(true);
            }
        });
    }

    recordingSetPlayError  = (status, resultCode, message, data) => {
        console.warn('设置失败', message, data);
    }

    //上拉刷新
    _onRefresh() {
        if (this.isRefreshing|| this.isLoadMore) {
            return;
        }
        this.load();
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
            this.loadMore();
        }
    }

    newPreBroadcast = () => {
        if (this.chatroomId && this.liveTitle && this.liveImage){
            let parame = {description:this.liveTitle,bgUrl:this.liveImage};
            if (Platform.OS === 'ios') {
                this.props.navigation.push("LiveInfoEditor", {chatroomId: this.chatroomId, data:parame, typePage:'new', newSuccessCallback:()=>{
                        this.load();
                    }});
            }else {
                this.openView("LiveInfoEditor", {chatroomId: this.chatroomId, data:parame, typePage:'new', newSuccessCallback:()=>{
                        this.load();
                    }});
            }
        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(16),width:Display.w1(40),height:Display.w1(30)}]} onPress={press.onPress(this.newPreBroadcast)}>
                    <TextView style={[styles.fontTitle14,{color:global_mainColor.mainColor}]}>新增</TextView>
                </TouchableOpacity>
            </View>
        );
    }


    renderContentView = () => {
        const { alertData, showAlert } = this.state;
        return (
            <View style={[styles.container,{backgroundColor:'#F6F6F6'}]}>
                <TitleBar leftView={this.getBackView()} titleView={"预播管理"} rightView={this.rightView()}/>
                <FlatList
                    renderItem={this.flatListItem}
                    data={this.state.list}
                    keyExtractor={this._keyExtractor}
                    ListFooterComponent={this.footView}
                    scrollEventThrottle={50}
                    ListEmptyComponent={
                        <TouchableOpacity style={[styles.centerView]}>
                            {
                                this.state.status != "loading" && this.state.list.length == 0?
                                    <NomalEmpty noticeString={'暂无预播信息'}/>:null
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
                <AlertPopupBox alertData={alertData} showAlert={showAlert} onPressSure={this.alertOnPressSure} onPressCancel={this.alertOnPressCancel}/>
            </View>

        )
    }

    render() {
        return (
            <View style={[styles.container,{backgroundColor:'#F6F6F6'}]}>
                <MultiView status={this.state.status} emptyImgSource={require("../../img/empty/orderEmpty.png")} emptyBtnText={"刷新"} onEmptyPress={this.reLoad}  renderContentView={this.renderContentView} />
            </View>
        );
    }
}
