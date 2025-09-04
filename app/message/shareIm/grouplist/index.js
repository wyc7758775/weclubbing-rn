import React,{Component} from "react";
import {
    View,
    TouchableOpacity,
    ListView,
    Image,
    PanResponder,
    Platform,
    FlatList,
    DeviceEventEmitter,
    ImageBackground,
    Keyboard,
    Dimensions
} from 'react-native';
import styles from "../../../core/styles";
import NavView from "../../../core/NavView";
import TextView from "../../../component/TextView";
import constant from "../../../core/constant";
import MultiView from "../../../component/multiview";
import TitleBar from "../../../component/TitleBar";
import ImageCache from "../../../component/ImageCache";
import Display from "../../../core/Display";
import Toast from "react-native-root-toast";
import operaFile from "../../../huanxinim/operaFile";
import api from "../../../core/api";
import ShareImView from "../view/ShareImView";
import PopupWindow from "../../../component/PopupWindow";
import imUtil
    from "../../util/imUtil";
const ROWHEIGHT = Display.w1(80);
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
export default class grouplist extends NavView {
    constructor(props) {
        super(props);

        this.shareData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.shareData)
        {
            this.shareData = this.props.navigation.state.params.shareData;
        }
        this.goBackKey = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.goBackKey)
        {
            this.goBackKey = this.props.navigation.state.params.goBackKey;
        }
        this.itemHeight = constant.WINDOW.width/12 +64;
        this.state = {
            letters: [],
            scrollIndex:[],
            searchCity:null,
            groupsListData:[],
            showLettersBg:false,
            status:'content',
            cunrrentIndex:-1,
            loadIndex:26,
            showAdd:false,
            showIndex:false,
            keyBoardHeight:0,
        };
        this.count = 0;
        this.currentIndex = -1;
        this.sessionData = null;
    }

    static defaultProps = {
        callback: null,
    };

    props : {
        callback:PropTypes.func,
    };

    componentWillMount(){
        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', this._keyboardDidShow.bind(this));
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', this._keyboardDidHide.bind(this));
        this.load();
    }
    componentDidMount(){

    }
    componentWillUnmount(){
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
    }

    _keyboardDidShow(e) {
        if(e && e.endCoordinates.screenY && e.endCoordinates.screenY >0){
            let h = screenH - e.endCoordinates.screenY;
            this.setState({
                keyBoardHeight: h,
            });
        }
    }

    _keyboardDidHide() {
        this.setState({
            keyBoardHeight: 0,
        });
    }

    load =()=>{
        api.huanXinImGroupJoinedgroups(api.d.user.id,this.GroupJoinedgroupsSuccess, this.GroupJoinedgroupsError);
    }

    GroupJoinedgroupsSuccess = (status, resultCode, message, data) => {
        this.setState({groupsListData:data,showAdd:false});
    };

    GroupJoinedgroupsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };


    onStartShouldSetPanResponder=(evt, gestureState)=>{
        return true;
    }

    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }

    setSelectDoctor =()=>{
        DeviceEventEmitter.emit('MainCardRefresh',null);
    }

    _chatNameClick=(data)=> {
        if (data){
            this.sessionData = data;
            this.setState({showView:true});
        }
    }

    clickOnSend = (shareText) => {
        // itemsource.type 区分单聊或群聊
        if(this.sessionData && this.sessionData.groupId){
            this.shareData['shareTextMessage'] = shareText;
            this.setState({showView:false});
            api.load('groupId' + this.sessionData.groupId,(error, clerkData) =>{
                DeviceEventEmitter.emit('NavView', {
                    func: 'navigate',
                    name: "IMGroupChatPage",
                    options: {
                        data:this.sessionData,
                        checkListArr:clerkData,
                        shareData:this.shareData,
                        goBackKey:this.goBackKey,
                    }
                });
            });
        }
    }

    cancelShow = () => {
        this.setState({showView:false});
    }

    _renderListRow=(data)=> {

        let headimg  = 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';
        let datas = data.item;
        let groupType = '';
        let groupTypeImg = require('../../../message/image/yourCommunityGroup.png');
        let mygroup = false;
        if (datas.type == 1){
            if (datas.owner == api.d.user.id) {
                groupType = '我的企业群';
                mygroup = true;
            }else {
                groupType = '企业群';
                groupTypeImg = require('../../../message/image/yourCommunityGroup.png');
            }
        } else if (datas.type == 2){
            groupType = '代理群';
            groupTypeImg = require('../../../message/image/agentGroup.png');
        }else if (datas.type == 3){
            groupType = '合伙人群';
            groupTypeImg = require('../../../message/image/partnershipGroup.png');
        }

        return (
            <TouchableOpacity
                style={[styles.line,styles.middle,{height: ROWHEIGHT,
                    width: constant.WINDOW.width,
                    padding: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,}]}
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
                <View style={[styles.line,styles.middle,{marginLeft:Display.w1(10),maxWidth:Display.w1(240)}]}>
                    <TextView style={{color:"#323232", fontSize:14,marginLeft:7}} numberOfLines={2}>{datas.name ? datas.name : ''}</TextView>
                    {
                        mygroup ?
                            <View style={[styles.centerView,{marginLeft: 5,borderWidth: 0.5,borderColor: global_mainColor.mainColor,borderRadius: 10, paddingLeft:4, paddingRight:4, height: Display.w1(14)}]}>
                                <TextView style={[{fontSize:8,color:global_mainColor.mainColor}]} numberOfLines={1}>{groupType}</TextView>
                            </View>
                            :
                            <Image source={groupTypeImg} style={[{marginLeft:5,width:datas.type && datas.type == 3 ? 40 : 32,height:14}]}/>
                    }
                </View>
            </TouchableOpacity>
        );
    }

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [ROWHEIGHT, 0, this.itemHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    _keyExtractor = (item, index) => ("item"+index);

    renderView = () => {

        return(
            <View style={[ {flex: 1,
                flexDirection: 'column',
                backgroundColor: '#F4F4F4'}]}>
                <TitleBar leftView={this.getBackView()} titleView={'选择一个群聊'}/>
                <FlatList
                    ref={listView => this._listView = listView}
                    renderItem={this._renderListRow}
                    initialNumToRender={40}
                    data={this.state.groupsListData}
                    style={{backgroundColor: '#FFFFFF'}}
                    keyExtractor={this._keyExtractor}
                    removeClippedSubviews={false}
                    windowSize={200}
                />
                <PopupWindow visible={this.state.showView} mOpacity={1}
                             backgroundColor={"rgba(43,43,43,0.88)"} onClose={()=>{
                    if (this.state.keyBoardHeight > 0){
                        dismissKeyboard();
                    } else {
                        //this.setState({showView: false})
                    }
                }}>
                    <ShareImView data={this.sessionData} contentData={this.shareData} cancelShow={this.cancelShow} clickOnSend={this.clickOnSend} keyBoardHeight={this.state.keyBoardHeight}/>
                </PopupWindow>
            </View>
        )
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}
