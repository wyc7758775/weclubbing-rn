import {
    DeviceEventEmitter,
    Dimensions,
    FlatList,
    Image,
    NativeModules,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../core/NavView";
import imApi from "../../../service";
import Toast from "react-native-root-toast";
import api from "../../../../core/api";
import AdministratorItem from "../view/AdministratorItem";
import constant from "../../../../core/constant";
import Display from "../../../../core/Display";
import styles from "../../../../core/styles";
import ImageCache from "../../../../component/ImageCache";
import TextView from "../../../../component/TextView";
import press from "../../../../core/press";
import Pinyin from "../../../../component/Pinyin";
import TextInput from "../../../../component/textinput";
import imUtil from "../../../util/imUtil";
import TitleBar from "../../../../component/TitleBar";
import NomalEmpty from "../../../../empty/NomalEmpty";
import AlertPopupBox from "../../../../component/AlertPopupBox";
import NewFlatList from "../../../../component/new-FlatList";
import MultiView from "../../../../component/multiview";
import React from "react";

const { StatusBarManager } = NativeModules;
const WordHeight = 15;
const screenW = Dimensions.get('window').width
const screenH = Dimensions.get('window').height
export default class IMDeleteAdministratorList extends NavView {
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
        this.returnCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.returnCallback)
        {
            this.returnCallback = this.props.navigation.state.params.returnCallback;
        }

        this.deleteCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.deleteCallback)
        {
            this.deleteCallback = this.props.navigation.state.params.deleteCallback;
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
        if (data && data.length > 0) {
            let listArr = [];
            for(let i = 0; i < data.length; i++){
                for(let j = 0; j < this.state.checklist.length; j++){
                    let checkdata = this.state.checklist[j];
                    if (data[i].userId == checkdata.userId) {
                        listArr.push(checkdata);
                    }
                }
            }
            this.setState({list:listArr, status:"content"})
        }else {
            this.setState({status:"content"})
        }
    }

    groupAdminsError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.setState({status:"content"})
    }

    clerkListSuccess = (status, resultCode, message, data) => {
        let arr = [];
        if(data){
            let listArr = [];
            for(let i = 0;i<data.length;i++){
                let checkdata = data[i];

                for(let j = 0;j<this.groupUserArr.length;j++){
                    let gdata = this.groupUserArr[j];
                    if (checkdata.userId == gdata) {
                        listArr.push(checkdata);
                    }
                }
            }

            let listdata = [];
            for(let i = 0;i<listArr.length;i++){
                let data = listArr[i];
                data['selected'] = false;
                listdata.push(data);
            }

            arr = arr.concat(listdata);
            let selectEditMap = [];
            for (let i = 0; i < arr.length; i++) {
                if (api.d.user && arr[i].userId == api.d.user.id) {
                    continue;
                }
                if (arr[i].id == null){
                    arr[i].id = arr[i].userId;
                }
                selectEditMap[arr[i].id] = false;
            }
            this.setState({list:arr,searchList:arr,selectEditMap:selectEditMap, status:"content",isRefreshing:false});

        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        this.more = data.length == this.limit;
    };

    HuanXinImGroupMembersListSuccess  = (status, resultCode, message, data) => {
        if(data){
            var arr = [];
            let listArr = [];
            for(let i = 0;i<data.length;i++){
                let checkdata = data[i];
                checkdata['name'] = checkdata.nickname;
                for(let j = 0;j<this.groupUserArr.length;j++){
                    let gdata = this.groupUserArr[j];
                    if (checkdata.userId == gdata) {
                        listArr.push(checkdata);
                    }
                }
            }

            let listdata = [];
            for(let i = 0;i<listArr.length;i++){
                let data = listArr[i];
                data['selected'] = false;
                listdata.push(data);
            }

            arr = arr.concat(listdata);
            var selectEditMap = [];
            for (var i = 0; i < arr.length; i++) {
                if (arr[i].id == null){
                    arr[i].id = arr[i].userId;
                }
                selectEditMap[arr[i].id] = false;
            }
            this.setState({list:arr,searchList:arr,selectEditMap:selectEditMap, status:"content",isRefreshing:false});
        }
    }

    HuanXinImGroupMembersListError  = (status, resultCode, message, data) => {
        // console.warn(data);
    }

    clerkListError = (status, resultCode, message, data) => {
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {

    }

    _onMainLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
    }

    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.ScreenHeight = height;
    }


    _renderListRow=(data)=> {
        var item = data.item;
        var slected = this.state.selectEditMap[item.id];
        return (
            <AdministratorItem
                selectedIndex={this.state.selectedIndex}
                onPressSelectEdit={() => this.selectedItem(item,data.index)}
                selected={slected}
                data={item}
                allSelected={this.state.allSelected}
                index={data.index}
                type={this.type}
                showbutton={this.state.showbutton}
                groupData={this.groupData}
                areArr={this.state.checkArr}
                imageArr={this.imageArr}
            />)
    }

    _renderSearchListRow=(data)=> {
        var item = data.item;
        var slected = this.state.selectEditMap[item.id];
        return (<AdministratorItem onPressSelectEdit={ ()=>{ this.selectEidtItem(item.id); }} selected={slected} data={item} allSelected={this.state.allSelected} index={data.index} type={this.type} showbutton={this.state.showbutton} groupData={this.groupData} areArr={this.state.checkArr} imageArr={this.imageArr} onPress={() => this.selectedItem(dataJson)}/>)
    }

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

    selectEidtItem = (id) => {
        if (this.state.selectEditMap[id] !== undefined) {
            this.state.selectEditMap[id] = !this.state.selectEditMap[id];
            this.setState({refresh:true});
        }
        let countArr = [];
        this.state.selectEditMap.map((item)=>{
            if (item){
                countArr.push(item);
            }
        });
        this.setState({membersCount: countArr.length})
    }

    openSelectAll =()=> {
        //是否已全选
        let slectedAll = true;
        for(let i in this.state.selectEditMap) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }

        for(let i in this.state.selectEditMap) {
            if (slectedAll) {
                this.state.selectEditMap[i] = false;
            }else {
                this.state.selectEditMap[i] = true;
            }
        }
        this.setState({allSelected: slectedAll});
    }

    sureDelete = () => {
        let userIdArr = [];
        let userNameArr = [];
        for(let i = 0;i<this.state.list.length;i++){
            let datasou = this.state.list[i];
            let id = this.state.list[i].id;
            if (this.state.selectEditMap[id] && datasou.userId != api.d.user.id) {
                userIdArr.push(datasou.userId);
                if (userNameArr.length < 4) {
                    userNameArr.push(datasou.name);
                }
            }
        }
        if (userIdArr.length > 0) {
            let arrStr = userNameArr.join("、");
            let str = '确定删除' + arrStr + userIdArr.length + '位成员？'
            if (userIdArr.length > 4){
                str = '确定删除' +  arrStr + '等' + userIdArr.length + '位成员？'
            }
            let param = {
                title:'',
                sureText:'确定',
                cancelText:'取消',
                cancelTitleColor:'#27292B',
                type:'sureDelete',
                content:str,
            }
            this.setState({alertData:param,showAlert:true,userIdArr:userIdArr});
        } else {
            Toast.show("请选择要移除的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }


    }

    alertOnPressSure = () => {
        this.setState({showAlert:false});
        if (this.state.userIdArr.length > 0){
            let ids = JSON.stringify(this.state.userIdArr);
            api.ImGroupRemovemembers(this.groupData.groupId,ids, this.ImGroupRemovemembersSuccess, this.ImGroupRemovemembersError);
        }
    }

    selectedItem = (data,index) => {
        this.itemData = data;
        this.setState({selectedIndex:index});
    }

    ImGroupRemovemembersSuccess = (status, resultCode, message, data) => {
        Toast.show("移除成员成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('groupNameChange',null);
        if (this.deleteCallback) {
            this.deleteCallback(this.itemData);
        }
        this.exitView();
    }

    ImGroupRemovemembersError = (status, resultCode, message, data) => {
        Toast.show('移除成员失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    onChangedContent = (value) => {
        let list = this.state.list;
        let text = value;
        let reg = /^[\u4E00-\u9FA5]+$/;
        let regPiny = /[a-z]/i;
        let searchArr = [];
        //判断是否是中文
        if (reg.test(text)) {
            for (let i = 0; i < list.length; i++) {
                let item = list[i].name;
                let num = item.indexOf(text);
                if (num > -1) {
                    if (item == text) {
                        console.warn('1',list[i])
                        break;
                    } else {
                        searchArr.push(list[i]);
                    }
                }
            }
        } else if (regPiny.test(text)) { //是否全部是拼音
            for (let i = 0; i < list.length; i++) {
                let item = list[i].name;
                let pinyin = Pinyin.getFullChars(item);
                let text1 = text.toLowerCase();
                pinyin = pinyin.toLowerCase();
                let num = pinyin.indexOf(text1);
                if (num > -1) {
                    if (item == text) {
                        console.warn('4',list[i])
                        break;
                    } else {
                        searchArr.push(list[i]);
                    }
                }
            }
        }
        this.setState({inputText: value, searchList: searchArr});
    }

    search = () => {
        this.onChangedContent(this.state.inputText);
    }

    textInput = () => {
        const { inputText } = this.state
        return (
            <View style={[styles.centerView, {width: screenW, height: Display.w1(50)}]}>
                <View style={[styles.line, styles.middle, styles.padding10, {
                    borderRadius: Display.w1(18),
                    height: Display.w1(32),
                    backgroundColor: '#F6F6F6',
                    width: Display.w1(343)}]}>
                    <Image source={require('../../../../img/search.png')} style={[{width: 16, height: 16, tintColor: '#9a9a9a'}]} />
                    <TextInput
                        ref={(ref) => this.ref = ref}
                        onChangeText={(content) => this.onChangedContent(content)}
                        placeholder={'搜索'}
                        underlineColor="transparent"
                        returnKeyType='search'
                        autoFocus={false}
                        value={inputText}
                        onSubmitEditing={(event) => this.search(event.nativeEvent.text)}
                        style={{
                            fontSize: 14, color: '#999999', height: 40, paddingLeft: Display.w1(12), paddingRight: Display.w1(8), width: Display.w1(300)
                        }} />
                </View>
            </View>
        )
    }

    addCallback = (data) => {
        let listArr = [];
        this.state.checklist.map((item,index)=>{
            if (item.userId == data.userId) {
                listArr.push(item);
            }
        })
        let newArr = this.state.list.concat(listArr)
        this.setState({list:newArr, status:"content"})
    }

    addGroupAdmin = () => {
        this.openView("IMAddAdministrator",{data:this.props.navigation.state.params,adminList:this.state.list,addCallback:this.addCallback});
    }

    removeGroupAdmin = () => {
        if (this.itemData && this.groupData && this.groupData.groupId && this.itemData.userId) {
            imApi.im_group_deletGroupAdmin(this.groupData.groupId, this.itemData.userId,(status, resultCode, message, data) => {
                this.state.list.map((item,index)=>{
                    if (item.userId == this.itemData.userId) {
                        this.state.list.splice(index,1);
                    }
                });
                let arr = [];
                this.state.list.map((item,index)=>{
                    arr.push(item)
                });
                if (this.deleteCallback) {
                    this.deleteCallback(this.itemData);
                }
                this.itemData = null;
                this.setState({list:arr, selectedIndex:-1});
                Toast.show('移除成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            },(status, resultCode, message, data) => {
                Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        } else {
            Toast.show("请选择一个管理员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                {
                    this.state.list.length > 0 ?
                        <TouchableOpacity style={[styles.centerView,{width: Display.w1(80), height: Display.w1(28),borderRadius: Display.w1(14)}]} onPress={press.onPress(this.removeGroupAdmin)}>
                            <TextView style={[styles.fontTitle14,{color:'#2E6DFF'}]}>{'移除'}</TextView>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }

    listHeader = () => {
        return <View style={[styles.flex, {backgroundColor: '#ffffff',borderBottomWidth:1,borderBottomColor:'#f3f4f7'}]}>
            <View style={[{height:Display.w1(244), backgroundColor:'#fff',padding:Display.w1(12)}]}>
                <View style={[styles.centerView, {width:'100%',height:Display.w1(148)}]}>
                    <Image source={require("../../../../img/huanxinIM/play_right_static.png")} style={{width:Display.w1(60),height:Display.w1(60)}}></Image>
                    <View style={{marginTop: Display.w1(16)}}>
                        <TextView numberOfLines={2} style={[{ fontSize: 17, color: '#27292B', fontWeight: '500'}]}>
                            {'群管理员'}
                        </TextView>
                    </View>
                </View>
                <View style={[styles.flex]}>
                    <TextView style={[{ fontSize: 14, color: '#858C96', fontWeight: '500'}]}>
                        {'.群管理员可以拥有以下能力'}
                    </TextView>
                    <TextView style={[{ fontSize: 14, color: '#858C96', fontWeight: '500', marginTop: Display.w1(10)}]}>
                        {'.删除群成员（群主、群管理员除外）'}
                    </TextView>
                    <TextView style={[{ fontSize: 14, color: '#858C96', fontWeight: '500', marginTop: Display.w1(10)}]}>
                        {'.同意进群申请'}
                    </TextView>
                </View>
            </View>
        </View>
    }

    renderView = () => {

        var slectedAll = true;
        for (var i in this.state.selectEditMap) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }
        let topHeight = imUtil.navigationBarHeight() + Display.w1(50);
        return(
            <View style={styles.container} onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={'管理员'} rightView={this.rightView()}/>
                <View style={styles.flex} onLayout={this._onMainLayout}>
                    <FlatList
                        ref={listView => this._listView = listView}
                        renderItem={this._renderListRow}
                        maxToRenderPerBatch={1000}
                        initialNumToRender={this.state.list.length}
                        data={this.state.list}
                        style={{backgroundColor: '#FFFFFF'}}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={false}
                        windowSize={1000}
                        getItemLayout={this._getItemLayout}
                        ListEmptyComponent={
                            this.state.list.length  == 0 ?
                                <NomalEmpty noticeString={'暂无管理员'}/> : null
                        }
                    />
                    {/*<TouchableOpacity style={[styles.centerView, {width:'100%', height: Display.w1(44), backgroundColor: global_mainColor.mainColor}]}*/}
                    {/*                  onPress={press.onPress(this.addGroupAdmin)}*/}
                    {/*>*/}
                    {/*    <TextView style={{fontSize:18, color:'#ffffff', fontWeight:'600'}}>添加管理员</TextView>*/}
                    {/*</TouchableOpacity>*/}
                </View>
                <AlertPopupBox
                    alertData={this.state.alertData}
                    showAlert={this.state.showAlert}
                    onPressSure={this.alertOnPressSure}
                    onPressCancel={()=>{ this.setState({showAlert:false}); }}
                    contentFontSize={15}
                    cancelView={()=>{ this.setState({showAlert:false});}}
                    showTitle={false}
                />
                {
                    this.state.inputText.length > 0 ?
                        <View style={[styles.absolute, {width: "100%", height:screenH - topHeight,backgroundColor: '#ffffff', top: topHeight}]}>
                            <NewFlatList
                                data={this.state.searchList}
                                removeClippedSubviews={true}
                                renderItem={this._renderSearchListRow}
                                refreshing={false}
                                extraData={this.state}
                            />
                        </View> : null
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
