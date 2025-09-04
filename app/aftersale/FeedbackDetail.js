import React from 'react';
import NavView from "../core/NavView";
import press from "../core/press";
import {View, ListView, Image, RefreshControl, TouchableOpacity, Dimensions} from "react-native";
import styles from "../core/styles";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
import TitleBar from "../component/TitleBar";

import Display from "../core/Display";
import Divider from "../component/Divider";
import ScrollView from "../component/scrollview";
import api from "../core/api";
import Toast from "react-native-root-toast";
import util from "../core/util";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
/**
 * 反馈详情
 * author lhf
 * date 2019-12-10 15:23:50
 */
class FeedbackDetail extends NavView{
    //初始化定义
    constructor(props) {
        super(props);
        this.id = this.props.navigation.state.params.id?this.props.navigation.state.params.id:"";
        this.state = {
            status:'init',
            id:this.id,
            detaildata:[],
            checkbox:false,
            isYesShow:false,
            isNoShow:false,
        };

    }
    componentDidMount() {
        this.load();
    }

    componentWillUnmount() {
    }

    selectItem =(data)=>{
        if(data){
            //this.openView("JoinDetailList",{item:data});
            Toast.show("联系客服", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        }

    }

    load = () => {
        if(api.d.user && this.state.id!=""){
            this.setState({status: 'loading'});
            var  params={};
            params.id=this.state.id;
            api.get_back_byid(params, this.loadSuccess, this.loadError);
        }
    };
    //获取数据成功
    loadSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        if (data) {
            this.setState({detaildata:data});
            if(data.result==1){
                this.setState({isYesShow:true,isNoShow:false})
            }else if(data.result==2){
                this.setState({isYesShow:false,isNoShow:true})
            }
        }

    };
    //获取失败
    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show('暂无数据！', {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    };
    onck = (isChecked) => {
        if(isChecked){
            this.setState({isYesShow:false,isNoShow:true})
        }else{
            this.setState({isYesShow:true,isNoShow:false})
        }
        var  params=[];
        params.id=this.state.id;
        params.result=isChecked?2:1;
        api.get_back_result(params,null,null);
    };

    renderContentView = () => {
        if(this.state.detaildata==null||this.state.detaildata==undefined){return}
        var feedTypeId=this.state.detaildata.feedTypeId;
        var createTime=util.timeChangeDateNotZi(this.state.detaildata.createTime);
        var content=this.state.detaildata.content!=null?this.state.detaildata.content:"";
        var phone=this.state.detaildata.phone!=null?this.state.detaildata.phone:"";
        var companyName=this.state.detaildata.companyName!=null?this.state.detaildata.companyName:"";
        var promoterCode=this.state.detaildata.promoterCode!=null?this.state.detaildata.promoterCode:"";
        var replyContent=this.state.detaildata.replyContent!=null?this.state.detaildata.replyContent:"";
        var typeName=this.state.detaildata.typeName;

        var url=[];
        var picView=[];
        if(this.state.detaildata.url!=null){
            url=JSON.parse(this.state.detaildata.url);
            if(url!=null&&url.length>0){
                for(var i=0;i<url.length;i++){
                    var urlitem=url[i];
                    picView.push(<Image style={{width:Display.w1(60), height:Display.w1(60),marginLeft:Display.w1(15)}} source={api.toSource(urlitem)} key={"key"+i}/>)
                }

            }
        }

        return (
             <View style={styles.container}>
                 <ScrollView style={[{backgroundColor: '#ffffff'}]} showsVerticalScrollIndicator={false}>

                     <View style={[styles.container,{padding:Display.w1(15)}]}>
                         <TextView style={styles.fontDeep16}>已经反馈类型</TextView>
                         <View style={[styles.centerView,{height:Display.w1(28),marginTop:Display.w1(15),borderRadius:4,backgroundColor:"#2fb0fb"}]} >
                             <TextView style={[styles.fontWhiteTitle14,styles.centerView]}>{typeName}</TextView>
                         </View>
                         <View style={styles.flex}/>
                     </View>

                     <View style={[styles.container,{margin:Display.w1(15)}]}>
                         <TextView style={styles.fontDeep16}>问题反馈内容</TextView>
                         <View style={[styles.container,{marginTop:Display.w1(10)}]}>
                            <TextView style={[styles.fontDeep14,{lineHeight:Display.w1(18)}]}>{content}</TextView>
                         </View>
                     </View>

                     <View style={[styles.line,{marginTop:Display.w1(15),marginBottom:Display.w1(15)}]}>
                         {
                             picView
                         }
                     </View>

                     <View style = {{backgroundColor :"#E5E5E5",height:Display.w1(1),marginLeft:Display.w1(15),marginRight:Display.w1(15)}} />
                     <View style={{paddingLeft:Display.w1(15),paddingTop:Display.w1(10),paddingRight:Display.w1(15),paddingBottom:Display.w1(10)}}>
                         <View style={[styles.line]}>
                             <View  style={[styles.line,{width:"50%"}]}>
                                 <TextView style={styles.fontDeep12}>手机号码</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"50%"}]}>
                                 <TextView style={styles.fontDeep12}>{phone}</TextView>
                             </View>
                         </View>

                         <View style={[styles.line]}>
                             <View  style={[styles.line,{width:"50%"}]}>
                                 <TextView style={styles.fontDeep12}>问题企业名称</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"50%"}]}>
                                 <TextView style={styles.fontDeep12}>{companyName}</TextView>
                             </View>
                         </View>
                         <View style={[styles.line]}>
                             <View  style={[styles.line,{width:"50%"}]}>
                                 <TextView style={styles.fontDeep12}>问题邀请码</TextView>
                             </View>
                             <View  style={[styles.line,styles.right,{width:"50%"}]}>
                                 <TextView style={styles.fontDeep12}>{promoterCode}</TextView>
                             </View>
                         </View>
                     </View>
                     {
                        replyContent!=""? <View>
                             <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)}/>
                             <View style={{margin:Display.w1(15)}}>
                                 <View style={styles.line}>
                                     <View style={[styles.top,styles.editLine, styles.center,{borderRadius:Display.w1(3),borderStyle: "solid", borderWidth: 1, borderColor: "#ffffff",overflow:'hidden',width:Display.w1(36),height:Display.w1(36)}]}>
                                         <Image style={{width:Display.w1(36), height:Display.w1(36)}} source={require('../img/aftersale/bg.png')}/>
                                     </View>
                                     <View style={[styles.container,{marginLeft:Display.w1(10)}]}>
                                         <TextView style={[styles.fontBlueMin14]}>客服</TextView>
                                         <TextView style={[styles.fontNomal10]}>{createTime}</TextView>
                                         <TextView style={[styles.fontDeepMid12,{lineHeight:Display.w1(18)}]}>{replyContent}</TextView>
                                     </View>
                                 </View>
                             </View>
                         </View>:
                         <View>
                            <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)}/>
                            <View style={{margin:Display.w1(15)}}>
                                <TextView style={[styles.fontBlueMin14]}>客服暂未回复</TextView>
                            </View>
                         </View>
                     }
                     {
                         replyContent!=""? <View>
                             <Divider backgroundColor ={"#E5E5E5"} height={Display.w1(10)} key={"line3"}/>
                             <View style={[styles.line,styles.centerView,{height:Display.w1(41),paddingBottom:Display.w1(10),paddingTop:Display.w1(10),paddingLeft:Display.w1(15),paddingRight:Display.w1(15)}]}>
                                 <TextView style = {{backgroundColor :"#E5E5E5",height:Display.w1(2),width:Display.w1(80)}} />
                                 <TextView style={[styles.fontNomal14,styles.centerView,{marginLeft:Display.w1(15),marginRight:Display.w1(15)}]}>客服的回答是否解决了您遇到的问题</TextView>
                                 <TextView style = {{backgroundColor :"#E5E5E5",height:Display.w1(2),width:Display.w1(80)}} />
                             </View>
                             <View style={[styles.line,styles.flex,{height:Display.w1(44),marginBottom:Display.w1(30),marginTop:Display.w1(10)}]}>
                                 <TouchableOpacity onPress={press.onPress(() =>{this.onck(false)})}>
                                 <View style={[styles.centerView,{width:screenW/2,height:Display.w1(44)}]}>
                                     <TextView style={[styles.fontSize14,this.state.isYesShow?styles.fontBlue:styles.nomalFontColor,styles.centerView,{marginLeft:Display.w1(30)}]}>解决了</TextView>
                                     <Image style={[styles.absolute, {height: Display.w1(44), width: Display.w1(120)}]}
                                                source={this.state.isYesShow?require('../img/aftersale/yes_select.png'):require('../img/aftersale/yes.png')}/>
                                 </View>
                                 </TouchableOpacity>
                                 <TouchableOpacity onPress={press.onPress(() =>{this.onck(true)})}>
                                 <View style={[styles.centerView,{width:screenW/2,height:Display.w1(44)}]}>
                                     <TextView style={[styles.fontSize14,styles.nomalFontColor,styles.centerView,{marginLeft:Display.w1(30)}]}>没解决</TextView>
                                     <Image style={[styles.absolute,{ height: Display.w1(44), width: Display.w1(120)}]}
                                            source={this.state.isNoShow?require('../img/aftersale/no_select.png'):require('../img/aftersale/no.png')}/>
                                 </View>
                             </TouchableOpacity>
                             </View>
                         </View>:null
                     }
                 </ScrollView>
            </View>
        );
    };

    render(){
        return(
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView="反馈详情"/>
                <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
            </View>
        )
    }
}
export default FeedbackDetail;