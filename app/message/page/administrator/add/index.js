import Display from "../../../../core/Display";
import NavView from "../../../../core/NavView";
import {
    DeviceEventEmitter,
    FlatList,
    Image,
    ListView,
    PanResponder,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import Pinyin from "../../../../component/Pinyin";
import api from "../../../../core/api";
import Toast from "react-native-root-toast";
import constant from "../../../../core/constant";
import TextView from "../../../../component/TextView";
import styles from "../../../../core/styles";
import AddAdministratorItem from "./view/AddAdministratorItem";
import imUtil from "../../../util/imUtil";
import press from "../../../../core/press";
import TitleBar from "../../../../component/TitleBar";
import NomalEmpty from "../../../../empty/NomalEmpty";
import MultiView from "../../../../component/multiview";
import imApi from "../../../service";
import React from "react";

const SECTIONHEIGHT = 50;
const ROWHEIGHT = Display.w1(80);
const WordHeight = 15;
var totalheight = {};//每个字母对应的总高度
var defaultLetter = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];

export default class IMAddAdministrator extends NavView {
    constructor(props) {
        super(props);

        this.parameterData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.data){
            this.parameterData = this.props.navigation.state.params.data;
        }

        this.adminList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.adminList){
            this.adminList = this.props.navigation.state.params.adminList;
        }

        this.addCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.addCallback){
            this.addCallback = this.props.navigation.state.params.addCallback;
        }

        this.groupData = null;
        if (this.parameterData && this.parameterData.groupData)
        {
            this.groupData = this.parameterData.groupData;
        }
        this.type = '';
        if (this.parameterData && this.parameterData.type)
        {
            this.type = this.parameterData.type;
        }

        this.MerchantData = null;
        if (this.parameterData && this.parameterData.MerchantData)
        {
            this.MerchantData = this.parameterData.MerchantData;
        }

        this.checkListArr = [];
        if (this.parameterData && this.parameterData.checkListArr)
        {
            this.checkListArr = this.parameterData.checkListArr;
        }

        this.groupUserArr = [];
        if (this.parameterData && this.parameterData.groupUserArr)
        {
            this.groupUserArr = this.parameterData.groupUserArr;
        }

        this.imageArr = [];
        if (this.parameterData && this.parameterData.imageArr)
        {
            this.imageArr = this.parameterData.imageArr;
        }
        this.returnCallback = null;
        if (this.parameterData && this.parameterData.returnCallback)
        {
            this.returnCallback = this.parameterData.returnCallback;
        }

        this.groupMembersList = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupMembersList)
        {
            this.groupMembersList = this.props.navigation.state.params.groupMembersList;
        }

        var getSectionData = (dataBlob, sectionID) => {
            return sectionID;
        };
        var getRowData = (dataBlob, sectionID, rowID) => {
            return dataBlob[sectionID][rowID];
        };
        this.ds = new ListView.DataSource({
            getRowData: getRowData,
            getSectionHeaderData: getSectionData,
            rowHasChanged: (row1, row2) => row1 !== row2,
            sectionHeaderHasChanged: (s1, s2) => s1 !== s2,
        });
        this.state = {
            letters: [],
            searchCity:null,
            showLettersBg:false,
            status:'loading',
            cunrrentIndex:-1,
            loadIndex:26,
            list:[],
            selectEditMap:{},//选择map
            employeesList:[],
            checkArr:[],
            checklist:this.checkListArr,
            showbutton:false,
            showIndex:false,
            allSelected: false,
            allSelectedChange: false,
            selectedText: "全选",
            removeText: "编辑",
            lettersViewBottom:0,
            selectedIndex:-1,
        };
        this.count = 0;
        this.currentIndex = -1;

        this.skip = 0;
        this.limit= 10000;
        this.isLoadMore = false;
        this.more = false;
        this.clerkImgUrl = "";

        this.croWidth = null;
        this.croHeight = null;
        this.croX = null;
        this.croY = null;
        this.filter = "";
        this.messageContent = null;
        this.itemData = null;

        this.initLettersData();
    }

    static defaultProps = {
        callback: null,
    };
    props : {
        callback:PropTypes.func,
    };
    componentWillMount(){
        this._panResponder = PanResponder.create({
            // 要求成为响应者,外部封装一层解决手势冲突
            onStartShouldSetPanResponder: this.onStartShouldSetPanResponder,
            onMoveShouldSetPanResponder: this.onMoveShouldSetPanResponder,
            onPanResponderMove: this.onLetterScroll,
            onPanResponderRelease: this.onLetterRelease,
        });
    }

    componentDidMount(){
        this.timer = setInterval(this.counter,1000);
        this.timer1 = setTimeout(this.loadAll,200);

    }

    componentWillUnmount(){
        if(this.timer){
            clearInterval(this.timer);
        }
        if(this.timer1){
            clearTimeout(this.timer1);
        }
    }

    loadAll =()=>{
        this.load();
        this.setState({status:'content'});
    }

    initLettersData = (dataArr) => {
        //数据源按字母分类
        this.dataList = {"A":[],"B":[],"C":[],"D":[],"E":[],"F":[],"G":[],"H":[],"I":[],"J":[],"K":[],"L":[]
            ,"M":[],"N":[],"O":[],"P":[],"Q":[],"R":[],"S":[],"T":[],"U":[],"V":[],"W":[],"X":[],"Y":[],"Z":[]};

        //字母所在FlatList里的index
        this.dataListIndex = {"A":-1,"B":-1,"C":-1,"D":-1,"E":-1,"F":-1,"G":-1,"H":-1,"I":-1,"J":-1,"K":-1,"L":-1
            ,"M":-1,"N":-1,"O":-1,"P":-1,"Q":-1,"R":-1,"S":-1,"T":-1,"U":-1,"V":-1,"W":-1,"X":-1,"Y":-1,"Z":-1};

        if (dataArr && dataArr.length > 0) {
            for(var i = 0;i < dataArr.length;i++){
                let itemName = dataArr[i].name ? dataArr[i].name : dataArr[i].nickname ? dataArr[i].nickname : '';
                if(dataArr[i] && itemName != ''){
                    var name = itemName.split("");
                    var key = Pinyin.getCamelChars(name[0]);
                    if(this.dataList[key]){
                        this.dataList[key].push(dataArr[i]);
                    }else{
                        this.dataList[key] = [];
                        this.dataList[key].push(dataArr[i]);
                    }
                }
            }

            let sectionIDs = Object.keys(this.dataList);
            var totolL = 0;
            var heightTotal = 0;
            let rowIDs = sectionIDs.map(sectionID => {
                let thisRow = [];
                let count = this.dataList[sectionID].length;
                for (let ii = 0; ii < count; ii++) {
                    thisRow.push(ii);
                }
                //记录添加index
                if (count > 0) {
                    totolL = totolL + count + 1;
                    this.dataListIndex[sectionID] = totolL - count;

                    var eachheight = SECTIONHEIGHT + ROWHEIGHT * thisRow.length;
                    heightTotal += eachheight;
                    totalheight[sectionID] = heightTotal - eachheight;
                }
                return thisRow;
            });

            this.setState({
                letters: sectionIDs,
            });
        }
    }

    load = () => {
        if (this.groupMembersList.length>0){
            let listArr = [];
            for(let i = 0;i < this.groupMembersList.length;i++){
                let checkdata = this.groupMembersList[i];
                if (this.groupData.type == 3){
                    checkdata['name'] = checkdata.nickname;
                    checkdata['selected'] = false;
                }
                listArr.push(checkdata);
                // for(let j = 0;j<this.groupUserArr.length;j++){
                //     let gdata = this.groupUserArr[j];
                //     if (checkdata.userId == gdata) {
                //         listArr.push(checkdata);
                //     }
                // }
            }

            let listdata = [];
            for(let i = 0;i<listArr.length;i++){
                let data = listArr[i];
                data['selected'] = false;
                if (data.userId == this.groupData.owner) {
                    data.isOwner = true;
                }
                listdata.push(data);
            }

            let arr = [];
            arr  = arr.concat(listdata);

            var selectEditMap = {};
            for (var i = 0; i < arr.length; i++) {
                if (api.d.user && arr[i].userId == api.d.user.id) {
                    continue;
                }
                if (arr[i].id == null){
                    arr[i].id = arr[i].userId;
                }
                selectEditMap[arr[i].id] = false;
                arr[i].isAdmin = false;
                for (let j = 0; j < this.adminList.length; j++ ) {
                    if (arr[i].userId == this.adminList[j].userId) {
                        arr[i].isAdmin = true;
                    }
                }
            }
            this.initLettersData(arr);
            this.setState({list:arr,selectEditMap:selectEditMap,status:"content",isRefreshing:false});
        }
    };


    // loadMore = () => {
    //     if(!this.more){
    //         return;
    //     }
    //     if (this.isLoadMore){
    //         return;
    //     }
    //     this.isLoadMore = true;
    //     if(this.FooterView){
    //         this.FooterView.setLoadding(true);
    //     }
    //     this.skip = this.skip +1;
    //     api.im_clerk_list(this.skip*this.limit,this.limit,this.filter,this.MerchantData.merchantCode,this.clerkMoreListSuccess,this.clerkListError);
    // };

    clerkListSuccess = (status, resultCode, message, data) => {
        var arr = [];
        if(data){
            arr = data;
            for(let i = 0;i<arr.length;i++){
                arr[i]['selected'] = false;

            }
            this.setState({checklist:arr},()=> {
                api.HuanXinImGroupMembers(this.groupData.groupId, this.thereAreGroupMembersSuccess, this.HuanXinImGroupMembersError);
            });
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        this.more = data.length == this.limit;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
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
            this.initLettersData(arr);
            this.setState({list:arr,selectEditMap:selectEditMap, status:"content",isRefreshing:false});
        }
    }

    HuanXinImGroupMembersListError  = (status, resultCode, message, data) => {
        // console.warn(data);
    }

    clerkMoreListSuccess = (status, resultCode, message, data) => {
        var arr = this.state.list;
        if(data){
            arr = arr.concat(data);
            this.initLettersData(arr);
            this.setState({list:arr,status:"content",isRefreshing:false});
        }else{
            this.setState({status:"content",isRefreshing:false});
        }
        this.more = data.length == this.limit;
        if(this.FooterView){
            this.FooterView.setLoadding(false);
            this.FooterView.setEnd(data.length != this.limit);
        }
        this.isLoadMore = false;
    };

    clerkListError = (status, resultCode, message, data) => {
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    thereAreGroupMembersSuccess  = (status, resultCode, message, data) => {
        let arr = data;

        let userArr = [];
        for(let i = 0;i<this.state.checklist.length;i++){
            let employeesdata = this.state.checklist[i];
            let selected = true;
            for(let j = 0;j<arr.length;j++){
                let cdata = arr[j];
                if (employeesdata.userId == cdata) {
                    selected = false;
                }
            }
            if (selected == true) {
                userArr.push(employeesdata)
            }
        }
        var selectEditMap = [];
        for (var i = 0; i < userArr.length; i++) {
            if (userArr[i].id == null){
                userArr[i].id = userArr[i].userId;
            }
            selectEditMap[userArr[i].id] = false;
            userArr[i].isAdmin = false;
            for (let j = 0; j < this.adminList.length; j++ ) {
                if (userArr[i].userId == this.adminList[j].userId) {
                    userArr[i].isAdmin = true;
                }
            }
        }
        this.initLettersData(userArr);
        this.setState({list:userArr, selectEditMap:selectEditMap, checkArr:arr,status:"content",isRefreshing:false,});
    }

    HuanXinImGroupMembersSuccess = (status, resultCode, message, data) => {

        if (data) {
            let listArr = [];
            for(let i = 0;i<this.state.checklist.length;i++){
                let checkdata = this.state.checklist[i];

                for(let j = 0;j<data.length;j++){
                    let gdata = data[j];
                    if (checkdata.userId == gdata) {
                        listArr.push(checkdata);
                    }
                }
            }
            var arr = [];
            arr = arr.concat(listArr);
            this.initLettersData(arr);
            this.setState({list:arr,status:"content",isRefreshing:false});
            // if (this.groupData.owner == api.d.user.id){
            //
            // } else {
            //     for(let i = 0;i<data.length;i++){
            //         data[i]['name'] = data[i].nickname;
            //     }
            //     arr = arr.concat(data);
            //     this.setState({list:arr,status:"content",isRefreshing:false});
            // }
            this.more = data.length == this.limit;
            if(this.FooterView){
                this.FooterView.setLoadding(false);
                this.FooterView.setEnd(data.length != this.limit);
            }
            this.isLoadMore = false;
        }else {
            this.setState({status:"content",isRefreshing:false});
        }

        // let arr = data;
        // if (arr.length > 0){
        //     let jsonStr = JSON.stringify(arr);
        //     api.HuanXinImUserList(jsonStr, this.HuanXinImUserListSuccess, this.HuanXinImGroupMembersError);
        // }
    }

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {

    }


    HuanXinImGroupMembersError = (status, resultCode, message, data)=>{
        // Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    counter=()=>{
        if(this.count<0){
            if(this.state.showIndex){
                this.setState({showIndex:false});
            }
        }else{
            this.count = this.count -1;
        }
    }

    onStartShouldSetPanResponder=(e)=>{
        this._movePosY(e.nativeEvent.pageY);
        return true;
    }
    onMoveShouldSetPanResponder = (e, gestureState) =>{
        return true;
    }
    onLetterScroll = (e,gestureState) =>{
        this._movePosY(e.nativeEvent.pageY);
    }
    onLetterRelease =(e)=> {
        this.currentIndex = -1;
        //this.setState({showLettersBg:false});
    }
    _movePosY = (pageY)=> {
        var screenH = constant.WINDOW.height;
        if(Platform.OS == 'android'){
            screenH = this.ScreenHeight ? this.ScreenHeight : constant.WINDOW.height;
        }
        if(screenH - pageY > this.state.lettersViewBottom){
            var dh = Math.ceil((screenH - pageY - this.state.lettersViewBottom)/WordHeight);
            if(Platform.OS == 'android'){
                dh = Math.ceil((screenH - pageY - this.state.lettersViewBottom)/WordHeight);
            }

            if(dh <= this.state.letters.length){
                var index = this.state.letters.length - dh;
                if(this.currentIndex != index){
                    if(index>=0){
                        this.currentIndex = index;
                        // console.log("word = "+this.state.letters[index]);
                        this._scrollTo(index, this.state.letters[index]);
                        this.count = 0;
                    }
                }
            }
        }
    }

    _scrollTo =(index, letter)=> {
        if(this.state.cunrrentIndex == index){
            return;
        }
        var indexScrollTo = this.dataListIndex[letter] - 1;
        if (this._listView && indexScrollTo >= 0) {
            this._listView.scrollToIndex({
                animated:false,
                index:indexScrollTo,
                viewPosition:0,
            });
        }
        this.setState({showIndex:true, cunrrentIndex:index});
    }

    _onMainLayout = (e) =>{
        let {x, y, width, height} = e.nativeEvent.layout;
        if (this.state.lettersViewBottom == 0){
            var lettersViewBottom = (height - 26 * WordHeight) / 2;
            this.setState({lettersViewBottom:lettersViewBottom});
        }
    }
    _onLayout = (e) => {
        let {x, y, width, height} = e.nativeEvent.layout;
        this.ScreenHeight = height;
    }

    _renderRightLetters=(letter, index)=> {
        return (
            <View key={'letter_idx_' + index}>
                <View style={{ height: WordHeight,
                    width: WordHeight,
                    justifyContent: 'center',
                    alignItems: 'center'}}>
                    <TextView style={{ textAlign: 'center', fontSize: 12, color: global_mainColor.mainColor}}>{letter}</TextView>
                </View>
            </View>
        );
    }

    _renderListRow=(data)=> {
        var d = data.item;
        if(d.title){
            return (
                <View style={[styles.center, {
                    paddingLeft: 10,
                    width: constant.WINDOW.width,
                    height:Display.w1(30),
                    backgroundColor: '#ffffff'}]}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={{fontSize:12,color: styles.nomalFontColor.color}}>{d.title + '.'}</TextView>
                    </View>
                </View>
            );
        }else if(d.item){
            var dataJson = d.item;
            let id = d.item.id;
            var slected = this.state.selectEditMap[d.item.id];
            return (<AddAdministratorItem onPressSelectEdit={ ()=>{ this.selectedItem(dataJson,data.index); }} selected={slected} data={dataJson} allSelected={this.state.allSelected} index={data.index} selectedIndex={this.state.selectedIndex} type={this.type} showbutton={this.state.showbutton} groupData={this.groupData} areArr={this.state.checkArr} imageArr={this.imageArr}/>)
        }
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

    searchCity = (value) =>{
        this.setState({searchCity: value});
        if(!value){
            return;
        }
        var text = value;
        var city =text.split("");
        var key = Pinyin.getCamelChars(city[0]);

        var index = 0;
        for(var i = 0;i<defaultLetter.length;i++){
            if(key == defaultLetter[i]){
                index = i;
                break;
            }
        }
        this._scrollTo(index,key);
    }

    _keyExtractor = (item, index) => ("item"+index);

    selectEidtItem = (id) => {
        if (this.state.selectEditMap[id] !== undefined) {
            this.state.selectEditMap[id] = !this.state.selectEditMap[id];
            this.setState({refresh:true});
        }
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

    gotoRemoveMembersGroup  =()=> {
        let userIdArr = [];
        for(let i = 0;i<this.state.list.length;i++){
            let datasou = this.state.list[i];
            let id = this.state.list[i].id;
            if (this.state.selectEditMap[id] && datasou.userId != api.d.user.id) {
                userIdArr.push(datasou.userId);
            }
        }

        if (userIdArr.length > 0){
            let ids = JSON.stringify(userIdArr);
            api.ImGroupRemovemembers(this.groupData.groupId,ids, this.ImGroupRemovemembersSuccess, this.ImGroupRemovemembersError);

        } else {
            Toast.show("请选择要移除的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }


    GroupCreateSuccess = (status, resultCode, message, data) => {
        console.warn('创建成功');
    }

    GroupCreateError= (status, resultCode, message, data) => {
        Toast.show("创建失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ImGroupAddmemberSuccess  = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        if (this.messageContent){
            imUtil.joinTheGroupChat(this.groupData,this.messageContent,(jsonStr)=>{
                if (jsonStr) {
                    this.returnCallback(jsonStr);
                }
            });
        }
        Toast.show("邀请成员成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('groupNameChange',null);
        this.exitView();
    }

    ImGroupAddmemberError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('邀请成员错误', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    selectedItem = (data,index) => {
        this.itemData = data;
        this.setState({selectedIndex:index});
    }

    ImGroupRemovemembersSuccess = (status, resultCode, message, data) => {
        Toast.show("移除成员成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit('groupNameChange',null);
        if (this.returnCallback) {
            this.returnCallback();
        }
        this.exitView();
    }

    ImGroupRemovemembersError = (status, resultCode, message, data) => {
        Toast.show('移除成员失败', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    // 确认
    openDetermine =()=> {
        if (this.state.status == 'loading'){
            Toast.show('加载中，请守候', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        let userIdArr = [];
        let userInfoArr = [];
        for(let i = 0;i<this.state.list.length;i++){
            let listdata = this.state.list[i];
            let id = this.state.list[i].id;
            if (this.state.selectEditMap[id]) {
                userIdArr.push(listdata.userId);
                userInfoArr.push(listdata);
            }
        }
        // 用户邀请成功后发送入群欢迎词
        if (userInfoArr.length > 0){
            let userNameArr = [];
            for(let i = 0;i<userInfoArr.length;i++){
                let item = userInfoArr[i];
                if (i >= 20){
                    break;
                }
                if (item && item.name){
                    userNameArr.push(item.name)
                }

            }
            if(userNameArr.length > 0){
                let nameStr = userNameArr.join("、");
                let l = '"';
                let R = '"';
                let text =  '欢迎'+ l + nameStr + R + "加入群聊" ;
                if (userInfoArr.length > 20){
                    text =  '欢迎'+ l + nameStr + '等' + userInfoArr.length + "人" + R + "加入群聊";
                }
                this.messageContent = text;
            }
        }
        if (userIdArr.length > 0){
            let ids = JSON.stringify(userIdArr);
            this.setState({status:'loading'});
            api.ImGroupAddmember(this.groupData.groupId,ids, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
        } else {
            Toast.show("请选择邀请的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    // 移除成员
    batchRemove  =()=> {
        let showbutton = !this.state.showbutton;
        this.setState({showbutton: showbutton,removeText:showbutton ? '取消' : '编辑'});
    }

    footView=()=>{
        var slectedAll = true;
        for (var i in this.state.selectEditMap) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }

        return(
            <View style={[styles.middle,styles.line,{width:constant.WINDOW.width,height:50,backgroundColor:'#ffffff',borderTopWidth: 1,borderTopColor:'#f4f4f4'}]}>
                <TouchableOpacity style={[styles.line,styles.centerView,{width:Display.w1(80),height:50}]} onPress={press.onPress(this.openSelectAll)}>
                    {
                        slectedAll ?
                            <Image source={require('../../../../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                            :
                            <Image source={require('../../../../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                    }
                    <TextView style={[styles.fontTitle14,{color:'#323232',marginLeft: 5,marginTop: 2.5}]}>{this.state.selectedText}</TextView>
                </TouchableOpacity>
                <View style={styles.flex}/>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(80),height:50,backgroundColor:global_mainColor.mainColor}]} onPress={press.onPress(this.gotoRemoveMembersGroup)}>
                    <TextView style={[styles.fontTitle14,{color:'#ffffff',marginLeft: 5,marginTop: 2.5}]}>移除成员</TextView>
                </TouchableOpacity>
            </View>
        )
    }

    AddAdministrator = () => {
        if (this.itemData && this.groupData && this.groupData.groupId && this.itemData.userId) {
            imApi.im_group_addGroupAdmin(this.groupData.groupId, this.itemData.userId,(status, resultCode, message, data) => {
                let arr = [];
                this.state.list.map((item,index)=>{
                    if (item.userId == this.itemData.userId) {
                        item.isAdmin = true;
                    }
                    if (item.userId == this.groupData.owner) {
                        item.isOwner = true;
                    }
                    arr.push(item);
                })
                if (this.addCallback) {
                    this.addCallback(this.itemData);
                }
                this.exitView();
                this.itemData = null;
                this.setState({selectedIndex:-1, list:arr});
                Toast.show("添加成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            },(status, resultCode, message, data) => {
                Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        } else {
            Toast.show("请选择一个群成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                {
                    this.state.list.length > 0 ?
                        <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(this.AddAdministrator)}>
                            <TextView style={[styles.fontTitle14,{color:global_mainColor.mainColor}]}>添加</TextView>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }

    renderView = () => {
        let sectionsList =[];
        if (this.state.list.length > 0){
            let sectionIDs = Object.keys(this.dataList);
            for(let i = 0;i<sectionIDs.length;i++){
                //单次加载限制
                // if(i<this.state.loadIndex){
                // }
                let itemList = this.dataList[sectionIDs[i]];
                if (itemList.length > 0){
                    sectionsList.push({title:sectionIDs[i]});
                    for(let j = 0;j<itemList.length;j++){
                        sectionsList.push({item:itemList[j]});
                    }
                }

            }
        }
        this.sectionsList = sectionsList;

        var slectedAll = true;
        for (var i in this.state.selectEditMap) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }
        return(
            <View style={styles.container} onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={'添加管理员'} rightView={this.rightView()}/>
                <View style={styles.flex} onLayout={this._onMainLayout}>
                    <FlatList
                        ref={listView => this._listView = listView}
                        renderItem={this._renderListRow}
                        maxToRenderPerBatch={1000}
                        initialNumToRender={sectionsList.length}
                        data={sectionsList}
                        style={{backgroundColor: '#FFFFFF'}}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={false}
                        windowSize={1000}
                        getItemLayout={this._getItemLayout}
                        ListEmptyComponent={
                            this.state.list.length  == 0 ?
                                <NomalEmpty noticeString={'没有可选成员'}/> : null
                        }
                    />
                </View>
                {this.state.showbutton ? this.footView() : null}
                <View {...this._panResponder.panHandlers} style={{position: 'absolute',
                    bottom: this.state.lettersViewBottom,
                    right:0,
                    backgroundColor:'transparent',
                    justifyContent: 'flex-start',
                    alignItems: 'flex-start'}}>
                    {defaultLetter.map((letter, index) => this._renderRightLetters(letter, index))}
                </View>
                <View style={[styles.absolute,{top:'50%'}]}>
                    {
                        this.state.showIndex ?
                            <View style={[styles.line,styles.middle,styles.center,{width:constant.WINDOW.width}]}>
                                <TextView style={[styles.padding12,{backgroundColor:"#A0A0A0",fontSize:26,color:"#ffffff"}]}>{this.state.cunrrentIndex == -1? "定位":this.state.letters[this.state.cunrrentIndex]}</TextView>
                            </View>:null
                    }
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
