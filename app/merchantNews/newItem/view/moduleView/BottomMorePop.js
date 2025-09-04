import React, {Component} from 'react';
import PropTypes from 'prop-types';

import NavView from "../../../../core/NavView";
import {TouchableOpacity, DeviceEventEmitter, View} from "react-native";

import press from "../../../../core/press";
import styles from "../../../../core/styles";
import api from "../../../../core/api";
import Display from "../../../../core/Display";
import TextView from "../../../../component/TextView";

import Toast from "react-native-root-toast";
import Comlpaints from "../../../Comlpaints";
import {addToMyCollect, cancelCollect} from "../../../../pages/myFavorite/assets/apis";
import util from "../../../../core/util";

//更多按钮弹框
class BottomMorePop extends NavView{

    constructor(props) {
        super(props);

        this.state={
            bShowPop:false,
            isFavorite:false,
            status:'content',
            addCollectParams: {
                contentCode: this.props.data && this.props.data.merchantCode ? this.props.data.merchantCode : null,
                type: 'company'
            },
        }
    }

    static defaultProps = {
        data:null,
        permissionData:null,
        onPressShowMore:null,
        onPressDel:null,
        onPressEdit:null,
        isMine:false,
    };

    props : {
        data:any,
        permissionData:any,
        onPressShowMore:PropTypes.func,
        onPressDel:PropTypes.func,
        onPressEdit:PropTypes.func,
        isMine:PropTypes.bool,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    IsShow = () => {
        return this.state.bShowPop;
    }

    infoSuccess = (status, resultCode, message, data) => {
        if(data){
            if(data >= 1){
                this.setState({isFavorite:true, bShowPop:true, status:'content'});
            } else {
                this.setState({isFavorite:false, bShowPop:true, status:'content'});
            }
        }else{
            this.setState({isFavorite:false, bShowPop:true, status:'content'});
        }
    };

    infoError = (status, resultCode, message, data) => {
        this.setState({bShowPop:true, status:'content'});
    };

    show = () => {
        if (!this.state.bShowPop) {
            //获取企业是否收藏
            if (this.props.data && this.props.data.merchantCode && this.state.status == 'content') {
                this.setState({status:'loading'});
                api.storeFavoritesCount(this.props.data.merchantCode, this.infoSuccess, this.infoError);
                if (this.props.onPressShowMore) {
                    this.props.onPressShowMore();
                }
            }
        }else {
            this.setState({bShowPop:false});
        }
    }

    close = () => {
        this.setState({bShowPop:false});
    }

    btnFavorite = () => {
        let focus = !this.state.isFavorite;
        if (focus) {
            this.apiAddToMyCollect();
        }else {
            this.cancelCollection();
        }
        this.show();
    }

    btnShowClerk = () => {
        if (this.props.data) {
            this.show();
            if (this.props.data && this.props.data.syncId) {
                Toast.show('分店无法操作总店同步发布的动态', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                return;
            }

            if (this.props.data.clerk == 1) {
                let params = {id:this.props.data.id};
                if (this.props.permissionData) {
                    params.merchantCode = this.props.permissionData.code;
                }
                api.bizUserMerchantNewClerkCancel(params,
                    (status, resultCode, message, data) => {
                        DeviceEventEmitter.emit('merchantNewReLoad');
                        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                    },
                    (status, resultCode, message, data) => {
                        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                    }
                );
            }else {
                if (this.props.data.status == -1) {
                    Toast.show('此条动态审核不通过，无法展示', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                    return;
                }
                let params = {id:this.props.data.id};
                if (this.props.permissionData) {
                    params.merchantCode = this.props.permissionData.code;
                }
                api.bizUserMerchantNewClerk(params,
                    (status, resultCode, message, data) => {
                        DeviceEventEmitter.emit('merchantNewReLoad');
                        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                    },
                    (status, resultCode, message, data) => {
                        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
                    }
                );
            }
        }
    }

    apiAddToMyCollect = () => {
        const {addCollectParams, isFavorite} = this.state
        // if (!isFavorite) {
        //     addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
        //         this.setState({isFavorite: true})
        //         Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        //     })
        // }else {
        //     Toast.show('已收藏', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        // }
        addToMyCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFavorite: true})
            Toast.show('收藏成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    cancelCollection = () => {
        const { addCollectParams } = this.state
        cancelCollect(addCollectParams, (status, resultCode, message, data) => {
            this.setState({isFavorite: false})
            Toast.show('取消成功', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM})
        })
    }

    btnComplaints = () => {
        if (this.props.data && this.props.data.merchant) {
            this.openView('Comlpaints', {code:this.props.data.merchant.code,complaintType:'dynamic'});
        }
        this.show();
    }

    btnEdit = () => {
        if (this.props.onPressEdit) {
            this.props.onPressEdit();
        }
    }

    btnDel = () => {
        if (this.props.onPressDel) {
            this.props.onPressDel();
        }
    }

    getButtomView = (onPressFun, text) => {
        return (
            <TouchableOpacity style={[styles.centerView, styles.flex, {height:Display.w1(48)}]}
                              onPress={press.onPress(()=>{
                                  this.show();
                                  if (onPressFun) {
                                      onPressFun();
                                  }
                              })}
            >
                <TextView style={{fontSize:14, color:'#37424D'}}>{text}</TextView>
            </TouchableOpacity>
        );
    }

    getPopView = () => {
        if (!this.props.data) {
            return null;
        }
        let bShowDelBtn = false;
        //当前页面是管理页时才显示删除
        let scenes = api.d.scenes;
        if(scenes && scenes.length>0) {
            if (scenes[scenes.length - 1].route.routeName == "MerchantNewsManager" || scenes[scenes.length - 1].route.routeName == "GuideRealEstate") {
                bShowDelBtn = true;
            }
        }
        var buttonArr = [];
        const hid365 = util.checkIsShowEnter(this.props.data.merchant);
        if (!this.props.isMine) {
            let favorite = this.state.isFavorite;
            var text = favorite ? ' 取消收藏' : '收藏企业';
            if(hid365){
                buttonArr.push(
                    <View key={'key'+buttonArr.length}>
                        {
                            this.getButtomView(this.btnFavorite, text)
                        }
                    </View>
                );
                buttonArr.push(
                    <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                );
            }

            buttonArr.push(
                <View key={'key'+buttonArr.length}>
                    {
                        this.getButtomView(this.btnComplaints, '投诉')
                    }
                </View>
            );
        }else {
            let textClerk = this.props.data.clerk ? '取消展示' : '名片展示';
            if (!(this.props.data.status == -1 && !this.props.data.clerk)) {
                //审核失败不显示名片展示，工单提的需求，worktile任务编号1110，
                buttonArr.push(
                    <View key={'key'+buttonArr.length}>
                        {
                            this.getButtomView(this.btnShowClerk, textClerk)
                        }
                    </View>
                );
            }
            if (bShowDelBtn) {
                buttonArr.push(
                    <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                );
                buttonArr.push(
                    <View key={'key'+buttonArr.length}>
                        {
                            this.getButtomView(this.btnEdit, '编辑')
                        }
                    </View>
                );
                buttonArr.push(
                    <View key={'key'+buttonArr.length} style={{height:1, backgroundColor:'#eee', marginLeft:Display.w1(7), marginRight:Display.w1(7)}}/>
                );
                buttonArr.push(
                    <View key={'key'+buttonArr.length}>
                        {
                            this.getButtomView(this.btnDel, '删除')
                        }
                    </View>
                );
            }
        }

        return (
            <View style={[styles.absolute, {right:Display.w1(16), bottom:Display.w1(28), padding:Display.w1(5)}]}>
                <View style={[{width:Display.w1(130), borderRadius:12, backgroundColor:'#fff',
                    shadowColor: "#000000",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 1,
                    shadowRadius: 3,
                    elevation: 4,
                }]}>
                    {
                        buttonArr
                    }
                </View>
            </View>
        );
    }

    render() {
        let favorite = this.state.isFavorite;
        if(this.props.data == null || this.props.data == undefined){
            return <View/>;
        }

        if (this.state.bShowPop) {
            return (this.getPopView())
        }else {
            return <View/>;
        }
    }

}

export default BottomMorePop;
