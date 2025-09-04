/**
 *
 */
import React, {PureComponent} from 'react';
import PropTypes from 'prop-types';
import {Modal,View, TouchableOpacity,Image} from "react-native";

import press from '../core/press';
import styles from '../core/styles';
import Display from "../core/Display";
import TextView from "../component/TextView";
import Divider from "../component/Divider";
import api from "../core/api";
import ImageCache from "../component/ImageCache";
import util from "../core/util";
import Swiper from 'react-native-swiper';
import ThirdPartyPayItem from "../thirdpartypay/ThirdPartyPayItem";
import Toast from "react-native-root-toast";

class RedPaperComponent extends PureComponent<{}> {

    constructor(props) {
        super(props);
        this.state = {
            orientation:false,
            visible:false,
            bShow:this.props.bShow,
            list:[],
            selected:null,
            curOrt:'PORTRAIT',
        };
        //一次加载五页，8个一页，最多显示五页，因为不好做分页加载
        this.pageNum = 8;
        this.skip = 0;
        this.limit = 40;
    }

    static defaultProps = {
        merchantUserId:null,
        relationCode:null,
        setLoading:null,
        bankCardCallback:null,
        redEnvelopes:null,
    };

    props : {
        merchantUserId:PropTypes.number,
        relationCode:PropTypes.number,
        setLoading:PropTypes.func,
        redEnvelopes:PropTypes.func,
        bankCardCallback:PropTypes.func,
    };

    componentDidMount(){
        this.load();
    }

    componentWillUnmount(){

    }

    sendGift =()=>{
        if(this.state.selected){
            if(this.thirdPay && this.props.merchantUserId && this.props.relationCode){
                let params = {};
                params.num = 1;
                params.giftCode = this.state.selected;
                params.toUserId = this.props.merchantUserId;
                params.relationCode = this.props.relationCode;
                this.thirdPay.paySubmit('gift',params);
            }else{
                Toast.show("参数错误，请稍后再试!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            }
        }else{
            Toast.show("请选择红包后提交!", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }

    }

    load =()=>{
        api.getGiftList(this.skip,this.limit,this.giftSuccess,this.giftError)
    }

    loadMore =()=>{
        //api.getGiftList(this.skip*this.limit,this.limit,this.giftSuccess,this.giftError)
    }

    giftSuccess =(status, resultCode, message, data)=>{
        if(data){
            if(data.length>0){
                this.setState({list:data,selected:data[0].code});
            }
        }
    }

    giftError =(status, resultCode, message, data)=>{

    }

    checkOrderSuccess =(status, resultCode, message, data)=>{
        Toast.show("支付成功!", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
        if(this.props.setLoading){
            this.props.setLoading('content');
        }

    }

    checkOrderError =(status, resultCode, message, data)=>{
        if(this.props.setLoading){
            this.props.setLoading('content');
        }
        Toast.show("支付失败!", {duration: Toast.durations.SHORT, position: Toast.positions.CENTER});
    }

    gitfItem = (data) =>{
        if(!data){
            return null;
        }
        let d = data;
        //let source = d.icon ? api.toSource(d.icon):'';
        let price = d.price ? util.fen2yuan(d.price,true):'0';
        let selected = d.selected;
        let curRot = this.state.curOrt == 'PORTRAIT';
        return(
            <TouchableOpacity onPress={()=>{
                this.setState({selected:d.code});
            }} style={[styles.centerView,{margin:Display.w1(4),borderRadius:8,borderWidth:1,borderColor:selected ? "#ff6080":"#f4f4f400",width:Display.w1(80),height:Display.w1(80)}]}>
                <View>
                    <Image style={{width:Display.w1(54),height:Display.w1(56)}} source={require("../img/huanxinIM/redpaper/red_paper_a14.png")}></Image>
                    <View style={[styles.absolute,styles.centerView,{top:Display.w1(27.5),width:Display.w1(56)}]}>
                        <TextView style={[{fontSize:5,fontWeight:"800",color:'#af3a3b'}]}>{price}元</TextView>
                    </View>
                </View>
                <TextView style={{color:curRot ?"#637481":"#ffffff",fontSize:12}}>￥{price}</TextView>
            </TouchableOpacity>
        )
    }

    setVisible =(visible,landscape)=>{
        this.setState({visible:visible,curOrt:landscape});
    }

    render() {
        let giftPage = [];
        let num = Math.ceil(this.state.list.length / this.pageNum);
        for(let i = 0;i<num;i++){
            let id = i;
            //每8个礼物一个分页
            let giftArr = [];
            for(let j = id * this.pageNum;j < id * this.pageNum + this.pageNum && j < this.state.list.length;j++){
                let index = j;
                let item = this.state.list[index];
                if(this.state.selected && item.code == this.state.selected){
                    item.selected = true;
                }else{
                    item.selected = false;
                }
                giftArr.push(
                    <View key={"index"+index}>
                        {this.gitfItem(this.state.list[index])}
                    </View>
                )
            }
            giftPage.push(
                <View key={"gitfList"+id} style={[styles.line,{marginLeft:Display.w1(11.5),width:"100%",flexWrap:"wrap"}]}>
                    {giftArr}
                </View>
            )

        }

        let curRot = this.state.curOrt == 'PORTRAIT';


        return (
            <View>
                {
                    this.state.visible ?
                        <Modal
                            animationType="slide"
                            position={"fixed"}
                            transparent={true}
                            hardwareAccelerated={true}
                            visible={this.state.visible}
                            supportedOrientations={['portrait', 'landscape']}
                            onRequestClose={() => {
                                this.setState({visible:false});
                            }}

                        >
                            <TouchableOpacity activeOpacity={1} onPress={()=>{this.setState({visible:false})}} style={{flex:1}}></TouchableOpacity>
                            <View activeOpacity={1} style={[styles.absolute,{bottom:0,width:"100%",height:curRot ? Display.w1(308):Display.w1(190),borderTopLeftRadius: 6,borderTopRightRadius: 6,backgroundColor:curRot ?"#f4f4f4":"#000000a0"}]}>
                                <View style={[styles.line,styles.middle,{width:"100%",height:Display.w1(40),paddingRight:Display.w1(32)}]}>
                                    <TextView style={[{fontSize:12,color:curRot? "#a0a0a0":"#ffffff",marginLeft:Display.w1(16)}]}>红包</TextView>
                                    {
                                        !curRot?
                                            <View style={[styles.line,{marginRight:Display.w1(16)}]}>
                                                <View style={{flex:1}}></View>
                                                <TouchableOpacity onPress={this.sendGift} style={[styles.centerView,{borderRadius:8,backgroundColor:global_mainColor.mainColor,width:Display.w1(64),height:Display.w1(28)}]}>
                                                    <TextView style={[styles.fontWhite14]}>赠送</TextView>
                                                </TouchableOpacity>
                                            </View>:null
                                    }
                                </View>
                                <Divider backgroundColor={curRot ?"#eeeeee":"#a0a0a0"}></Divider>
                                <View style={[{flex:1}]}>
                                    <Swiper autoplay={false} showsPagination={false}
                                            loop={false}>
                                        {
                                            giftPage
                                        }
                                    </Swiper>
                                </View>
                                <Divider backgroundColor={curRot ?"#eeeeee":"#a0a0a0"}></Divider>
                                <View style={{marginLeft:Display.w1(15),marginRight:Display.w1(15),height:Display.w1(40)}}>
                                    <ThirdPartyPayItem ref={(ref)=>{this.thirdPay = ref;}}
                                                       routeName={"LivePalyRoomView"}
                                                       showIcon={false}
                                                       bankCardCallback={this.props.bankCardCallback}
                                                       successCallback={this.checkOrderSuccess}
                                                       errorCallback={this.checkOrderError}
                                                       setLoadStatus = {(status)=>{
                                                           if(this.props.setLoading){
                                                               this.props.setLoading(status);
                                                           }
                                                       }}
                                                       width={"100%"}
                                    />
                                </View>
                                {
                                    curRot?
                                        <View>
                                            <Divider backgroundColor={curRot ?"#eeeeee":"#a0a0a0"}></Divider>
                                            <View style={[styles.line,styles.middle,{width:"100%",height:Display.w1(44)}]}>
                                                <View style={{flex:1}}></View>
                                                <TouchableOpacity onPress={this.sendGift} style={[styles.centerView,{marginRight:Display.w1(16),borderRadius:8,backgroundColor:global_mainColor.mainColor,width:Display.w1(64),height:Display.w1(28)}]}>
                                                    <TextView style={[styles.fontWhite14]}>赠送</TextView>
                                                </TouchableOpacity>
                                            </View>
                                        </View>:null
                                }

                            </View>
                        </Modal>:null
                }
            </View>


        );
    }
}
export default RedPaperComponent;
