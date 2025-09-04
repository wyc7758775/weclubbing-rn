import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {View, Image, TouchableOpacity, Dimensions, ListView, Platform} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import ButtonSubmit from "../component/ButtonSubmit";
import WordLimitTextArea from "../component/WordLimitTextArea";
import TextInput from "../component/textinput";
import ImageEditor from "../component/ImageEditor";
import MediaView from "../component/MediaView";
import constant from "../core/constant";
import {RadioButton, RadioGroup} from "react-native-flexi-radio-button";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 申请开发票
 * author lhf
 * date 2019-12-11 15:23:50
 */
class InvoiceAdd extends NavView{
    //初始化定义
    constructor(props) {
        super(props);
        this.ds = new ListView.DataSource({rowHasChanged:(r1,r2)=>r1!==r2});
        this.state = {
            status:'init',
            listBg:[],
            isYesShow:0,
            intro:"",
            phone:"",
            account:"",
            compname:"",
            number:"",
        };


    }
    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
        if(this.state.intro){
            this.WordLimitTextArea.setContentArea(this.state.intro);
        }
    }

    selectItem =(data)=>{
        if(data){
            //this.openView("JoinDetailList",{item:data});
            Toast.show("联系客服", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }

    }

    load = () => {
        if(api.d.user && api.d.user.merchantCode){
            this.setState({status: 'loading'});
            //api.logisticstemplatepage(1,api.d.user.merchantCode, this.codeSuccess, this.loadError);
            this.setState({status:'content',isRefreshing:false});
        }
    };
    //图片关联
    check = (src) => {
        var des = [];
        for(var i = 0; i < src.length; i ++){
            if(src[i]) {
                des.push(src[i]);
            }
            if(des && des.length >= 9){
                break;
            }
        }
        return des;
    };
    //图片关联
    editSaves = (key, data, index) => {
        var src = this.src;
        var length = this.listOtherSize;
        if (index == 0) {
            src =  this.srcBg;
            length = this.listBgSize;
        }else if (index == 1) {
            src = this.srcEnv;
        }else if (index == 2) {
            src = this.srcOther;
        }

        if(key != -1){
            src = [];
        }
        for(var i = 0; i < data.length; i ++){
            if(data[i]) {
                src.push(data[i]);
            }
            if(src && src.length >= length){
                break;
            }
        }
        if (index == 0) {
            this.isEdit = true;
            this.setState({listBg:this.check(src)});
        }
    };
    //图片关联
    editSave = (key, data, index) => {
        var src = this.src;
        if (index == 0) {
            src =  this.srcBg;
        }else if (index == 1) {
            src = this.srcEnv;
        }else if (index == 2) {
            src = this.srcOther;
        }

        if(key == -1){
            src.push(data);
        } else {
            src[key] = data;
        }

        if (index == 0) {
            this.isEdit = true;
            this.setState({listBg:this.check(src)});
        }
    };
    getListViewSource = (list, length, index) => {
        var list = list;
        let src = [];
        var ll = [];
        if(list&&list.length>0)
        {
            for(var i = 0; i < list.length ; i++){
                var url = list[i].trim();
                if (url.length > 0) {
                    var uri = api.toUrl(url);
                    src.push(url);
                    ll.push({index: ll.length, url: list[i], source: {uri: uri}});
                }
                if(ll.length >= length){
                    break;
                }
            }
        }

        if(list.length < length){
            ll.push({index:-1, uri:null, source:null});
        }


        let lls = this.ds.cloneWithRows(ll);
        return lls;
    }
    //选择发票类型
    onSelect(index, value)
    {
        if(index==0)
        {

            Toast.show(index+""+value, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }else{
            Toast.show(index+""+value, {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }

    }

    //提交
    submit()
    {
        Toast.show("提交成功", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }
    renderContentView = () => {
        var bgLls = this.getListViewSource(this.state.listBg, 3, 0);
        return (
             <View style={styles.container}>
                 <ScrollView style={[{backgroundColor:'#ffffff'}]}>

                     <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}}>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>发票类型</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextView style={styles.fontDeepMid12}>电子发票</TextView>
                             </View>
                         </View>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>抬头类型</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <RadioGroup style={[styles.line,styles.middle]} onSelect = {(index, value) => this.onSelect(index, value)} selectedIndex={0}>
                                     <RadioButton value={'个人或事业单位'}>
                                         <TextView>个人或事业单位</TextView>
                                     </RadioButton>
                                     <RadioButton value={'企业'} >
                                         <TextView>企业</TextView>
                                     </RadioButton>
                                 </RadioGroup>
                             </View>
                         </View>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>发票抬头</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextInput
                                     placeholder="请输入抬头名称" placeholderTextColor={"#a0a0a0"} underlineColor='#32323200'
                                     onChangeText={ (text) => {  this.setState({number:text}); } }
                                     style={[{flex:1, fontSize: 14, color:'#323232',textAlign:'right'}]}
                                     maxLength={16}
                                     value={this.state.number}
                                 />
                             </View>
                         </View>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>税号</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextInput
                                     placeholder="请输入税号" placeholderTextColor={"#a0a0a0"} underlineColor='#32323200'
                                     onChangeText={ (text) => {  this.setState({account:text}); } }
                                     style={[{flex:1, fontSize: 14, color:'#323232', textAlign:'right'}]}
                                     maxLength={15}
                                     value={this.state.account}
                                 />
                             </View>
                         </View>
                     </View>

                     <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)} key={"line2"}/>
                     <View style={{paddingLeft:Display.w1(15),paddingRight:Display.w1(15),paddingBottom:Display.w1(10)}}>
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>电话号码</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextInput onChangeText={(content) => {
                                     var re = /^[0-9]*$/;
                                     if(re.test(content)){
                                         this.setState({phone: content});
                                     }
                                 }}
                                            keyboardType="numeric"
                                            placeholder="请输入手机号(选填),便于我们与您联系噢" underlineColor='#32323200'
                                            placeholderTextColor={"#a0a0a0"}
                                            maxLength={11}
                                            style={[{ flex: 1,
                                                height: 40,
                                                fontSize: 14,
                                                color:'#a0a0a0',textAlign:'right'}]}
                                            value={this.state.phone}
                                 />
                             </View>
                         </View>

                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>开户行</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextInput
                                     placeholder="请输入开户行名字" placeholderTextColor={"#a0a0a0"} underlineColor='#32323200'
                                     onChangeText={ (text) => {  this.setState({compname:text}); } }
                                     style={[{flex:1, fontSize: 14, color:'#323232',textAlign:'right'}]}
                                     maxLength={30}
                                     value={this.state.compname}
                                 />
                             </View>
                         </View>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                         <View style={[styles.line,styles.middle,styles.height50]}>
                             <View  style={[styles.line,{width:"30%"}]}>
                                 <TextView style={styles.fontDeepMid16}>银行账号</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"70%"}]}>
                                 <TextInput
                                     placeholder="请输入银行账号" placeholderTextColor={"#a0a0a0"} underlineColor='#32323200'
                                     onChangeText={ (text) => {  this.setState({number:text}); } }
                                     style={[{flex:1, fontSize: 14, color:'#323232',textAlign:'right'}]}
                                     maxLength={16}
                                     value={this.state.number}
                                 />
                             </View>
                         </View>
                         <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1)}} />
                     </View>

                     <View style={[styles.centerView,styles.padding16]}>
                         <ButtonSubmit label="提交" onPress={press.onPress(() => {  this.submit()})}/>
                         <TextView style={[styles.fontNomal10,styles.centerView]}>*申请成功的7个工作日之后可以在客服中心-发票服务中查看</TextView>
                     </View>
                 </ScrollView>

            </View>
        );
    };

    render(){
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="申请开发票"/>
                <MultiView status={true} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        )
    }
}
export default InvoiceAdd;