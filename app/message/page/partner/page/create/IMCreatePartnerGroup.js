import Display
    from "../../../../../core/Display";
import constant
    from "../../../../../core/constant";
import {
    DeviceEventEmitter,
    FlatList,
    Image,
    ListView,
    NativeModules,
    PanResponder,
    Platform,
    TouchableOpacity,
    View
} from "react-native";
import NavView from "../../../../../core/NavView";
import api from "../../../../../core/api";
import Toast from "react-native-root-toast";
import Pinyin from "../../../../../component/Pinyin";
import styles from "../../../../../core/styles";
import TextView from "../../../../../component/TextView";
import IMCreateAgroupItem from "../../../../../huanxinim/IMCreateAgroupItem";
import imApi from "../../../../service";
import IMCreateGroupChatButtom from "../../../../component/IMCreateGroupChatButtom";
import press from "../../../../../core/press";
import TitleBar from "../../../../../component/TitleBar";
import ActionBar from "../../../../../component/ActionBar";
import AlertPopups from "../../../../../component/AlertPopups";
import MultiView from "../../../../../component/multiview";
import React from "react";

const dismissKeyboard = require('dismissKeyboard');
const SECTIONHEIGHT = 50;
const ROWHEIGHT = Display.w1(80);
const MBottom =(constant.WINDOW.height - 15*26)/3;
const WordHeight = 15;

const MessageModules = NativeModules.CalendarManager;

var totalheight = [];//每个字母对应的城市和字母的总高度
var defaultLetter = ["*","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];
export default class IMCreatePartnerGroup extends NavView {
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
        this.returnCallback = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.returnCallback)
        {
            this.returnCallback = this.props.navigation.state.params.returnCallback;
        }

        this.pageType = 'create'
        if (this.props.navigation.state.params && this.props.navigation.state.params.pageType)
        {
            this.pageType = this.props.navigation.state.params.pageType;
        }

        this.itemHeight = constant.WINDOW.width/12 +64;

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
            scrollIndex:[],
            searchCity:null,
            showLettersBg:false,
            status:'content',
            cunrrentIndex:-1,
            loadIndex:26,
            list:[],
            ids:'',
            selectEditMap:{},//选择map
            checkArr:[],
            checklist:[],
            showbutton:false,
            showIndex:false,
            allSelected: false,
            allSelectedChange: false,
            bShowCusNameInput:false,
            inputCusName:'',
            selectedText: "全选",
            removeText: "编辑",
            enterpriseName:'选择企业',
        };
        this.count = 0;
        this.currentIndex = -1;

        this.skip = 0;
        this.limit= 10000;
        this.isLoadMore = false;
        this.more = false;
        this.clerkImgUrl = "";

        this.membersJson = '';
        this.croWidth = null;
        this.croHeight = null;
        this.croX = null;
        this.croY = null;
        this.filter = "";
        this.addPeopleNumber = 0;
        this.merchantData = null;
        this.peopleNumber = 0;

        this.dataList = {"A":[],"B":[],"C":[],"D":[],"E":[],"F":[],"G":[],"H":[],"I":[],"J":[],"K":[],"L":[]
            ,"M":[],"N":[],"O":[],"P":[],"Q":[],"R":[],"S":[],"T":[],"U":[],"V":[],"W":[],"X":[],"Y":[],"Z":[]};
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
        this.load();
    }

    componentWillUnmount(){
        if(this.timer){
            clearInterval(this.timer);
        }
    }


    load = () => {

        if (this.state.status == "loading"){
            return;
        }
        this.skip = 0;
        if (this.groupData != null){
            //群成员
            api.HuanXinImGroupMembers(this.groupData.groupId, this.thereAreGroupMembersSuccess, this.HuanXinImGroupMembersError);
        }
    };

    thereAreGroupMembersSuccess  = (status, resultCode, message, data) => {
        let arr = data;
        this.setState({checkArr:arr},()=>{
            if (this.groupData.merchantCode) {
                let ids = JSON.stringify([this.groupData.merchantCode]);
                api.clerk_apply_check_listByRoleSmall(ids,this.listByRoleSmallSuccess,this.ImGroupAddmemberError);
            }
        });
    }

    HuanXinImUserListSuccess  = (status, resultCode, message, data) => {

    }


    HuanXinImGroupMembersError = (status, resultCode, message, data)=>{
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        if (this.groupData.merchantCode) {
            let ids = JSON.stringify([this.groupData.merchantCode]);
            api.clerk_apply_check_listByRoleSmall(ids,this.listByRoleSmallSuccess,this.ImGroupAddmemberError);
        }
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

    loadCity = () =>{
        var cityList = this.state.list;
        for(var i=0;i<cityList.length;i++){
            var city = cityList[i].name.split("");
            var key = Pinyin.getCamelChars(city[0]);
            if(this.dataList[key]){
                this.dataList[key].push(cityList[i]);
            }else{
                this.dataList[key] = [];
                this.dataList[key].push(cityList[i]);
            }
        }
        totalheight["*"] = this.itemHeight;
        let sectionIDs = Object.keys(this.dataList);

        this.setState({
            letters: sectionIDs,
            status:'content'
        });
    }


    onStartShouldSetPanResponder=(evt, gestureState)=>{
        return true;
    }
    onMoveShouldSetPanResponder = (evt, gestureState) =>{
        return true;
    }

    onLetterScroll = (e, gestureState) =>{
        var numHeight = WordHeight;
        var heighL = constant.WINDOW.height;
        if(api.d.WHEIGHT > constant.WINDOW.height){
            heighL = api.d.WHEIGHT;
        }
        if(heighL - e.nativeEvent.pageY > MBottom){
            var dh = Math.ceil((heighL - e.nativeEvent.pageY-MBottom)/numHeight);
            if(Platform.OS == 'android'){
                dh = Math.ceil((heighL - e.nativeEvent.pageY - MBottom)/numHeight);

            }
            if(dh<=this.state.letters.length){
                var index = this.state.letters.length - dh;
                if(this.currentIndex != index){
                    if(index>=0){
                        this.currentIndex = index;
                        this._scrollTo(index,this.state.letters[index]);
                    }
                }
            }

        }
    }

    onLetterRelease =(e)=>{
        //this.setState({showLettersBg:false});
    }


    _scrollTo =(index, letter)=> {

        if(letter=="*"){
            if(this.state.cunrrentIndex == 0){
                return;
            }
            this._listView.scrollToOffset(
                {
                    animated:true,
                    y:0,
                }
            )
            this.setState({showIndex:true,cunrrentIndex:-1});
            this.count = 2;
        }else{
            if(this.state.cunrrentIndex == index){
                return;
            }

            let indexTag = -1;
            let scrollIndexArr =  this.state.scrollIndex;
            for(var i = 0;i<scrollIndexArr.length;i++){
                if (letter == scrollIndexArr[i]){
                    indexTag = i;
                }
            }

            if (indexTag == -1){
                return;
            }

            this._listView.scrollToIndex({
                animated:false,
                index:indexTag,
                viewPosition:0,
            });

            let hh = [];

            this.setState({showIndex:true,cunrrentIndex:index,scrollIndex:hh});
            this.count = 2;
        }
    }

    _renderListRow=(data)=> {

        var d = data.item;
        if(d.title){
            return (
                <View style={{
                    marginTop:Display.w1(10),
                    paddingLeft: 10,
                    width: constant.WINDOW.width,
                    height:Display.w1(20),
                    backgroundColor: '#ffffff',}}>
                    <View style={[styles.line,styles.middle]}>
                        <TextView style={{fontSize:12,color: styles.nomalFontColor.color}}>{d.title + '.'}</TextView>
                    </View>
                </View>
            );
        }else if(d.item){
            let dataJson = d.item;
            let id = d.item.id;
            let slected = this.state.selectEditMap[d.item.id];
            return (<IMCreateAgroupItem data={dataJson} allSelected={this.state.allSelected} selected={slected} index={data.index} type={this.type} showbutton={this.state.showbutton} onPress={() => this.selectedItem(id)}/>)
        }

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

    _getItemLayout =(data, index)=> {
        let [length, separator, header] = [ROWHEIGHT, 0, this.itemHeight];
        return {length, offset: (length + separator) * index + header, index};
    }

    _keyExtractor = (item, index) => ("item"+index);


    openSelectAll =()=> {

        // let Select =! this.state.allSelected;
        // for(var i = 0;i<this.state.list.length;i++){
        //     this.state.list[i].selected = Select;
        // }
        // let stext = Select ? '取消' : '全选';
        // this.setState({selectedText: stext, allSelected: Select,});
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

    selectedItem = (id) => {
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

    // 创建/邀请
    openDetermine =()=> {

        let userIdArr = [];
        let membersArr = [];
        for(let i = 0;i<this.state.list.length;i++){

            let listdata = this.state.list[i];
            let id = this.state.list[i].id;
            if (this.state.selectEditMap[id]) {
                if (this.groupData != null){
                    let parameter = {};
                    parameter.groupId = this.groupData.groupId;
                    parameter.cardId = listdata.id;
                    parameter.userId = listdata.userId;
                    parameter.nickname = listdata.name;
                    parameter.headimg = listdata.headimg;
                    membersArr.push(parameter);
                }
                userIdArr.push(listdata.userId);
            }
        }
        let resultArr = userIdArr.filter(function (item, index, self) {
            return self.indexOf(item) == index;
        });

        if (resultArr.length > 0){
            this.addPeopleNumber = resultArr.length;
            let ids = JSON.stringify(resultArr);
            if (this.groupData != null && membersArr.length > 0){
                let membersJson = JSON.stringify(membersArr);
                api.ImGroupJsonAddmember(this.groupData.groupId,ids,membersJson, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
            } else {
                this.setState({bShowCusNameInput:true,ids:ids});
            }
        } else {
            Toast.show('请选择成员', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }
    }

    btnCusType =(name)=> {

        if (name.length > 30){
            Toast.show('群昵称不能超过30个字符', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        let headimg = 'https://oss.vicpalm.com/upload/merchant/bgUrl/2019/10/17/19/32/01/433_53gvXr.jpg';
        if (this.merchantData && this.merchantData.merchantCode) {
            let params = {
                groupname: name,
                owner: api.d.user.id + '',//群主的环信ID
                desc: "未设置",//群描述
                headimg: headimg,
                maxusers: 3000, //最大人数，默认200，最大2000
                tags: "未设置",//群标签1
                type: 3,
                merchantCode:this.merchantData.merchantCode,
            };
            this.setState({status:"loading",bShowCusNameInput:false});
            imApi.postMultipleGroupsCreate(params,this.GroupCreateSuccess, this.GroupCreateError);
        }
    }

    GroupCreateSuccess = (data) => {

        Toast.show("创建成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});

        if (data) {
            let membersArr = [];
            for(let i = 0;i<this.state.list.length;i++){
                let listdata = this.state.list[i];
                let id = this.state.list[i].id;
                if (this.state.selectEditMap[id]) {
                    let parameter = {};
                    parameter.groupId = data;
                    parameter.cardId = listdata.id;
                    parameter.userId = listdata.userId;
                    parameter.nickname = listdata.name;
                    parameter.headimg = listdata.headimg;
                    membersArr.push(parameter);
                }
            }

            if (membersArr.length > 0){
                this.addPeopleNumber = membersArr.length;
                let membersJson = JSON.stringify(membersArr);
                api.ImGroupJsonAddmember(data,this.state.ids,membersJson, this.ImGroupAddmemberSuccess, this.ImGroupAddmemberError);
            } else {
                this.setState({status:"content",bShowCusNameInput:false});
                this.exitView();
            }

            DeviceEventEmitter.emit('GroupCreatedSuccessfully',null);
        } else {
            this.setState({status:"content",bShowCusNameInput:false});
            this.exitView();
        }
        // this.exitView();
    }

    GroupCreateError= (status, resultCode, message, data) => {
        this.setState({status:"content",bShowCusNameInput:false});
        this.exitView();
        Toast.show('创建失败，' + message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    ImGroupAddmemberSuccess  = (status, resultCode, message, data) => {
        if (this.groupData != null){
            Toast.show("邀请成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            api.HuanXinImGroupMembersList(this.groupData.groupId, this.HuanXinImGroupMembersListSuccess, this.HuanXinImGroupMembersListError);
            if (this.returnCallback){
                this.returnCallback({type:'add',peopleNumber:this.addPeopleNumber});
            }
        }
        this.setState({status:"content",bShowCusNameInput:false});
        this.exitView();
    }


    ImGroupAddmemberError = (status, resultCode, message, data) => {
        this.setState({status:"content",bShowCusNameInput:false});
        this.exitView();
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    HuanXinImGroupMembersListSuccess  = (status, resultCode, message, data) => {
        if(data){
            let  arr = data;
            this.setState({checkList:arr},() => {
                api.save('groupId' + this.groupData.groupId, data, (error) => {});
            });
        }
    }

    HuanXinImGroupMembersListError  = (status, resultCode, message, data) => {
        console.warn( message, data);
    }


    // 移除成员
    batchRemove  =()=> {
        let showbutton = !this.state.showbutton;
        this.setState({showbutton: showbutton,removeText:showbutton ? '取消' : '编辑'});
    }

    footView=()=>{
        let slectedAll = true;
        let itemSlected = false;
        for (var i in this.state.selectEditMap) {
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
                title={this.groupData != null ? '邀请加入' : '创建群聊'}
                peopleNumber={this.peopleNumber}
            />
        );
    }

    rightView = () => {
        return(
            <View style={[styles.middle]}>
                {
                    this.type == 'join' ?
                        <TouchableOpacity style={[styles.centerView,{marginRight:Display.w1(14)}]} onPress={press.onPress(this.openDetermine)}>
                            <TextView style={[styles.fontTitle14,{color:'#2E6DFF'}]}>确定</TextView>
                        </TouchableOpacity> : null
                }
            </View>
        );
    }


    showCusNameInput = () => {
        this.setState({bShowCusNameInput:!this.state.bShowCusNameInput});
    }

    listByRoleSmallSuccess = (status, resultCode, message, data) => {
        this.dataList = {"A":[],"B":[],"C":[],"D":[],"E":[],"F":[],"G":[],"H":[],"I":[],"J":[],"K":[],"L":[]
            ,"M":[],"N":[],"O":[],"P":[],"Q":[],"R":[],"S":[],"T":[],"U":[],"V":[],"W":[],"X":[],"Y":[],"Z":[]};
        if (data) {
            if (this.groupData != null){

                let userdataArr = [];
                let arr = data;
                for(let i = 0;i<arr.length;i++){
                    let arrdata = arr[i];
                    let intbool = true;
                    for(let j = 0; j<this.state.checkArr.length; j++){
                        let guserId = this.state.checkArr[j]
                        if (arrdata.userId == guserId) {
                            intbool = false;
                        }
                    }
                    if (intbool) {
                        userdataArr.push(arrdata);
                    }
                }
                let selectEditMap = {};
                for (let i = 0; i < userdataArr.length; i++) {
                    if (api.d.user && userdataArr[i].userId == api.d.user.id) {
                        continue;
                    }
                    if (userdataArr[i].id == null){
                        userdataArr[i].id = userdataArr[i].userId;
                    }
                    selectEditMap[userdataArr[i].id] = false;
                }
                this.setState({list:userdataArr,status:"content",isRefreshing:false,selectEditMap:selectEditMap},()=>{
                    this.loadCity();
                });

            } else {
                let arr = data;
                let selectEditMap = {};
                for (let i = 0; i < arr.length; i++) {
                    if (api.d.user && arr[i].userId == api.d.user.id) {
                        continue;
                    }
                    if (arr[i].id == null){
                        arr[i].id = arr[i].userId;
                    }
                    selectEditMap[arr[i].id] = false;
                }
                this.setState({list:arr,status:"content",isRefreshing:false,selectEditMap:selectEditMap},()=>{
                    this.loadCity();
                });
            }
        }
    }

    setSelectBlock = (data) => {
        this.setState({enterpriseName: '已选' + data.length + '家企业'});
        if (data.length > 0){
            let userIdArr = [];
            for(let i = 0;i<data.length;i++){
                let listdata = data[i];
                userIdArr.push(listdata.merchantCode)
            }
            let ids = JSON.stringify(userIdArr);
            api.clerk_apply_check_listByRoleSmall(ids,this.listByRoleSmallSuccess,this.ImGroupAddmemberError);
        }
    }

    renderView = () => {
        var cur = [];
        if(api.d.locationCity){
            cur.push(
                <View key={"city"} style={[styles.padding8,styles.middle,styles.center]}>
                    <TouchableOpacity onPress={press.onPress(this._cityNameClick, api.d.locationCity)}>
                        <View style={[styles.middle,styles.line,styles.center,{width:constant.WINDOW.width/4,height:constant.WINDOW.width/10,backgroundColor:"#ffffff",borderRadius:5}]}>
                            <Image source = {require("../../../../../img/all_normal_location.png")} style={[{width:16,height:16, tintColor:'#A0A0A0'}]}></Image>
                            <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={{padding:8,color:'#323232'}}>{api.d.locationCity.name}</TextView>
                        </View>
                    </TouchableOpacity>
                    <View style={{flex:1}}></View>
                </View>
            )
        }
        let citys = api.d.historyCity;

        if(citys){
            for(var i = citys.length-1;i>=0;i--){
                let city = citys[i];
                if(city){
                    if(!api.d.locationCity || api.d.locationCity.name != city.name){
                        cur.push(
                            <View key={"city"+i} style={[styles.padding8,styles.middle,styles.center]}>
                                <TouchableOpacity onPress={press.onPress(this._cityNameClick, city)}>
                                    <View style={[styles.middle,styles.line,styles.center,{width:constant.WINDOW.width/4,height:constant.WINDOW.width/10,backgroundColor:"#ffffff",borderRadius:5}]}>
                                        <TextView  ellipsizeMode={"tail"} numberOfLines={1} style={{padding:8,color:'#323232'}}>{city.name}</TextView>
                                    </View>
                                </TouchableOpacity>
                                <View style={{flex:1}}></View>
                            </View>
                        )
                    }
                }
            }
        }
        let sectionsList =[];
        if (this.state.list.length > 0){
            sectionsList.push({currentCitys:cur});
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

            let scrollIndexArr = [];
            for(let i = 0;i<sectionsList.length;i++){
                if (sectionsList[i].title) {
                    scrollIndexArr.push(sectionsList[i].title);
                }
            }
            this.state.scrollIndex = scrollIndexArr;
        }

        return(
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={ this.groupData != null ? '邀请成员' : '创建群组' }/>
                <View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>
                {
                    this.groupData == null ?
                        <View style={[styles.center,{backgroundColor:'#ffffff',height:Display.w(160)}]}>
                            <ActionBar
                                image={require('../../../../../img/huanxinIM/selectEnterpriseicon.png')}
                                arrowLabel={this.state.enterpriseName}
                                tintColor={'#2E6DFF'}
                                padding={15}
                                imageWidth ={Display.w(70)}
                                imageHeight ={Display.w(70)}
                                title="自选企业"
                                onPress={()=>{
                                    this.openView("IMSelectedPartner",{
                                        type:'group',
                                        selectDoctorCallBack:((data)=>{
                                            this.setSelectBlock(data);
                                            if (data && data.length > 0) {
                                                this.merchantData = data[0];
                                            }
                                        })
                                    });
                                }}
                            />
                        </View> : null
                }
                <View style={{width:constant.WINDOW.width,height:10,backgroundColor:'#f4f4f4'}}></View>
                <FlatList
                    ref={listView => this._listView = listView}
                    renderItem={this._renderListRow}
                    // ListFooterComponent ={this.state.showbutton ? this.footView : null}
                    initialNumToRender={40}
                    data={sectionsList}
                    getItemLayout={this._getItemLayout}
                    style={{backgroundColor: '#FFFFFF'}}
                    keyExtractor={this._keyExtractor}
                    removeClippedSubviews={false}
                    state={this.state}
                    windowSize={200}
                    ListEmptyComponent={
                        <View style={[styles.centerView,{height:constant.WINDOW.width,width:constant.WINDOW.width}]}>
                            <Image source={require("../../../../../img/empty/merchantNomalEmpty.png")} style={{width:Display.w1(120),height:Display.w1(120)}}></Image>
                            <View style={[{margin:Display.w1(16)}]}>
                                <TextView style={[styles.fontNomal14,{color:'#858C96'}]}>旗下无可选人员</TextView>
                            </View>
                        </View>
                    }
                />
                {
                    this.state.list.length > 0 ? this.footView() : null
                }
                {this.state.bShowCusNameInput ? <AlertPopups showoPopup={this.state.bShowCusNameInput} title={'请输入群名称'} cancelButton={this.showCusNameInput} confirmButton={this.btnCusType} maxLength={16}/> : null}

            </View>
        )
    }


    render(){
        return(
            <MultiView status={this.state.status} renderContentView={this.renderView} placeholder={'请输入群名称'}/>
        );

    }
}
