import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    NativeModules,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../core/NavView";
import api from "../../../core/api";
import Toast from "react-native-root-toast";
import AdministratorItem from "./view/AdministratorItem";
import Display from "../../../core/Display";
import Pinyin from "../../../component/Pinyin";
import styles from "../../../core/styles";
import TextInput from "../../../component/textinput";
import press from "../../../core/press";
import TextView from "../../../component/TextView";
import imUtil from "../../util/imUtil";
import TitleBar from "../../../component/TitleBar";
import NomalEmpty from "../../../empty/NomalEmpty";
import AlertPopupBox from "../../../component/AlertPopupBox";
import NewFlatList from "../../../component/new-FlatList";
import MultiView from "../../../component/multiview";
import React from "react";
import imApi from "../../service";
import constant from "../../../core/constant";
import ImageCache from "../../../component/ImageCache";
import util from "../../../core/util";

const { StatusBarManager } = NativeModules;
const WordHeight = 15;
const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height
export default class IMAdministratorList extends NavView {
    constructor(props) {
        super(props);

        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        this.type = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.type)
        {
            this.type = this.props.navigation.state.params.type;
        }

        this.MerchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.MerchantData)
        {
            this.MerchantData = this.props.navigation.state.params.MerchantData;
        }

        this.checkListArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.checkListArr)
        {
            this.checkListArr = this.props.navigation.state.params.checkListArr;
        }

        this.groupUserArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupUserArr)
        {
            this.groupUserArr = this.props.navigation.state.params.groupUserArr;
        }

        this.imageArr = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.imageArr)
        {
            this.imageArr = this.props.navigation.state.params.imageArr;
        }
        this.administratorChangeCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.administratorChangeCallback)
        {
            this.administratorChangeCallback = this.props.navigation.state.params.administratorChangeCallback;
        }

        this.groupMembersList = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupMembersList)
        {
            this.groupMembersList = this.props.navigation.state.params.groupMembersList;
        }

        this.state = {
            letters: [],
            status:'loading',
            cunrrentIndex:-1,
            list:[],
            searchList:[],
            selectEditMap:[],//选择map
            checkArr:[],
            checklist:this.checkListArr,
            showbutton:true,
            allSelected: false,
            membersCount: 0,
            alertData:null,
            showAlert:false,
            userIdArr:[],
            inputText:'',
            selectedIndex:-1,
        };

        this.skip = 0;
        this.limit= 10000;
        this.isLoadMore = false;
        this.more = false;

        this.filter = "";
        this.itemData = null;
    }

    componentWillMount(){

    }

    componentDidMount(){
        this.load();
    }

    componentWillUnmount(){

    }

    load = () => {
        if (this.groupData && this.groupData.groupId) {
            imApi.im_group_groupAdmins(this.groupData.groupId,this.groupAdminsSuccess,this.groupAdminsError);
        }
    };

    groupAdminsSuccess = (status, resultCode, message, data) => {
        let listArr = [];
        if (data && data.length > 0) {
            for(let i = 0; i < data.length; i++){
                for(let j = 0; j < this.state.checklist.length; j++){
                    let checkdata = this.state.checklist[j];
                    if (data[i].userId == checkdata.userId) {
                        listArr.push(checkdata);
                    }
                }
            }
            listArr.push({addSubtract:'join'},{addSubtract:'subtract'});
            this.setState({list:listArr, status:"content"})
        }else {
            listArr.push({addSubtract:'join'},{addSubtract:'subtract'});
            this.setState({list:listArr, status:"content"})
        }
    }

    groupAdminsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        listArr.push({addSubtract:'join'},{addSubtract:'subtract'});
        this.setState({list:listArr, status:"content"})
    }

    clerkListError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    _onMainLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.ScreenHeight = height;
    }

    openChatImage = (data) => {
        if (this.groupData.type == 1){
            imUtil.personalBusinessCardDetails(data);
        }
    }

    _flatListRenderItem = (data) => {
        let item = data.item;
        let index = data.index;
        let memberName = item && item.name ? item.name : item && item.nickname ? item.nickname : '';
        return (
            <View style={[{width:constant.WINDOW.width / 5,height:80,marginTop:Display.w1(13)}]}>
                {
                    item && memberName && item.headimg ?
                        <TouchableOpacity key={'i'+index} onPress={()=>{this.openChatImage(item)}} style={[styles.centerView,{width:constant.WINDOW.width / 5,height:Display.w1(80)}]}>
                            <View style={[styles.centerView]}>
                                <ImageCache
                                    thumbnailRatio={0.6}
                                    width={Display.w1(50)}
                                    height={Display.w1(50)}
                                    borderRadius={Display.w1(6)}
                                    source={item.headimg ? api.toSource(item.headimg) : '' } />
                                <View style={[styles.centerView,{maxWidth:Display.w1(50),marginTop: 6}]}>
                                    <TextView style={{color:"#808080", fontSize:11}} numberOfLines={1}>{memberName}</TextView>
                                </View>
                            </View>
                        </TouchableOpacity> : null
                }
                {
                    item && item.addSubtract && item.addSubtract == 'join' ?
                        <TouchableOpacity key={'addView'} style={[styles.centerView,{
                            width:constant.WINDOW.width / 5,
                            height:Display.w1(80),
                            backgroundColor:'#ffffff',
                        }]} onPress={press.onPress(this.addGroupAdmin)}>
                            <Image source={require("../../image/im_icon_addmember.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                            <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
                        </TouchableOpacity> : null
                }
                {
                    item && item.addSubtract && item.addSubtract == 'subtract' ?
                        <TouchableOpacity key={'removeoView'} style={[styles.centerView,{
                            width:constant.WINDOW.width / 5,
                            height:Display.w1(80),
                            backgroundColor:'#ffffff',
                        }]} onPress={()=>{this.deleteGroupAdmin()}}>
                            <Image source={require("../../image/icon_reduce_member.png")} style ={{ width:Display.w1(50),height:Display.w1(50),tintColor:'#808080',resizeMode:'contain'}}/>
                            <TextView style={{color:"#323232", fontSize:11,marginTop: 4}}>{''}</TextView>
                        </TouchableOpacity> : null
                }
            </View>

        );
    };

    _getItemLayout =(data, index)=> {
        let length = Display.w1(60);
        let offset = 0;

        if(index>=0 && this.sectionsList && this.sectionsList[index]){
            for(var i=0;i<index ;i++){
                if(this.sectionsList[i]){
                    if(this.sectionsList[i].title){
                        offset = offset + Display.w1(30);
                        length = Display.w1(30);
                    }else if(this.sectionsList[i].item){
                        offset = offset + Display.w1(60);
                        length = Display.w1(60);
                    }
                }
            }
        }

        return {length, offset: offset, index};
    }

    _keyExtractor = (item, index) => ("item"+index);

    selectedItem = (data,index) => {
        this.itemData = data;
        this.setState({selectedIndex:index});
    }

    addCallback = (data) => {
        let listArr = [];
        let itemCheck = null;
        this.state.checklist.map((item,index)=>{
            if (item.userId == data.userId) {
                listArr.push(item);
                itemCheck = item;
            }
        })
        if (itemCheck) {
            this.state.list.unshift(itemCheck);
        }
        let newArr = this.state.list;
        this.setState({list:newArr, status:"content"})
        if (this.administratorChangeCallback) {
            this.administratorChangeCallback();
        }
    }

    deleteCallback = (data) => {
        let itemIndex = null;
        this.state.list.map((item,index)=>{
            if (item.userId == data.userId) {
                itemIndex = index;
            }
        })
        this.state.list.splice(itemIndex,1);
        let arr = [];
        this.state.list.map((item,index)=>{
            arr.push(item)
        });
        this.setState({list:arr, status:"content"})
        if (this.administratorChangeCallback) {
            this.administratorChangeCallback();
        }
    }

    addGroupAdmin = () => {
        this.openView("IMAddAdministrator",{data:this.props.navigation.state.params,checkListArr:this.checkListArr,groupUserArr:this.groupUserArr,adminList:this.state.list,groupMembersList:this.groupMembersList,addCallback:this.addCallback});
    }

    deleteGroupAdmin = () => {
        // this.openView("IMDeleteAdministratorList",this.props.navigation.state.params);
        this.openView("IMDeleteAdministratorList",{groupData:this.groupData,type:'join',checkListArr:this.checkListArr,groupUserArr:this.groupUserArr,MerchantData:this.MerchantData,deleteCallback:this.deleteCallback});
    }

    listHeader = () => {
        return <View style={[styles.flex, {backgroundColor: '#ffffff',borderBottomWidth:1,borderBottomColor:'#f3f4f7'}]}>
            <View style={[{backgroundColor:'#fff',padding:Display.w1(12)}]}>
                <View style={[styles.centerView, {width:'100%'}]}>
                    <View style={[styles.centerView,{width:Display.w1(60),height:Display.w1(60),borderRadius:Display.w1(30),backgroundColor:'#eaeffe'}]}>
                        <Image source={require("../../image/icon_GroupAdmimistrator.png")} style={{width:Display.w1(32),height:Display.w1(38)}}></Image>
                    </View>
                    <View style={{marginTop: Display.w1(16)}}>
                        <TextView numberOfLines={2} style={[{ fontSize: 17, color: '#27292B'}]}>
                            {'群管理员'}
                        </TextView>
                    </View>
                </View>
                <View style={[styles.flex,{marginTop:Display.w1(16)}]}>
                    <TextView style={[{ fontSize: 14, color: '#858C96'}]}>
                        {'.群管理员可以拥有以下权限'}
                    </TextView>
                    <TextView style={[{ fontSize: 14, color: '#858C96', marginTop: Display.w1(10)}]}>
                        {'.删除群成员（群主、群管理员除外）'}
                    </TextView>
                    <TextView style={[{ fontSize: 14, color: '#858C96', marginTop: Display.w1(10)}]}>
                        {'.禁止成员聊天（群主、群管理员除外）'}
                    </TextView>
                    <TextView style={[{ fontSize: 14, color: '#858C96', marginTop: Display.w1(10)}]}>
                        {'.新增群成员'}
                    </TextView>
                    <TextView style={[{ fontSize: 14, color: '#858C96', marginTop: Display.w1(10)}]}>
                        {'.修改群聊名称'}
                    </TextView>
                </View>
            </View>
        </View>
    }

    renderView = () => {
        return(
            <View style={styles.container} onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={'管理员'}/>
                <View style={styles.flex} onLayout={this._onMainLayout}>
                    <FlatList
                        ref={listView => this._listView = listView}
                        renderItem={this._flatListRenderItem}
                        maxToRenderPerBatch={1000}
                        initialNumToRender={this.state.list.length}
                        data={this.state.list}
                        style={{backgroundColor: '#FFFFFF'}}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={false}
                        windowSize={1000}
                        horizontal={false}
                        numColumns={5}
                        getItemLayout={this._getItemLayout}
                        ListHeaderComponent={this.listHeader}
                        ListEmptyComponent={
                            this.state.list.length  == 0 ?
                                <NomalEmpty noticeString={'暂无管理员'}/> : null
                        }
                    />
                </View>
            </View>
        )
    }

    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView}/>
        );

    }
}
