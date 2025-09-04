import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../../core/NavView";
import api from "../../../../../core/api";
import Toast from "react-native-root-toast";
import FooterView from "../../../../../component/FooterView";
import MerchantClerkBOccasionListItem from "../../../../../card/MerchantClerkBOccasionListItem";
import Display from "../../../../../core/Display";
import Divider from "../../../../../component/Divider";
import styles from "../../../../../core/styles";
import constant from "../../../../../core/constant";
import TextView from "../../../../../component/TextView";
import PopupWindow from "../../../../../component/PopupWindow";
import DropDownMenu from "../../../../../component/DropDownMenu";
import press from "../../../../../core/press";
import ShareMerchantClerk from "../../../../../ShareMerchantClerk";
import MultiView from "../../../../../component/multiview";
import React from "react";
import TitleBar from "../../../../../component/TitleBar";
import IMSelectBusinessListItem from "../../../../../huanxinim/IMSelectBusinessListItem";
import imApi from "../../../../service";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class IMSelectedPartner extends NavView {

    constructor(props) {
        super(props);

        this.selectDoctorCallBack = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectDoctorCallBack)
        {
            this.selectDoctorCallBack = this.props.navigation.state.params.selectDoctorCallBack;
        }

        this.state = {
            status:"content",
            city:api.d.city,
            list:[],
            isRefreshing:false,
            showEdit:false,
            editArr:["编辑","分享"],
            shareShow:false,
        };
        this.skip = 0;
        this.limit= 20;
        this.clerkImgUrl = "";
        this.more = true;
        this.isLoadMore = false;

    }

    componentDidMount() {
        this.listenerSearch = DeviceEventEmitter.addListener('search',this.refresh);
        this.load();
    }
    componentWillUnmount(){
        this.listenerSearch.remove();
    }

    refresh=(e)=>{
        this.load();
    }

    load = () => {
        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.more = true;
        this.state.isRefreshing = true;
        this.setState({status:"loading"});
        this.skip = 0;
        imApi.getClerkMineListByFilter(this.skip,this.limit,this.BrowsingListSuccess,this.BrowsingListError);

    };


    loadMore = () => {
        if (this.isLoadMore || !this.more){
            return;
        }
        this.isLoadMore = true;
        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        this.skip = this.skip +1;
        imApi.getClerkMineListByFilter(this.skip*this.limit,this.limit,this.BrowsingMoreListSuccess,this.BrowsingListError);
    };

    BrowsingListSuccess = (status, resultCode, message, data) => {
        let arr = [];
        if(data){
            for (let i = 0; i < data.length; i++) {
                let dataSou = data[i];
                if (
                    dataSou.status == 1 &&
                    parseInt(dataSou.merchantStatus) == 1 &&
                    dataSou.role != 0  &&
                    api.d.user &&
                    api.d.user.id &&
                    api.d.user.id != dataSou.merchantUserId
                ){
                    arr.push(dataSou);
                }
            }
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",list:[],isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }

        this.more = data.length == this.limit;
    };

    BrowsingMoreListSuccess = (status, resultCode, message, data) => {
        let arr = this.state.list;
        let newArr = [];
        if(data){
            for (let i = 0; i < data.length; i++) {
                let dataSou = data[i];
                if (dataSou.status == 1 && parseInt(dataSou.merchantStatus) == 1 && dataSou.memberCount > 0){
                    newArr.push(dataSou);
                }
            }
            arr = arr.concat(newArr);
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
        this.isLoadMore = false;
        this.more = data.length == this.limit;
    };

    BrowsingListError = (status, resultCode, message, data) => {
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    submit = () => {
        this.openView("MerchantClerkSearch",{go_back_key:this.props.navigation.state.key});
    };

    select = (data) =>{
        this.openView("MerchantClerkOccasionDetail",{data:data});
    }

    moreTouch =(data,imgUrl)=>{
        if(data){
            this.editData = data;
            if(imgUrl){
                this.clerkImgUrl = imgUrl;
            }else{
                this.clerkImgUrl = data.merchantBgUrls && data.merchantBgUrls[0] ? data.merchantBgUrls[0]:"";
            }
            this.setState({showEdit:true});
        }

    }

    showEidtOff = () =>{
        this.setState({showEdit:false});
    }

    showEditLineOff =(line)=>{

        if(line == 1){
            //分享
            this.setState({shareShow:true});
        }else if(line == 0){
            this.openView("MerchantClertEdit",{data:this.editData});
        }
        this.setState({showEdit:false});
    }

    shareClerk =()=>{
        this.setState({shareShow:false});
    }

    footView=()=>{
        return(
            <FooterView  ref={(ref) => {this.FooterView = ref; }} callback={this.loadMore}></FooterView>
        )
    }
    _keyExtractor=(item, index)=>{
        return "mainMerchant"+item.merchantCode + "index"+index;
    }

    flatListItem=(data)=>{
        var item = data.item;
        if(item){
            return(
                <View>
                    <MerchantClerkBOccasionListItem key={'a' + item.id} moreTouch={this.moreTouch} onPress={this.select} data={item} />
                    <View style={{marginLeft:Display.w(40),marginRight:Display.w(40)}}>
                        <Divider backgroundColor={"#ffffff"} key={'d' + item.id} height={Display.w1(15)}/>
                    </View>
                </View>
            )
        }
    }

    selectedItem = (data) => {
        // if (this.state.selectEditList[index] !== undefined) {
        //     this.state.selectEditList[index] = !this.state.selectEditList[index];
        //     this.setState({refresh:true});
        // }
        if(this.selectDoctorCallBack){
            this.selectDoctorCallBack([data]);
            this.exitView();
        }
    }

    _renderListRow=(data)=> {
        if (data && data.item){
            return (<IMSelectBusinessListItem
                    data={data.item}
                    allSelected={this.state.allSelected}
                    onPress={() => this.selectedItem(data.item)}/>
            )
        }
    }

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.load();
    }

    /**
     * scrollview滑动的时候
     * @private
     */
    _onScroll(event) {
        if(this.state.isRefreshing || !this.more){
            return;
        }
        let y = event.nativeEvent.contentOffset.y;
        let height = event.nativeEvent.layoutMeasurement.height;
        let contentHeight = event.nativeEvent.contentSize.height;
        if(y+height>=contentHeight-20){
            this.loadMore();
        }
    }

    renderContentView = () => {
        var title = "我的浏览";
        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'选择企业'}/>
                {
                    this.state.list.length > 0 ?
                        <FlatList
                            renderItem={this._renderListRow}
                            data={this.state.list}
                            keyExtractor={this._keyExtractor}
                            ListFooterComponent ={this.footView}
                            ref={scrollView => this.scrollView = scrollView}
                            ListEmptyComponent={
                                <View style={[styles.middle,styles.center,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                                    <Image source={require("../../../../../img/empty/clerkEmpty.png")} style={{width:Display.w1(160),height:Display.w1(160)}}></Image>
                                    <View style={[{margin:Display.w1(16)}]}>
                                        <TextView style={[styles.fontNomal14]}>您还没加入或入驻一家企业或机构哦</TextView>
                                    </View>
                                </View>
                            }
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                            onScroll={this._onScroll.bind(this)}
                            scrollEventThrottle={50}
                        >
                        </FlatList>:
                        <View>
                            <View style={[styles.middle,{marginTop:Display.w1(99),width:constant.WINDOW.width}]}>
                                <Image style={{width:Display.w1(160),height:Display.w1(160)}} source={require("../../../../../img/empty/clerkEmpty.png")}></Image>
                                <View style={{marginTop:Display.w1(30)}}>
                                    <TextView style={[styles.fontNomal16]}>无相关企业</TextView>
                                </View>
                            </View>
                        </View>
                }


                {
                    this.state.showEdit ?
                        <PopupWindow visible={this.state.showEdit} onClose={this.showEidtOff} backgroundColor="#40404030">
                            <View style={[styles.absolute, {width:constant.WINDOW.width, bottom:0}]}>
                                <DropDownMenu callback={this.showEditLineOff} mText = {this.state.editArr} timeOut={300}>
                                </DropDownMenu>
                            </View>
                        </PopupWindow>
                        :
                        null
                }

                {
                    this.state.shareShow && this.editData?
                        <TouchableOpacity style = {[styles.absolute,{height:screenH, width:screenW,  backgroundColor:"#40404070"}]}  mOpacity={1} onPress={press.onPress(this.shareClerk)}>
                            <View style={[styles.absolute, {width:constant.WINDOW.width,bottom: 0}]}>
                                <ShareMerchantClerk titleString={this.editData.company+" "+this.editData.name} onPress={this.shareClerk} imgUrl={this.clerkImgUrl}  type="merchant_clerk" id={this.editData.id} userId={this.editData.userId}/>
                            </View>
                        </TouchableOpacity>: null
                }

            </View>
        );
    };

    render = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };
}
