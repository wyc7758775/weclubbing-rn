/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Platform, DeviceEventEmitter} from "react-native";
import Toast from "react-native-root-toast";
import press from "../core/press";
import styles from "../core/styles";
import api from "../core/api";
import util from "../core/util";
import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";

//使用仓储(货源)item
class UseFreightItem extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            bShowMore:false,
            data:this.props.data ? this.props.data : null,
        };
    }

    static defaultProps = {
        data:null,
        itemType:'list', //list, mgr
        onPressDel:null,
        onPressShowMore:null,
        onPressEdit:null,
        onPressStatus:null,
        onPressSelectEdit:null,
        bIsEdit:false,
        slected:false,
        merchantData:null,
        permissionCode:null,
    };

    props : {
        data:any,
        itemType:PropTypes.string,
        onPressDel:PropTypes.func,
        onPressShowMore:PropTypes.func,
        onPressEdit:PropTypes.func,
        onPressStatus:PropTypes.func,
        onPressSelectEdit:PropTypes.func,
        bIsEdit:PropTypes.bool,
        slected:PropTypes.bool,
        merchantData:any,
        permissionCode:PropTypes.string,
    };

    shouldComponentUpdate(nextProps, nextState) {
        if (nextProps.bIsEdit) {
            this.state.bShowMore = false;
        }
        return true;
    }

    openDetail = () => {
        if (this.state.data && this.state.data.sourceType == 'self_sell') {
            Toast.show("该商品无法查看相关货源详情", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        }else {
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'GroupGoodsDetail', options:{data:this.state.data, permissionCode:this.props.permissionCode}});
        }
        this.hideShowMore();
    }

    hideShowMore = () => {
        this.setState({bShowMore:false});
    }


    btnDel = () => {
        if (this.props.onPressDel && this.state.data) {
            this.props.onPressDel(this.state.data.code);
            this.setState({bShowMore:false});
        }
    }

    btnRelevantSales =()=>{
        if (this.state.data) {
            var data = this.state.data;
            data.permissionCode = this.props.permissionCode;
            DeviceEventEmitter.emit('NavView',{func:'navigate', name:'MerchantsChannelRelevantOnSale', options:{data:this.state.data}});
        }
        this.hideShowMore();
    }


    btnEditProduct = () => {
        if (this.props.onPressEdit) {
            this.props.onPressEdit(this.props.data);
        }
        this.hideShowMore();
    }


    btnStatus = () => {
        if (this.props.onPressStatus && this.state.data) {
            var status = (this.state.data.status == 2 || this.state.data.status == 4) ? 1 : 2;
            this.props.onPressStatus(this.state.data.code, status);
        }
        this.hideShowMore();
    };


    btnSlectedEdit = () =>{
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
    }

    getButtomView = () => {
        var buttomView = null;
        buttomView = <View style={[styles.line, styles.middle, styles.right]}>
            <TouchableOpacity onPress={press.onPress(this.btnRelevantSales)} style={[styles.centerView,{width:Display.w1(80),height:Display.w1(30),borderRadius:4,borderWidth:1,borderColor:'#a0a0a0',marginRight:Display.w1(15)}]}>
                <TextView style={{fontSize:12, color:'#a0a0a0'}}>查看关联在售</TextView>
            </TouchableOpacity>
        </View>


        return (
            <View style={{marginTop:Display.w1(15), marginBottom:Display.w1(15)}}>
                {
                    buttomView
                }
            </View>
        );
    }

    render() {
        var data = this.state.data;
        if (!data) {
            return null;
        }

        var expressName = "默认包邮";
        if(data.orderLogisticsTemple && data.orderLogisticsTemple.name){
            expressName = data.orderLogisticsTemple.name;
        }

        var strStatusOp = "";
        if (data.status == 1) {
            strStatusOp = "下架";
        }else if (data.status == 2) {
            strStatusOp = "上架";
        }else if (data.status == 4) {
            strStatusOp = "上架";
        }

        //审核状态
        var currentAuditProductSub = data.currentAuditProductSub;

        var statusStr = "";
        var auditReasonName = '';
        if (data.status == 1) {
        }else if (data.status == 2) {
            statusStr = "已下架";
        }else if (data.status === 3) {
            statusStr = "已结束";
        }else if (data.status == 4) {
            statusStr = "被下架";
            if (currentAuditProductSub) {
                auditReasonName = currentAuditProductSub.reasonName;
            }
        }

        var stockTotalNum = 0;
        var minPrice = 0;
        var maxPrice = 0;
        if (data.skus && data.skus.length > 0) {
            minPrice = data.skus[0].price;
            maxPrice = data.skus[0].price;

            for (var i = 0; i < data.skus.length; i++) {
                stockTotalNum += data.skus[i].stock;
                if (data.skus[i].price < minPrice) {
                    minPrice = data.skus[i].price;
                }
                if (data.skus[i].price > maxPrice) {
                    maxPrice = data.skus[i].price;
                }
            }
        }else {
            stockTotalNum = data.stock;
            minPrice = data.price;
            maxPrice = data.price;
        }

        var stringPrice = util.fen2yuan(minPrice, true);
        if (minPrice !== maxPrice) {
            stringPrice += ' - ' + util.fen2yuan(maxPrice, true);
        }

        var stringEndTime = util.format(data.endTime, "YYYY年MM月DD日 HH:mm");

        var imageArr = [];
        var fileArrJson = null;
        try{
            if(data.fileJson && data.fileJson.length > 0){
                fileArrJson = JSON.parse(data.fileJson);
            }
        }catch (e) {

        }

        var fileArr = fileArrJson && fileArrJson.illustration ? fileArrJson.illustration : [];
        for (var i = 0; i < fileArr.length; i++) {
            if (util.isImage(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }else if (util.isVideo(fileArr[i])) {
                imageArr.push(fileArr[i]);
            }
        }

        var imageArrView = [];

        var fileArrLength = fileArr.length <= 3 ? imageArr.length : 3;
        for (var i = 0; i < fileArrLength; i++) {
            var marginL =  i > 0 ? Display.w1(12) : 0;
            imageArrView.push(<View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}}>
                {
                    util.isVideo(imageArr[i]) ?
                        <View>
                            <ImageCache width={Display.w1(100)} height={Display.w1(90)} source={util.videoShotImg(imageArr[i])} borderRadius={4}/>
                            <View style={[styles.center,styles.middle,styles.absolute,{width:Display.w1(100), height:Display.w1(90)}]}>
                                <Image style={{width:Display.w1(30),height:Display.w1(30)}} source={require("../img/merchant/videoDefault.png")}></Image>
                            </View>
                        </View>
                        :
                        <ImageCache width={Display.w1(100)} height={Display.w1(90)} source={api.toSource(imageArr[i])} borderRadius={4}/>
                }
                {
                    statusStr.length > 0 ?
                        <View style={[styles.absolute, styles.centerView,{width:'100%', height:'100%', top:0, borderRadius:4, backgroundColor:'#90909070'}]}>
                            <TextView style={{fontSize:16, color:'#ffffff', fontWeight:'600'}}>{statusStr}</TextView>
                        </View>
                        :
                        <View key={i} style={{marginLeft:marginL, width:Display.w1(100), height:Display.w1(90)}}/>
                }
            </View>);
        }
        return(
            <View style={[styles.line, styles.middle, {marginTop:Display.w1(15)}]}>
                {
                    this.props.bIsEdit ?
                        <TouchableOpacity style={[styles.centerView, {width:Display.w1(40)}]} onPress={press.onPress(this.btnSlectedEdit)}>
                            {
                                this.props.slected ?
                                    <Image source={require('../img/icon/select.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                                    :
                                    <Image source={require('../img/merchant/dotUnselect.png')} style={{resizeMode:'contain',width:Display.w1(18),height:Display.w1(18)}}></Image>
                            }
                        </TouchableOpacity>
                        :
                        <View style={{width:Display.w1(15)}}/>
                }
                <TouchableOpacity style={[{width:Display.w1(345), backgroundColor:'#ffffff', paddingLeft:Display.w1(10), paddingRight:Display.w1(10), borderRadius:6}]}
                                  activeOpacity={1} onPress={press.onPress(this.openDetail)}
                >
                    <View style={[styles.line, {marginTop:Display.w1(10)}]}>
                        {
                            imageArrView
                        }
                    </View>
                    {
                        auditReasonName && auditReasonName.length > 0 ?
                            <TextView style={{fontSize:10, color:'#fb5c56', marginTop:Display.w1(5)}}>下架原因：{auditReasonName}</TextView>
                            :null
                    }
                    {/*<View style={[styles.line, styles.middle, {marginTop:Display.w1(10)}]}>*/}
                    {/*<TextView style={{fontSize:18, color:'#ea333f'}}>{'¥ '+ stringPrice}</TextView>*/}
                    {/*</View>*/}
                    <TextView style={{fontSize:14, color:'#323232',marginTop:Display.w1(10), width:Display.w1(322)}} ellipsizeMode={"tail"} numberOfLines={1}>{data.name}</TextView>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(8)}]}>
                        <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{'库存数：'+stockTotalNum}</TextView>
                        <View style={styles.flex}/>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>{'已关联在售商品：'+data.onshelfNum}</TextView>
                    </View>
                    <View style={[{marginTop:Display.w1(8)}]}>
                        <TextView style={{fontSize:12, color:'#a0a0a0'}}>运费模板：{expressName}</TextView>
                    </View>
                    <View style={{height:Display.w1(10)}}/>
                    {
                        !this.props.bIsEdit ?
                            <View>
                                <View style={{width:Display.w1(325), height:1, backgroundColor:'#eee'}}/>
                                {
                                    this.getButtomView()
                                }
                            </View>
                            :null
                    }
                    {
                        this.state.bShowMore && !this.props.bIsEdit ?
                            <View style={[styles.absolute, {right:0, bottom:Display.w1(50), padding:5}]}>
                                <View style={[{width:Display.w1(75), height:Display.w1(105), borderRadius:3, backgroundColor:'#a0a0a0',
                                    shadowColor: "#000000",
                                    shadowOffset: { width: 0, height: 0 },
                                    shadowOpacity: 1,
                                    shadowRadius: 3,
                                    elevation: 4,
                                }]}>
                                    <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                      onPress={press.onPress(this.btnEditProduct)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>仓储编辑</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                      onPress={press.onPress(this.btnStatus)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>{strStatusOp}</TextView>
                                    </TouchableOpacity>
                                    <View style={{height:1, backgroundColor:'#fff', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                                    <TouchableOpacity style={[styles.centerView, styles.flex]}
                                                      onPress={press.onPress(this.btnDel)}
                                    >
                                        <TextView style={{fontSize:12, color:'#fff'}}>{'删除仓储'}</TextView>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            :null
                    }
                </TouchableOpacity>
            </View>
        );
    }

}

export default UseFreightItem;
