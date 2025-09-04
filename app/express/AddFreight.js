import React from 'react';
import NavView from "../core/NavView";
import TitleBar from "../component/TitleBar";
import {
    View,
    Image,
    TouchableOpacity,
    RefreshControl,
    Dimensions,
    ListView,
    DeviceEventEmitter
} from "react-native";
import styles from "../core/styles";
import Display from "../core/Display";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TextInput from "../component/textinput";
import MineAddressView from "../MineAddressView";

import constant from "../core/constant";
import api from "../core/api";
import Divider from "../component/Divider";
import Toast from "react-native-root-toast";
import press from "../core/press";
import ArrowRight from "../component/ArrowRight";
import ScrollView from "../component/scrollview";
import ButtonSubmit from "../component/ButtonSubmit";
import util from "../core/util";
const {height, width} = Dimensions.get('window');
import {RadioGroup, RadioButton} from 'react-native-flexi-radio-button'
import PopupWindow from "../component/PopupWindow";

/**
 * 新增运费模板
 * action lhf
 * date 2019-11-18 10:23:50
 */
class AddFreight extends NavView{

    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.state = {
            status:'content',
            titlename: "",
            list:[],//包邮
            isRefreshing: false,
            refreshing: false,
            showReward: false,
            address: '',
            province:'',
            cityName:'',
            areaName:'',
            provinceCode:'',
            cityCode:'',
            areaCode:'',
            userpay:[],//买家付邮
            listnumber:0,//选择包邮省份个数
            notpay:[],//不配送
            radioitem1:'件内',
            radioitem2:'件，增加运费',
            chargeType:2,//默认按件收费 1 按重量，2 按件
            payAreaList:[],//采集数组
            pca:'',//省市区
            AddressCode:[],     //所有省市区的code
        }
        this.merchantData = null;
        if(props.navigation.state.params && props.navigation.state.params.merchantData){
            this.merchantData = props.navigation.state.params.merchantData;
        }

        this.winHeight = height;

        api.load('shippingAddress01',this.historyData);
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    historyData  = (error, data) => {
        if (data && data['shipAddress'] && data['shipAddress'].length > 0){
            let  arr = data['shipAddress'];
            this.setState({AddressCode:arr});
        }else {
            api.citylistChildren(this.citylistChildrenSuccess);
        }
    }

    citylistChildrenSuccess = (status, resultCode, message, data) => {
        if (data){
            let d = [];
            let txd = util.addressProvinceCityArea(data);
            if(txd && txd['shipAddress']){
                d =  txd['shipAddress'];
            }
            this.setState({AddressCode:d});
        }
    }

    load = () =>
    {
        api.order_city__List('01',this.codeSuccess, this.loadError);
    }

    //获取数据成功
    codeSuccess = (status, resultCode, message, data) => {
        var list = [];
        if(data&&data.length>0){
            for(var i=0;i<data.length;i++){
                var item=data[i];
                item['isChecked']=true;
                list.push(item);
            }
        }
        this.setState({status:'content',isRefreshing:false, list : list,userpay:[],notpay:[],payAreaList:[],listnumber:list.length});

    };
    //获取失败
    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content',isRefreshing:false});
        Toast.show('获取数据失败!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };

    _onRefresh(){
        if(this.state.isRefreshing){
            return;
        }
        this.setState({isRefreshing:true},this.load());
    }
    //选择省份取消
    dissmissFun  = (e) =>{
        this.setState({showReward:false});
    }
    //选择省份确认
    showReward = (area) =>{
        this.setState({showReward:false});
        var labelArr = [];
        var labelArrId = [];

        for (let item of area) {
            if(item&&item.label){
                labelArr.push(item.label);
            }

            if(item&&item.value){
                labelArrId.push(item.value);
            }
        }

        let provinceName = labelArr[0]?labelArr[0]:'';
        let provinceCode = labelArrId[0]?labelArrId[0]:'';

        let cityName = labelArr[1]?labelArr[1]:'';
        let cityCode = labelArrId[1]?labelArrId[1]:'';

        let areaName = labelArr[2]?labelArr[2]:'';
        let areaCode = labelArrId[2]?labelArrId[2]:'';

        var pcastr='';
        if(provinceName){
            pcastr=provinceName;
        }
        if(cityName){
            pcastr+='-'+cityName;
        }
        if(areaName){
            pcastr+='-'+areaName;
        }

        this.setState(
            {pca:pcastr,
                province:provinceName,provinceCode:provinceCode,cityName:cityName,cityCode:cityCode,areaName:areaName,areaCode:areaCode
            }
        )
    }

    renderSeparator(sectionID, rowID, adjacentRowHighlighted) {
        return  <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)}/>
    }
    // 全选
    allSelect = () =>
    {
        var lists = this.state.list;

        if(lists&&lists.length>0)
        {
            for(var i=0;i<lists.length;i++)
            {
                lists[i].isChecked=true;
            }
            this.setState({list : lists,userpay:[],notpay:[],payAreaList:[],listnumber:lists.length});
        }
    }
    // 反选
    backbackSelect = () =>
    {
        var lists = this.state.list;
        var datalist=[];
        var userpays = [];
        var payAreaLists=[];
        var number=0;
        var name="";
        if(lists&&lists.length>0)
        {
            for(var i=0;i<lists.length;i++)
            {
                var item=lists[i];
                item.isChecked=!lists[i].isChecked;
                datalist.push(item)

                if(item.isChecked)
                {
                    name=item.name;
                    number++;
                }else{
                    userpays.push(item);
                    var arr=[];
                    arr.name=item.name;
                    arr.code=item.code;
                    payAreaLists.push(arr);
                }
            }

            this.setState({list : datalist,userpay:userpays,notpay:[],payAreaList:payAreaLists,listnumber:number});
        }

    }
    //选中改为包邮
    select = (cityname) =>
    {
        if(cityname)
        {
            var lists = this.state.list;
            var userpays = this.state.userpay;
            var notpays=this.state.notpay;
            var listnumbers= this.state.listnumber;
            var payAreaLists=this.state.payAreaList;
            if(lists&&lists.length>0)
            {
                for(var i=0;i<lists.length;i++)
                {
                    if(cityname&&cityname==lists[i].name)
                    {
                        if(lists[i].isChecked)
                        {
                            lists[i].isChecked=false;
                            userpays.push(lists[i]);
                            listnumbers--;

                            var arr=[];
                            //判断是否已经保存有同样的数据
                            var isexistence=true;
                            if(payAreaLists&&payAreaLists.length>0)
                            {
                                for(var a=0;a<payAreaLists.length;a++)
                                {
                                    if(payAreaLists[a].name==lists[i].name)
                                    {
                                        isexistence=false;
                                    }
                                }
                            }
                            if(isexistence)
                            {
                                arr.name=lists[i].name;
                                arr.code=lists[i].code;
                                payAreaLists.push(arr);
                            }

                        }else {
                            lists[i].isChecked=true;
                            listnumbers++;
                            //删除买家付邮
                            if(userpays&&userpays.length>0)
                            {
                                for(var z=0;z<userpays.length;z++)
                                {
                                    if(cityname==userpays[z].name)
                                    {
                                        userpays.splice(z, 1);
                                    }
                                }
                            }

                            //删除不配送
                            if(notpays&&notpays.length>0)
                            {
                                for(var j=0;j<notpays.length;j++)
                                {
                                    if(cityname==notpays[j].name)
                                    {
                                        notpays.splice(j, 1);
                                    }

                                }
                            }

                            if(payAreaLists&&payAreaLists.length>0)
                            {
                                for(var y=0;y<payAreaLists.length;y++)
                                {
                                    if(cityname==payAreaLists[y].name)
                                    {
                                        payAreaLists.splice(y, 1);
                                    }

                                }
                            }
                        }
                    }

                }
                this.setState({list: lists,userpay:userpays,notpay:notpays,payAreaList:payAreaLists,listnumber:listnumbers});
            }

        }
    };
    //移入不配送
    deletecity = (cityname) =>
    {
        var notpays=this.state.notpay;
        var userpays = this.state.userpay;
        var payAreaLists=this.state.payAreaList;
        if(this.state.list)
        {
            for(var i=0;i<this.state.list.length;i++)
            {
                if(cityname&&cityname==this.state.list[i].name)
                {
                    notpays.push(this.state.list[i]);
                    if(userpays&&userpays.length>0)
                    {
                        for(var z=0;z<userpays.length;z++)
                        {
                            if(cityname==userpays[z].name)
                            {
                                userpays.splice(z, 1);
                            }

                        }
                    }

                }

            }
            if(payAreaLists&&payAreaLists.length>0)
            {
                for(var i=0;i<payAreaLists.length;i++)
                {
                    if(cityname==payAreaLists[i].name)
                    {
                        payAreaLists.splice(i, 1);
                    }
                }
            }
            this.setState({notpay:notpays,userpay:userpays,payAreaList:payAreaLists})
        }
    }
    //变为卖家包邮
    onkeypay = (cityname) =>
    {
        if(cityname)
        {
            var lists = this.state.list;
            var notpays=this.state.notpay;
            var payAreaLists=this.state.payAreaList;
            var listnumbers= this.state.listnumber;
            if(notpays&&notpays.length>0)
            {
                for(var i=0;i<notpays.length;i++)
                {
                    if(cityname==notpays[i].name)
                    {
                        notpays.splice(i, 1);
                        for(var j=0;j<lists.length;j++)
                        {
                            if(cityname==lists[j].name)
                            {
                                lists[j].isChecked=true;
                                listnumbers++;
                            }
                        }
                    }
                }
                if(payAreaLists&&payAreaLists.length>0)
                {
                    for(var i=0;i<payAreaLists.length;i++)
                    {
                        if(cityname==payAreaLists[i].name)
                        {
                            payAreaLists.splice(i, 1);
                        }
                    }
                }
                this.setState({list:lists,notpay:notpays,payAreaList:payAreaLists,listnumber:listnumbers});
            }
        }
    }
    //变为买家付邮
    onkeyuserpay = (cityname) =>
    {
        var notpays=this.state.notpay;
        var userpays = this.state.userpay;
        var lists = this.state.list;
        var payAreaLists=this.state.payAreaList;
        if(notpays){
            for(var i=0;i<notpays.length;i++)
            {
                if(cityname&&cityname==notpays[i].name)
                {
                    for(var j=0;j<lists.length;j++)
                    {
                        if(cityname==lists[j].name)
                        {
                            userpays.push(lists[j]);
                        }
                    }
                    //判断是否已经保存有同样的数据
                    var isexistence=true;
                    if(payAreaLists&&payAreaLists.length>0)
                    {
                        for(var a=0;a<payAreaLists.length;a++)
                        {
                            if(cityname==payAreaLists[a].name)
                            {
                                isexistence=false;
                            }
                        }
                    }
                    if(isexistence)
                    {
                        var arr=[];
                        arr.name=notpays[i].name;
                        arr.code=notpays[i].code;
                        payAreaLists.push(arr);
                    }

                    notpays.splice(i, 1);


                }

            }
            this.setState({notpay:notpays,userpay:userpays,payAreaList:payAreaLists})
        }
    }
    //单选
    onSelect(index, value)
    {
        if(index==0)
        {
            this.setState({chargeType:2,radioitem1:'件内',radioitem2:'件，增加运费'})
        }else{
            this.setState({chargeType:1,radioitem1:'公斤内',radioitem2:'公斤，增加运费'})
        }

    }
    //过滤输入框的文本
    onChangecontent=(text)=>{
        let newText = (text != '' && text.substr(0,1) == '.') ? '' : text;
        newText = newText.replace(/^0+[0-9]+/g, "0"); //不能以0开头输入
        newText = newText.replace(/[^\d.]/g,""); //清除"数字"和"."以外的字符
        newText = newText.replace(/\.{2,}/g,"."); //只保留第一个, 清除多余的
        newText  = newText.replace(".","$#$").replace(/\./g,"").replace("$#$",".");
        newText = newText.replace(/^(\-)*(\d+)\.(\d\d).*$/,'$1$2.$3'); //只能输入两个小数
        return newText;
    };
    //提交数据
    submit = () =>{
        //Toast.show('提交成功!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        var params=[];
        //所属企业
        if(this.merchantData && this.merchantData.code){
            //权限代理
            params.storeCode = this.merchantData.code;
        }else if(api.d.user.merchantCode)
        {
            params.storeCode=api.d.user.merchantCode;
        }else{
            return;
        }

        //模板名称
        if(this.state.titlename)
        {
            params.name=this.state.titlename;
        }else{
            Toast.show('请输入模板名称!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //计件方式
         params.chargeType=this.state.chargeType;

        //详细地址
        if(this.state.address)
        {
            params.sourceAddress=this.state.address;
        }else{
            Toast.show('请输入详细地址!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //省
        if(this.state.provinceCode && this.state.provinceCode.length > 0)
        {
            params.sourceProvinceCode=this.state.provinceCode;
        }else{
            Toast.show('请选择省!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //市
        if(this.state.cityCode && this.state.cityCode.length > 0)
        {
            params.sourceCityCode=this.state.cityCode;
        }else{
            Toast.show('请选择市!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //区
        if(this.state.areaCode && this.state.areaCode.length > 0)
        {
            params.sourceAreaCode=this.state.areaCode;
        }else{
            Toast.show('请选择区!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            return;
        }
        //包邮
        if(this.state.list)
        {
            var shipplist=[]
            for(var i=0;i<this.state.list.length;i++)
            {
                if(this.state.list[i].isChecked)
                {
                    shipplist[i]={};
                    shipplist[i].provinceCode=this.state.list[i].code;
                    shipplist[i].provinceName=this.state.list[i].name;
                }

            }
            params.freeShippAreaList= JSON.stringify(shipplist);
        }
        //付费
        if(this.state.payAreaList)
        {
            var payAreaLists=[];
            for(var i=0;i<this.state.payAreaList.length;i++)
            {
                payAreaLists[i]={};
                if(this.state.payAreaList[i].code)
                {
                    payAreaLists[i].provinceCode=this.state.payAreaList[i].code;
                }else{
                    continue;
                }
                if(this.state.payAreaList[i].name)
                {
                    payAreaLists[i].provinceName=this.state.payAreaList[i].name;
                }else{
                    continue;
                }
                if(this.state.payAreaList[i].proBasicNum)
                {
                    if(this.state.chargeType==1)
                    {
                        payAreaLists[i].proBasicNum=util.kg2g(this.state.payAreaList[i].proBasicNum);
                    }else{
                        payAreaLists[i].proBasicNum=parseFloat(this.state.payAreaList[i].proBasicNum);
                    }
                }else{
                    Toast.show('请输入商品数量!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    continue;
                }
                if(this.state.payAreaList[i].basicPrice)
                {
                    payAreaLists[i].basicPrice = util.yuan2fen(this.state.payAreaList[i].basicPrice);
                }else{
                    Toast.show('请输入商品价格!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    return;
                }
                if(this.state.payAreaList[i].increaseNum)
                {
                    if(this.state.chargeType==1)
                    {
                        payAreaLists[i].increaseNum=util.kg2g(this.state.payAreaList[i].increaseNum);
                    }else{
                        payAreaLists[i].increaseNum=parseFloat(this.state.payAreaList[i].increaseNum);
                    }

                }else{
                    Toast.show('请输入增加数量!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    continue;
                }
                if(this.state.payAreaList[i].increasePrice)
                {
                    payAreaLists[i].increasePrice=util.yuan2fen(this.state.payAreaList[i].increasePrice);

                }else{
                    Toast.show('请输入运费!', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                    continue;
                }
                //满件包邮
                if(this.state.payAreaList[i].freePostageNum)
                {
                    var num=parseFloat(this.state.payAreaList[i].proBasicNum)+parseFloat(this.state.payAreaList[i].increaseNum);
                    if(parseFloat(this.state.payAreaList[i].freePostageNum) < num){
                        Toast.show('满件包邮数量不能小于商品数量的总和', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
                        return;
                    } else {
                        if (this.state.chargeType == 1) {
                            payAreaLists[i].freePostageNum = util.kg2g(this.state.payAreaList[i].freePostageNum);
                        } else if (this.state.chargeType == 2) {
                            payAreaLists[i].freePostageNum = this.state.payAreaList[i].freePostageNum;
                        }
                    }
                }
            }
            params.payAreaList=JSON.stringify(payAreaLists);
        }
        //不配送
        if(this.state.notpay)
        {
            var notlogisticAreaLists=[]
            for(var i=0;i<this.state.notpay.length;i++)
            {
                notlogisticAreaLists[i]={};
                notlogisticAreaLists[i].provinceCode=this.state.notpay[i].code;
                notlogisticAreaLists[i].provinceName=this.state.notpay[i].name;

            }
            params.notlogisticAreaList=JSON.stringify(notlogisticAreaLists);
        }
        //console.warn(JSON.stringify(params));
        this.setState({status:"loading"});
        api.logisticstemplateadd(params, this.addSuccess, this.addError);
    }
    //提交成功
    addSuccess = (status, resultCode, message, data) => {
       if(status){
           this.setState({status:"content"});
           DeviceEventEmitter.emit('ActivityAddSuccess');
           Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
           this.exitView();
       }
    };
    //提交失败
    addError = (status, resultCode, message, data) => {
        this.setState({status:"content"});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };
    //判断是否符合条件
    changeincreasenumText = (content,rowId) => {
        let arr = this.state.payAreaList;
        const newText = content.replace(/[^\d]+/, '');
        var num=0;
        if(this.state.payAreaList[rowId].basicPrice){
            num=parseFloat(this.state.payAreaList[rowId].basicPrice);
        }
        if(this.state.chargeType==2){
            if(num<=0){
                if(this.basicPriceInput){
                    this.basicPriceInput.setFocus();
                }
                Toast.show('请填写商品价格', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
            arr[rowId].increaseNum = newText;
            this.setState({payAreaList: arr});
        }else{
            //const newText = this.onChangecontent(content);
            if(num<=0){
                if(this.basicPriceInput){
                    this.basicPriceInput.setFocus();
                }
                Toast.show('请填写商品价格', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
            arr[rowId].increaseNum = newText;
            this.setState({payAreaList: arr});
        }
    }
    //判断是否符合条件
    changeincreaseText = (content,rowId) => {
        let arr = this.state.payAreaList;
        const newText = this.onChangecontent(content);
        var num=0;
        if(this.state.payAreaList[rowId].basicPrice){
            num=parseFloat(this.state.payAreaList[rowId].basicPrice);
        }
        if(num<=0){
            if(this.basicPriceInput){
                this.basicPriceInput.setFocus();
            }
            Toast.show('请填写商品价格', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }
        arr[rowId].increasePrice = newText;
        this.setState({payAreaList: arr});

    }
    //判断满件包邮条件
    changefreeText = (rowId) => {
        let arr = this.state.payAreaList;
        var num=0;
        if(this.state.payAreaList[rowId].proBasicNum){
            num=parseFloat(this.state.payAreaList[rowId].proBasicNum);
        }
        if(this.state.payAreaList[rowId].increaseNum){
            num=num+parseFloat(this.state.payAreaList[rowId].increaseNum)
        }
        if(arr[rowId].freePostageNum){
            var freeNum=parseFloat(arr[rowId].freePostageNum);
            if(freeNum < num){
                // if(this.freePostageInput){
                //     this.freePostageInput.setFocus();
                // }
                Toast.show('满件包邮数量不能小于商品数量的总和', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
            }
        }

    }

    _onLayout =(e)=>{
        let {x, y, width, height} = e.nativeEvent.layout;
        this.winHeight = height;
    }

    renderContentView = () => {
        var size = 4;
        var w = constant.WINDOW.width / size;
        var iw = Display.w1(32);
        var slist = this.ds.cloneWithRows(this.state.list);
        var userpays=this.ds.cloneWithRows(this.state.userpay);
        var notpays=this.ds.cloneWithRows(this.state.notpay);
        var userpaynum= this.state.userpay.length;
        var notpaynum= this.state.notpay.length;

        var unitStr = '';
        if (this.state.chargeType == 1) {
            unitStr = '公斤';
        }else if (this.state.chargeType == 2) {
            unitStr = '件';
        }

        return (
            <View style={styles.container}>
                <ScrollView style={[{backgroundColor:'#FFFFFF'}]}
                            refreshControl={
                                <RefreshControl
                                    refreshing={this.state.isRefreshing}
                                    onRefresh={this._onRefresh.bind(this)}
                                />
                            }
                >
                    <View style={[styles.container,{marginTop:Display.w1(12),marginBottom:Display.w1(12)}]}>
                        <View style = {{marginLeft:Display.w1(15),marginTop:Display.w1(10)}}>
                            <TextView style={[{height:Display.w1(20),fontSize:16,color:"#37424D"}]}>模板名称</TextView>
                        </View>
                        <View style = {[styles.center,styles.middle, styles.line,{marginLeft:Display.w1(15),height:Display.w1(44)}]}>
                            <TextInput maxLength={50}
                                placeholder="例如：不包邮默认模板"
                                placeholderTextColor={"#a0a0a0"}
                                maxLength={15}
                                onChangeText={ (text) => {
                                    this.setState({titlename:text})} }
                                style={[{flex:1, fontSize: 14, color:'#323232'}]}
                            />
                            <TextView style={{fontSize:12, color:'#a0a0a0',marginLeft:Display.w1(15), marginRight:Display.w1(15)}}>{this.state.titlename.length+'/15'}</TextView>
                        </View>

                        <View style = {{marginLeft:Display.w1(15),backgroundColor :"#eeeeee",height:0.5}} />
                        <View style = {{marginLeft:Display.w1(15),marginTop:Display.w1(10)}}>
                            <TextView style={[{height:Display.w1(20),fontSize:16,color:"#37424D"}]}>发货地</TextView>
                        </View>
                        <View style={{height:Display.w1(45),marginLeft:Display.w1(15), marginRight:Display.w1(15)}}>
                            <TouchableOpacity style={[styles.line, styles.middle, styles.flex]}
                                              onPress={press.onPress(() => {  this.setState({showReward:true})})}
                                              >
                                <View>
                                    <TextView style={[{height:Display.w1(20),fontSize:16,color:"#37424D"}]}>{this.state.pca?this.state.pca:'请选择省/市/区'}</TextView>
                                </View>
                                <View style={styles.flex}/>
                                <ArrowRight width={Display.w1(8)} height={Display.w1(12)} stroke={'#a0a0a0'}/>
                            </TouchableOpacity>
                        </View>
                        <View style={{backgroundColor:"#eeeeee",height:0.5,marginLeft:Display.w1(15)}}/>
                        <View style = {[styles.line,{marginLeft:Display.w1(15),marginTop:Display.w1(10), marginRight:Display.w1(15)}]}>
                            <TextView style={[{height:Display.w1(20),fontSize:16,color:"#37424D"}]}>详细地址</TextView>
                            <View style={styles.flex}/>
                            <TextView style={[{height:Display.w1(20),fontSize:14,color:"#A0A0A0"}]}>发货地不准确会影响物流进度</TextView>
                        </View>
                        <View style={{backgroundColor:"#eeeeee",height:0.5,marginTop:Display.w1(10),marginLeft:Display.w1(15)}}/>
                        <View style = {[styles.bottom,{height:Display.w1(99),marginTop:Display.w1(10),marginBottom:Display.w1(10),marginRight:Display.w1(15)}]}>
                            <TextInput
                                onChangeText={
                                    (context) => {
                                        this.setState({address:context});
                                    }
                                }
                                placeholder={"例如：街道号、单元门牌"}
                                maxLength={20}
                                multiline={true}
                                autoFocus={true}
                                underlineColorAndroid="transparent"
                                value={this.state.address}
                                blurOnSubmit={true}
                                returnKeyType ='done'
                                ref={(ref)=>{
                                    this.textInput=ref;
                                }}
                                style={[styles.flex, {width:constant.WINDOW.width-30,fontSize:14, color:'#323232', textAlignVertical:"top"}]}/>
                            <TextView style={{fontSize:12, color:'#a0a0a0'}}>{this.state.address.length+'/20'}</TextView>

                        </View>
                        <View style={{backgroundColor:"#eeeeee",height:Display.w1(10)}}/>
                        <View style = {{marginLeft:Display.w1(15),marginTop:Display.w1(10)}}>
                            <TextView style={[styles.fontDeepMid16,{height:Display.w1(20)}]}>包邮配送区域</TextView>
                            <TextView style={[styles.fontRedMin10,{paddingTop:Display.w1(5),paddingBottom:Display.w1(5) }]}>当买家收货地址为包邮配送区域时，您将承担所有运费，买家不承担运费</TextView>
                        </View>

                        <View style = {{marginLeft:Display.w1(15),backgroundColor :"#eeeeee",height:Display.w(5)}} />
                        <View style={[styles.line,{marginLeft:Display.w1(15), marginRight:Display.w1(15),marginTop:Display.w1(10)}]}>
                            <View style={[styles.line,{flex:1}]}>
                                <TouchableOpacity  onPress={press.onPress(() => {  this.allSelect()})}>
                                    <TextView style={[styles.fontBlue14,{padding:Display.w1(5)}]}>全选</TextView>
                                </TouchableOpacity>
                                <TouchableOpacity  onPress={press.onPress(() => {  this.backbackSelect()})}>
                                    <TextView style={[styles.fontBlue14,{padding:Display.w1(5)}]}>反选</TextView>
                                </TouchableOpacity>
                            </View>
                            <View style={[styles.line,{padding:Display.w1(5)}]}>
                                <TextView style={[styles.fontNomal12]}>已选择</TextView>
                                <View style={{width:4}}></View>
                                <TextView style={[styles.fontBlue12]}>{this.state.listnumber}</TextView>
                                <View style={{width:4}}></View>
                                <TextView style={[styles.fontNomal12]}>个区域包邮</TextView>
                            </View>
                        </View>
                        <View style={[styles.line,{flex:1,marginTop:Display.w1(10)}]}>
                            <ListView dataSource={slist}
                                      ref={listView => this._tagsAllListView = listView}
                                      renderRow={(data, sectionId, rowId) => {
                                          return (
                                              <TouchableOpacity onPress={press.onPress(() => {
                                                      this.select(data.name)
                                                  })} style={[styles.line, {
                                                          width: Display.w1(80),
                                                          marginRight: (rowId + 1) % 4 != 0 ? Display.w1(8) : 0,
                                                          marginBottom: 10,
                                                          borderRadius: Display.w1(8),
                                                          borderStyle: "solid",
                                                          borderWidth: 1,
                                                          borderColor: data.isChecked ? global_mainColor.mainColor : "#eeeeee",
                                                          paddingLeft: 5,
                                                          paddingTop: 5,
                                                          paddingBottom: 5
                                                  }]}>
                                              <Image
                                                  source={data.isChecked ? require('../img/order/checkbox.png') : require('../img/order/checkboxn.png')}
                                                  style={{width: 18, height: 18, tintColor:global_mainColor.mainColor}}/>
                                                  <View style={{width: 4}}></View>
                                                  <TextView style={[styles.fontBlue12,{width:Display.w1(50)}]}>{data.name}</TextView>
                                              </TouchableOpacity>
                                          );
                                      }}
                                      enableEmptySections={true}
                                      removeClippedSubviews={false}
                                      contentContainerStyle={{paddingLeft:Display.w1(15),paddingBottom:Display.w1(15),flexDirection:'row', flexWrap:'wrap',alignItems:'flex-start',width:constant.WINDOW.width,}}
                                      scrollEnabled={true}
                                      initialListSize={this.state.list.length}
                            />

                        </View>

                        <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)}/>
                        <View style = {{marginLeft:Display.w1(15),marginTop:Display.w1(10)}}>
                            <TextView style={[styles.fontDeepMid16,{height:Display.w1(20)}]}>买家付邮费区域</TextView>
                            <TextView style={[styles.fontRedMin10,{paddingTop:Display.w1(5),paddingBottom:Display.w1(5) }]}>当买家收货地址为买家付邮费区域时，买家需要按照您设定的运费规则承担运费。</TextView>
                        </View>
                        {
                            userpaynum>0?null:<View style = {{marginLeft:Display.w1(15),backgroundColor :"#eeeeee",height:Display.w(5)}} />
                        }
                        {
                            userpaynum>0 ?
                                <View style={[styles.container,{marginTop:Display.w1(10)}]}>
                                    <RadioGroup style={[styles.line,styles.middle,{marginLeft:Display.w1(10)}]} onSelect = {(index, value) => this.onSelect(index, value)} selectedIndex={0}>
                                        <RadioButton value={'0'}>
                                            <TextView>按件数计费</TextView>
                                        </RadioButton>
                                        <RadioButton value={'1'} >
                                            <TextView>按重量计费</TextView>
                                        </RadioButton>
                                    </RadioGroup>
                                    <View style = {{marginLeft:Display.w1(15),backgroundColor :"#eeeeee",height:5}} />
                                    <ListView
                                        dataSource={userpays}//关联state中的datasource
                                        renderRow={(item,sectionId,rowId) => {
                                            return (
                                                <View style={[styles.container,{marginLeft:Display.w1(15),marginBottom:Display.w1(8)}]}>
                                                    <View style={[styles.row ,styles.line,styles.middle,styles.flex,{height:Display.w1(36)}]}>
                                                        <TextView style={[styles.fontBlue14,{width:"50%"}]}>{item.name}</TextView>
                                                        <TouchableOpacity style={[styles.line,styles.right,{width:"50%"}]} onPress={press.onPress(() => {  this.deletecity(item.name)})}>
                                                            <View  style={[styles.line]}>
                                                                <Image source={require('../img/search/empty_seach_normal.png')} style ={[styles.middle,{marginTop:2,marginRight:5,width:12, height:12}]}/>
                                                                <TextView style={[styles.fontBlue12,{marginRight:Display.w1(15)}]}>移入不配送</TextView>
                                                            </View>
                                                        </TouchableOpacity>
                                                    </View>
                                                    <View style={[styles.row ,styles.line,styles.middle,styles.flex,{height:Display.w1(36),marginTop:Display.w1(8)}]}>
                                                        <TextView style={[styles.fontLight14,{color:'#000000',marginRight:Display.w1(8)}]}>商品在</TextView>
                                                        <View style={[styles.line,styles.middle,{borderRadius:6,borderWidth:1,borderColor:"#eeeeee",width:Display.w1(70),height:Display.w1(36)}]}>
                                                            <TextInput
                                                                onChangeText={(content) => {
                                                                    let arr = this.state.payAreaList;
                                                                    arr[rowId].code=item.code;
                                                                    arr[rowId].name=item.name;
                                                                    if(this.state.chargeType==2){
                                                                        const newText = content.replace(/[^\d]+/, '');
                                                                        arr[rowId].proBasicNum = newText;
                                                                    }else{
                                                                        const newText = this.onChangecontent(content);
                                                                        arr[rowId].proBasicNum = newText;
                                                                    }

                                                                    this.setState({payAreaList: arr});
                                                                }}
                                                                value={this.state.payAreaList[rowId] ? this.state.payAreaList[rowId].proBasicNum:''}
                                                               placeholder="0"
                                                               underlineColor='#32323200'
                                                                style={{padding:Display.w1(5), color:'#000000',
                                                                    flex: 1,
                                                                    height: 40,
                                                                    fontSize: 16,
                                                                    }}
                                                               blurOnSubmit={true}
                                                               keyboardType='numeric'
                                                               maxLength={this.type == 'self' ? 1 : 6}
                                                              />
                                                        </View>
                                                        <TextView style={[styles.fontLight14,{color:'#000000',marginLeft:Display.w1(8),marginRight:Display.w1(8)}]}>{this.state.radioitem1}</TextView>
                                                        <View style={[styles.line,styles.middle,{borderRadius:6,borderWidth:1,borderColor:"#eeeeee",width:Display.w1(70),height:Display.w1(36)}]}>
                                                            <TextInput
                                                                ref={ (ref)=>{
                                                                    this.basicPriceInput = ref
                                                                } }
                                                                onChangeText={(content) => {
                                                                    let arr = this.state.payAreaList;
                                                                    const newText = this.onChangecontent(content);
                                                                    arr[rowId].basicPrice = newText;
                                                                    this.setState({payAreaList: arr});

                                                                }}
                                                                value={this.state.payAreaList[rowId] ? this.state.payAreaList[rowId].basicPrice:''}
                                                                placeholder="0"
                                                                underlineColor='#32323200'
                                                                style={{padding:Display.w1(5), color:'#000000',
                                                                    flex: 1,
                                                                    height: 40,
                                                                    fontSize: 16}}                                                            blurOnSubmit={true}
                                                                keyboardType='numeric'
                                                                maxLength={this.type == 'self' ? 1 : 6}
                                                                />
                                                        </View>
                                                        <TextView style={[styles.fontLight14,{color:'#000000',marginLeft:Display.w1(8)}]}>元</TextView>
                                                    </View>
                                                    <View style={[styles.row ,styles.line,styles.middle,styles.flex,{height:Display.w1(36),marginTop:Display.w1(8)}]}>
                                                        <TextView style={[styles.fontLight14,{color:'#000000',marginRight:Display.w1(8)}]}>每增加</TextView>
                                                        <View style={[styles.line,styles.middle,{borderRadius:6,borderWidth:1,borderColor:"#eeeeee",width:Display.w1(70),height:Display.w1(36)}]}>
                                                            <TextInput
                                                                onChangeText={(content) => {this.changeincreasenumText(content,rowId)}}
                                                                value={this.state.payAreaList[rowId] ? this.state.payAreaList[rowId].increaseNum:''}
                                                                placeholder="0"
                                                                underlineColor='#32323200'
                                                                style={{padding:Display.w1(5), color:'#000000',
                                                                    flex: 1,
                                                                    height: 40,
                                                                    fontSize: 16}}                                                            blurOnSubmit={true}
                                                                keyboardType='numeric'
                                                                maxLength={this.type == 'self' ? 1 : 6}
                                                                />
                                                        </View>
                                                        <TextView style={[styles.fontLight14,{color:'#000000',marginLeft:Display.w1(8),marginRight:Display.w1(8)}]}>{this.state.radioitem2}</TextView>
                                                        <View style={[styles.line,styles.middle,{borderRadius:6,borderWidth:1,borderColor:"#eeeeee",width:Display.w1(70),height:Display.w1(36)}]}>
                                                            <TextInput
                                                                onChangeText={(content) => {this.changeincreaseText(content,rowId)}}
                                                                value={this.state.payAreaList[rowId] ? this.state.payAreaList[rowId].increasePrice:''}
                                                                placeholder="0"
                                                                underlineColor='#32323200'
                                                                style={{padding:Display.w1(5), color:'#000000',
                                                                    flex: 1,
                                                                    height: 40,
                                                                    fontSize: 16}}                                                            blurOnSubmit={true}
                                                                keyboardType='numeric'
                                                                maxLength={this.type == 'self' ? 1 : 6}
                                                                />
                                                        </View>
                                                        <TextView style={[styles.fontLight14,{color:'#000000',marginLeft:Display.w1(8)}]}>元</TextView>
                                                    </View>
                                                    <View style = {{backgroundColor :"#eeeeee",height:0.5,marginTop:Display.w1(5)}} />
                                                    {
                                                        this.state.chargeType == 2 ?
                                                            <View style={[styles.row, styles.line, styles.middle, styles.flex,{height:Display.w1(36),marginTop:Display.w1(8),marginBottom:Display.w1(8)}]}>
                                                                <TextView style={[styles.fontLight14, {
                                                                    color: '#000000',
                                                                    marginRight: Display.w1(8)
                                                                }]}>单次满</TextView>
                                                                <View style={[styles.line, styles.middle, {
                                                                    borderRadius: 6,
                                                                    borderWidth: 1,
                                                                    borderColor: "#eeeeee",
                                                                    width: Display.w1(70),
                                                                    height: Display.w1(36)
                                                                }]}>
                                                                    <TextInput
                                                                        ref={ (ref)=>{
                                                                            this.freePostageInput = ref
                                                                        } }
                                                                        onChangeText={(content) => {
                                                                            let arr = this.state.payAreaList;
                                                                            const newText = this.onChangecontent(content);
                                                                            arr[rowId].freePostageNum = newText;
                                                                            this.setState({payAreaList: arr});
                                                                        }}
                                                                        onBlur={()=>{this.changefreeText(rowId)}}
                                                                        value={this.state.payAreaList[rowId]  ? this.state.payAreaList[rowId].freePostageNum: ''}
                                                                        placeholder="0"
                                                                        underlineColor='#32323200'
                                                                        style={{padding:Display.w1(5), color:'#000000',
                                                                            flex: 1,
                                                                            height: 40,
                                                                            fontSize: 16}}
                                                                        keyboardType='numeric'
                                                                        maxLength={this.type == 'self' ? 1 : 6}
                                                                    />
                                                                </View>
                                                                <TextView style={[styles.fontLight14, {
                                                                    color: '#000000',
                                                                    marginLeft: Display.w1(8),
                                                                    marginRight: Display.w1(8)
                                                                }]}>{unitStr}，变为包邮</TextView>
                                                                <TextView style={[{
                                                                    fontSize:12,
                                                                    color: '#A0A0A0',
                                                                    marginLeft: Display.w1(8)
                                                                }]}>(选填)</TextView>
                                                            </View>
                                                            :null
                                                    }
                                                </View>
                                            )}
                                        }
                                        //行与行之间的分割线，用renderSeparator实现
                                        renderSeparator={(sectionID, rowID, adjacentRowHighlighted) =>
                                            this.renderSeparator(sectionID, rowID, adjacentRowHighlighted)
                                        }
                                    />
                                </View>
                                :
                                <View style={[styles.container,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontBlue14,{marginTop:Display.w1(12),marginBottom:Display.w1(12),marginLeft:Display.w1(15)}]}>无</TextView>
                                    <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)}/>
                                </View>
                        }
                        <View style = {{marginLeft:Display.w1(15),marginTop:Display.w1(10)}}>
                            <TextView style={[styles.fontDeepMid16,{height:Display.w1(20)}]}>不配送区域</TextView>
                            <TextView style={[styles.fontLight10,{paddingTop:Display.w1(5),paddingBottom:Display.w1(5) }]}>收货地址为不配送区域的买家将无法购买该运费模板绑定的商品</TextView>
                        </View>
                        <View style = {{marginLeft:Display.w1(15),backgroundColor :"#eeeeee",height:Display.w(5)}} />
                        {
                            notpaynum > 0 ?
                                <View style={[styles.container,{marginTop:Display.w1(10)}]}>
                                    <ListView
                                        dataSource={notpays}//关联state中的datasource
                                        renderRow={(item) => {
                                            return (
                                                <View style={[styles.row ,styles.line,styles.middle,styles.flex,{marginLeft:Display.w1(15),height:Display.w1(44)}]}>
                                                    <TextView style={[styles.fontBlue14,{width:"50%"}]}>{item.name}</TextView>
                                                    <TouchableOpacity style={[styles.line,styles.right,{width:"50%"}]}>
                                                        <TextView style={styles.fontBlue12} onPress={press.onPress(() => {  this.onkeypay(item.name)})}>变为包邮</TextView>
                                                        <View marginLeft={Display.w1(8)} marginRight={Display.w1(8)} backgroundColor ={"#C0C0C0"} width={Display.w(5)}  height={Display.w1(14)} />
                                                        <TextView style={[styles.fontBlue12,{marginRight:Display.w1(15)}]} onPress={press.onPress(() => {  this.onkeyuserpay(item.name)})}>变为买家付邮</TextView>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        }//制定listView的显示效果
                                        //行与行之间的分割线，用renderSeparator实现
                                        renderSeparator={() => {
                                            return (
                                            <View style = {{marginLeft:Display.w1(15),backgroundColor :"#eeeeee",height:Display.w(5)}} />
                                            )
                                        }
                                        }
                                    />
                                </View>
                                :
                                <View style={[styles.container,{height:Display.w1(54)}]}>
                                    <TextView style={[styles.fontBlue14,{marginTop:Display.w1(12),marginBottom:Display.w1(12),marginLeft:Display.w1(15)}]}>无</TextView>
                                    <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)}/>
                                </View>
                        }
                        <View style={styles.padding30}>
                            <ButtonSubmit label="保存" onPress={press.onPress(this.submit)}/>
                        </View>
                    </View>
                </ScrollView>
            </View>
        );
    }
    render() {
        return (
            <View onLayout={this._onLayout} style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="新增运费模板" />
                {<MultiView  status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />}

                {
                    this.state.showReward  ?
                        <TouchableOpacity style={[styles.absolute,{width: constant.WINDOW.width, height:constant.WINDOW.height / 2,backgroundColor:'#000000',opacity:0.3}]} onPress={this.dissmissFun}>
                        </TouchableOpacity>
                        :null
                }
                {
                    this.state.showReward  ?
                        <View style = {[styles.absolute,{marginTop:this.winHeight / 2,height:this.winHeight / 2,width: width}]}>
                            <MineAddressView commitFun={(area) => this.showReward(area)} dissmissFun={() => this.dissmissFun()} Address={this.state.AddressCode}/>
                        </View>
                        :null
                }

            </View>
        );
    }

}

export default AddFreight;
