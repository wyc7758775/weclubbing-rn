import React,{PureComponent} from "react";
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    Platform,
    KeyboardAvoidingView,
    Dimensions,
    FlatList,
    RefreshControl,
    NativeModules,
} from "react-native";
import styles from "../core/styles"
import press from "../core/press"
import Toast from "react-native-root-toast";
import api from "../core/api"
import TextView from "../component/TextView";
import Display
    from "../core/Display";
import {SpringScrollView} from "react-native-spring-scrollview";
import TextInput
    from "../component/textinput";
import LiveChatRoomItem
    from "./LiveChatRoomItem";
import util
    from "../core/util";
import constant
    from "../core/constant";
import FooterView
    from "../component/FooterView";
import ImageCache
    from "../component/ImageCache";
import * as OpenNativeModule
    from "../OpenNativeModule";
const MessageModules = NativeModules.CalendarManager;
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;


class DatabaseDisplayView extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            status:'content',

        }

    }

    static defaultProps = {
        userId:"",
        data:null,
    };

    props : {
        userId:PropTypes.string,
        data:any,
    };

    componentDidMount() {

    }

    componentWillMount(){
    }

    componentWillUnmount() {
    }

    reLoad = () => {
        this.setState({bIsEmpty:false});

        if (this.state.status == "loading" || this.state.isRefreshing){
            return;
        }
        this.more = true;
        this.skip = 1;

        var params = {};
        params.chatroomId = this.props.chatroomData.chatroomId;
        params.pageNum = this.skip;
        params.pageSize = this.limit;
        api.live_ChatroomMembers(params,this.loadSuccess, this.loadError);
    };

    loadMore = () =>{
        if (this.isLoadMore == true || this.state.isRefreshing) {
            return;
        }

        this.skip = this.skip+1;
        this.isLoadMore = true;

        if(this.FooterView){
            this.FooterView.setLoadding(true);
        }
        var params = {};
        params.chatroomId = this.props.chatroomData.chatroomId;
        params.pageNum = this.skip;
        params.pageSize = this.limit;
        api.live_ChatroomMembers(params,this.loadMoreSuccess, this.loadError);
    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            let dataList = data;
            if (api.d.user){
                let params = {};
                params.nickname = api.d.user.nickname;
                params.headimg = api.d.user.headimg;
                params.userId = api.d.user.id;
                dataList.unshift(params);
            }
            this.setState({userList:dataList});
            this.more = data.length == this.limit;
            this.isLoadMore = false;
        }
        this.setState({status:'content',isRefreshing:false});
    };

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content', isRefreshing:false});
        this.isLoadMore = false;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        Toast.show('获取列表失败！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    imageTypeItem  =()=>{
        return(
            <View>

            </View>
        );
    }

    fileTtem =()=>{
        return(
            <View style={[styles.line,styles.centerView,{width:Display.w1(170),height:Display.w1(60),backgroundColor:'#ffffff',borderRadius:5,padding:5}]} >
                <View style={[{width:Display.w1(48),height:Display.w1(48)}]}>

                </View>
                <TextView style={{
                    fontFamily: "PingFang SC",
                    fontSize: 12,
                    lineHeight: 18,
                    color: "#686868"}}>文档标题标题标题标题标题标题标题</TextView>
                {/*<ImageCache thumbnailRatio={1.2} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(32/2)} source={api.toSource(item.headimg)} />*/}
                {/*<Image style={{tintColor:"#A0A0A0",width:Display.w1(32),height:Display.w1(32),borderRadius:Display.w1(32/2)}} source={api.toSource(headimg)} />*/}
            </View>
        );
    }

    theContentOfTheView =()=>{
        return(
            <View>
                {
                    this.fileTtem()
                }
            </View>
        );
    }

    render(){
        return(
            <View>
                {this.theContentOfTheView()}
            </View>
        )
    }

}

export default DatabaseDisplayView;
