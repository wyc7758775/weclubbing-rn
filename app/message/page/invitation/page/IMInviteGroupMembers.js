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
import imUtil from "../../../util/imUtil";
import press from "../../../../core/press";
import TitleBar from "../../../../component/TitleBar";
import NomalEmpty from "../../../../empty/NomalEmpty";
import MultiView from "../../../../component/multiview";
import React from "react";
import imApi from "../../../service";
import InviteGroupMembersItem from "../view/InviteGroupMembersItem";
import IMCreateGroupChatButtom from "../../../component/IMCreateGroupChatButtom";
import AlertPopups from "../../../../component/AlertPopups";
import GroupMemberScreening from "../component/GroupMemberScreening";
import util from "../../../../core/util";

const SECTIONHEIGHT = Display.w1(24);
const ROWHEIGHT = Display.w1(56);
const WordHeight = 15;
var totalheight = {};//每个字母对应的总高度
var defaultLetter = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];
const PACK_ARRAO = require('../../../../img/huanxinIM/triangle_pack.png')
const PULL_ARRAO = require('../../../../img/huanxinIM/triangle_pull_down.png')
export default class IMInviteGroupMembers extends NavView {
    constructor(props) {
        super(props);

        this.groupData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.groupData)
        {
            this.groupData = this.props.navigation.state.params.groupData;
        }

        this.merchantData = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.merchantData)
        {
            this.merchantData = this.props.navigation.state.params.merchantData;
        }

        this.returnCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.returnCallback)
        {
            this.returnCallback = this.props.navigation.state.params.returnCallback;
        }

        this.pageType = '';
        if (this.props.navigation.state.params && this.props.navigation.state.params.pageType)
        {
            this.pageType = this.props.navigation.state.params.pageType;
        }

        this.state = {
            letters: [],
            showLettersBg:false,
            status:'loading',
            cunrrentIndex:-1,
            loadIndex:26,
            list:[],
            selectEditMap:{},//选择map
            employeesList:[],
            checkArr:[],
            checklist:this.checkListArr,
            showbutton:this.type == 'join'?false:true,
            showIndex:false,
            allSelected: false,
            allSelectedChange: false,
            selectedText: "全选",
            removeText: "编辑",
            lettersViewBottom:0,
            users:'',
            showInputAlert:false,
            showScreening:false,
            condition:'current',
            screeningText:'全部'
        };
        this.count = 0;
        this.currentIndex = -1;

        this.skip = 0;
        this.limit= 10000;
        this.isLoadMore = false;
        this.more = false;
        this.clerkImgUrl = "";

        this.filter = "";
        this.messageContent = null;
        this.addPeopleNumber = 0;

        this.peopleNumber = 0;

        this.initLettersData();
    }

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
                if(dataArr[i]){
                    if (dataArr[i].name && dataArr[i].name != undefined) {
                        var name = dataArr[i].name.split("");
                        var key = Pinyin.getCamelChars(name[0]);
                        if(this.dataList[key]){
                            this.dataList[key].push(dataArr[i]);
                        }else{
                            this.dataList[key] = [];
                            this.dataList[key].push(dataArr[i]);
                        }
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

    classSelectedBtn = (data) => {
        this.setState({condition:data.type,showScreening:false,screeningText:data.title},()=>{
            this.load();
        });
    }

    load = () => {
        if (this.groupData && this.merchantData && this.groupData.groupId && this.merchantData.userId && this.merchantData.code) {
            let params = {
                index:1,
                limit:10000,
                merchantCode:this.merchantData.code,
                groupId:this.groupData.groupId,
                userId:this.groupData.owner,
                condition:this.state.condition
            }
            imApi.getMultipleGroupsClerkPage(params,this.getMultipleGroupsClerkPageSuccess,this.getMultipleGroupsClerkPageError);
        } else {
            if (this.merchantData && this.merchantData.code) {
                api.im_clerk_list(0,10000,'',this.merchantData.code,this.clerkListSuccess,this.clerkListError);
            }
        }
    };

    getMultipleGroupsClerkPageSuccess = (data) => {
        if (data && data.list && data.list.length > 0) {
            this.clerkDataList(data.list);
        }
    }

    clerkListSuccess = (status, resultCode, message, data) => {
        if (data && data.length > 0) {
            this.clerkDataList(data);
        }
    }

    clerkDataList = (data) => {
        let list = [];
        let selectEditMap = [];
        for (let i = 0; i < data.length; i++) {
            if (api.d.user && data[i].userId == api.d.user.id) {
                continue;
            }
            if (data[i].nickname) {
                data[i]['name'] = data[i].nickname;
            }
            if (data[i].id == null){
                data[i].id = data[i].userId;
            }
            selectEditMap[data[i].id] = false;
            list.push(data[i]);
        }
        this.initLettersData(list);
        this.setState({list:list,selectEditMap:selectEditMap, status:"content",isRefreshing:false});
    }

    getMultipleGroupsClerkPageError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }



    clerkListError = (status, resultCode, message, data) => {
        if(this.FooterView){
            this.FooterView.setLoadding(false);
        }
        this.isLoadMore = false;
        this.setState({status:"content"});
        Toast.show("获取不到数据", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {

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
                    height:Display.w1(24),
                    backgroundColor: '#f6f6f6'}]}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={{fontSize:12,color: styles.nomalFontColor.color}}>{d.title + '.'}</TextView>
                    </View>
                </View>
            );
        }else if(d.item){
            let dataJson = d.item;
            let id = d.item.id;
            let slected = this.state.selectEditMap[d.item.id];
            return (<InviteGroupMembersItem onPressSelectEdit={ ()=>{ this.selectEidtItem(id); }} selected={slected} data={dataJson} allSelected={this.state.allSelected}/>)
        }
    }

    _getItemLayout =(data, index)=> {
        let length = 0;
        let offset = 0;

        if(index>=0 && this.sectionsList && this.sectionsList[index]){
            for(var i=0;i<index ;i++){
                if(this.sectionsList[i]){
                    if(this.sectionsList[i].title){
                        offset = SECTIONHEIGHT;
                        length = SECTIONHEIGHT;
                    }else if(this.sectionsList[i].item){
                        offset = ROWHEIGHT;
                        length = ROWHEIGHT;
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
            if (this.state.selectEditMap[id]) {
                this.peopleNumber = this.peopleNumber + 1;
            } else {
                this.peopleNumber = this.peopleNumber - 1;
            }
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
        let num = 0;
        if (!slectedAll) {
            num = this.state.list.length;
        }
        this.peopleNumber = num;
        this.setState({allSelected: slectedAll});
    }

    ImGroupAddmemberSuccess  = (data) => {
        this.setState({status:'content'});
        // this.returnCallback({type:'add',jsonName:null,peopleNumber:this.addPeopleNumber});
        if (this.pageType != 'create') {
            DeviceEventEmitter.emit('groupNameChange',null);
            Toast.show("邀请成员成功", {duration: Toast.durations.SHORT, position: -120});
        }
        if (this.messageContent){
            imUtil.joinTheGroupChat(this.groupData,this.messageContent,(jsonStr)=>{
                if (jsonStr) {
                    if (this.returnCallback) {
                        this.returnCallback({type:'add',jsonName:jsonStr,peopleNumber:this.addPeopleNumber});
                    }
                }else {
                    if (this.returnCallback) {
                        this.returnCallback({type:'add',jsonName:null,peopleNumber:this.addPeopleNumber});
                    }
                }
            });
        }else {
            if (this.returnCallback) {
                this.returnCallback({type:'add',jsonName:null,peopleNumber:this.addPeopleNumber});
            }
        }
        this.exitView();
    }

    ImGroupAddmemberError = (status, resultCode, message, data) => {
        this.exitView();
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    selectedItem = (data) => {
        for(var i = 0;i<this.state.list.length;i++){
            let dataSou = this.state.list[i];
            if (dataSou.userId == data.userId) {
                dataSou.selected = !data.selected;
            }
        }
    }

    // 确认
    openDetermine =()=> {
        if (this.state.status == 'loading'){
            Toast.show('加载中，请守候', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        let userIdArr = [];
        let userInfoArr = [];
        let usersMap = {};
        for(let i = 0;i<this.state.list.length;i++){
            let listdata = this.state.list[i];
            let id = this.state.list[i].id;
            if (this.state.selectEditMap[id]) {
                let userId = listdata.userId ? listdata.userId : '';
                let clerkId = listdata.id ? listdata.id : '';
                if (userId != '' && clerkId != '') {
                    usersMap[userId + ''] = clerkId;
                    userIdArr.push(userId);
                }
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
            this.addPeopleNumber = userIdArr.length;
            let users = JSON.stringify(usersMap);
            if (this.pageType == 'create') {
                this.setState({showInputAlert:true,users:users})
            } else {
                this.addMembers(users);
            }
        } else {
            Toast.show("请选择邀请的成员", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    addMembers=(users)=>{
        if (users && this.groupData && this.groupData.groupId) {
            let params = {
                groupId:this.groupData.groupId,
                users:users
            }
            imApi.postMultipleGroupsAddMembers(params, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
        }
    }

    confirmButton = (groupName) => {
        if(api.d.user && api.d.user.id && api.d.user.merchantCode && groupName && groupName != ''){
            imUtil.createGroupMerchants(groupName,api.d.user.merchantCode,(data)=>{
                if (data) {
                    if (this.state.users != '') {
                        let groupData = {};
                        groupData['groupId'] = data;
                        this.groupData = groupData;
                        this.addMembers(this.state.users);
                        this.setState({showInputAlert:false});
                        DeviceEventEmitter.emit('groupNameChange',null);
                        Toast.show("创建成功", {duration: Toast.durations.SHORT, position: -120});
                    }
                } else {
                    this.setState({showInputAlert:false})
                    Toast.show("创建群失败", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                }
            },(status, resultCode, message, data)=>{
                Toast.show( message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            });
        }
    }

    footView=()=>{
        let slectedAll = true;
        let itemSlected = false;
        for (let i in this.state.selectEditMap) {
            if (!this.state.selectEditMap[i]) {
                slectedAll = false;
                break;
            }
        }
        for (let i = 0; i < this.state.selectEditMap.length; i++) {
            if (this.state.selectEditMap[i]) {
                itemSlected = true;
                break;
            }
        }
        return(
            <IMCreateGroupChatButtom
                openSelectAll={this.openSelectAll}
                slectedAll={slectedAll}
                itemSlected={itemSlected}
                createGroup={this.openDetermine}
                title={'邀请成员'}
                peopleNumber={this.peopleNumber}
            />
        );
    }

    closePop = () => {
        this.setState({showScreening:!this.state.showScreening});
        // if (this.groupMemberScreening) {
        //     this.groupMemberScreening.openAlert();
        // }
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                {
                    this.type == 'join' && this.state.list.length > 0 ?
                        <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(this.openDetermine)}>
                            <TextView style={[styles.fontTitle14,{color:'#2E6DFF'}]}>添加</TextView>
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
        let arr = [
            {id:1,type:'current',title:'全部'},
            {id:2,type:'never',title:'从未进入任意企业群'},
            {id:3,type:'current',title:'未进当前群'}
        ]
        return(
            <View style={styles.container} onLayout={this._onLayout}>
                <TitleBar leftView={this.getBackView()} titleView={'选择人员'} rightView={this.rightView()}/>
                {
                    this.state.list.length  > 0  ?
                        <View style={[{width:constant.WINDOW.width,height:Display.w1(44),backgroundColor:'#ffffff'}]}>
                            <TouchableOpacity style={[styles.line,styles.middle,styles.absolute,{width:constant.WINDOW.width/2,height:Display.w1(44),right:12}]} onPress={press.onPress(this.closePop)}>
                                <View style={styles.flex}/>
                                <TextView style={[{fontSize:14,color:'#37424D'}]}>{this.state.screeningText + "(" + this.state.list.length + ")"}</TextView>
                                <View style={{marginLeft: Display.w1(8)}}>
                                    <Image
                                        style={{width:Display.w1(12),height:Display.w1(7)}}
                                        source={this.state.showScreening ? PACK_ARRAO : PULL_ARRAO}
                                    />
                                </View>
                            </TouchableOpacity>
                        </View> : null
                }
                <View style={styles.flex} onLayout={this._onMainLayout}>
                    <FlatList
                        ref={listView => this._listView = listView}
                        renderItem={this._renderListRow}
                        // ListFooterComponent ={this.state.showbutton ? this.footView : null}
                        maxToRenderPerBatch={1000}
                        initialNumToRender={sectionsList.length}
                        data={sectionsList}
                        style={{backgroundColor: '#FFFFFF'}}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={false}
                        windowSize={1000}
                        state={this.state}
                        getItemLayout={this._getItemLayout}
                        ListEmptyComponent={
                            this.state.list.length  == 0 ?
                                <NomalEmpty noticeString={'没有可选成员'}/> : null
                        }
                    />
                </View>
                {  this.state.list.length  > 0 ? this.footView() : null }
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
                {
                    this.state.showInputAlert ?
                        <AlertPopups
                            showoPopup={this.state.showInputAlert}
                            title={'请输入群名称'}
                            cancelButton={()=>{this.setState({showInputAlert:false})}}
                            confirmButton={this.confirmButton}
                            maxLength={16}
                        /> : null
                }
                {
                    this.state.showScreening ?
                        <GroupMemberScreening
                            arr={arr}
                            closePop={this.closePop}
                            selectedBtn={this.classSelectedBtn}
                        /> : null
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
