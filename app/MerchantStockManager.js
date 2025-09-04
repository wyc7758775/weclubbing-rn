'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, RefreshControl, TouchableOpacity, DeviceEventEmitter, PixelRatio} from 'react-native';

import util from "./core/util";
import styles from "./core/styles";
import api from "./core/api";
import press from "./core/press";
import NavView from './core/NavView';

import MultiView from "./component/multiview";
import TitleBar from "./component/TitleBar";
import TextInput from "./component/textinput";
import Toast from "react-native-root-toast";
import Divider from "./component/Divider";
import TextView from "./component/TextView";
import ShapeAdd from "./component/ShapeAdd";
import ShapeSub from "./component/ShapeSub";
import ScrollView from "./component/scrollview";
import Display from "./core/Display";
class MerchantStockManager extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            status:'content',
            list:[],
            showDelete:false,
            name:'',
            count:'',
        };
        this.bScrollToEnd = false;
    }

    onContentSizeChange = () =>{
        if(this.scrollView && this.bScrollToEnd){
            this.scrollView.scrollToEnd();
            this.bScrollToEnd = false;
        }
    }
    componentDidMount() {
        this.load();
    }
    componentWillUnmount(){
    }

    load = () => {
        api.merchantStockList(this.MerchantStockListSuccess, this.MerchantStockListError);
    };

    MerchantStockListSuccess = (status, resultCode , message, data) => {
        if (data) {
            this.setState({list:data, status:'content'});
        }
    };

    MerchantStockListError = (status, resultCode, message, data) => {
        if (data) {
        }
    };

    btnAddItem = () => {
        if (this.state.name.length == 0) {
            Toast.show('请填写货物类型！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (this.state.count.length == 0) {
            Toast.show('请填写个数！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        var item = {name:this.state.name, count:this.state.count};
        var list = this.state.list;
        list.push(item);
        this.bScrollToEnd = true;
        this.setState({list:list, name:'', count:''});
    }

    btnSubItem = (index) => {
        var list = this.state.list;
        list.splice(index,1);
        this.setState({list:list});
    }

    btnRightView = () => {
        var status = 'content';
        if (this.state.showDelete) {
            var list = this.state.list;
            if (this.state.name.length > 0 && this.state.count.length) {
                var item = {name:this.state.name, count:this.state.count};
                list.push(item);
            }
            api.merchantStockSave(list, this.merchantStockSaveSuccess, this.merchantStockSaveError);
            status = 'loading'
        }
        this.setState({showDelete:!this.state.showDelete, status:status})
    }

    merchantStockSaveSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content', name:'', count:''});
        DeviceEventEmitter.emit('MerchantBillListInfo');
        Toast.show('保存成功！', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    };

    merchantStockSaveError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    };

    renderContentView = () => {
        let rightView = this.getPressView(this.state.showDelete ? "保存" : "编辑", this.btnRightView);
        var arr = [];
        for (var i = 0; i < this.state.list.length; i++) {
            var item = <View key={i}>
                <View style={[styles.line, styles.middle, {paddingLeft:Display.w1(15), paddingRight:Display.w1(15), height:Display.w1(45)}]}>
                    {
                        this.state.showDelete ?
                            <TouchableOpacity style={[styles.centerView, {width:Display.w1(20), height:Display.w1(20), backgroundColor: "#a0a0a0", borderRadius:10, marginRight:Display.w1(15)}]}
                                              onPress={press.onPress(this.btnSubItem, i)}
                            >
                                <ShapeSub width={Display.w1(12)} height={Display.w1(12)} strokeWidth={1} stroke={'#ffffff'}/>
                            </TouchableOpacity>
                            :null
                    }
                    <TextView style={{fontSize:18, color:'#323232'}}>{this.state.list[i].name}</TextView>
                    <View style={[styles.flex]}/>
                    <TextView style={{fontSize:18, color:'#323232'}}>{this.state.list[i].count}</TextView>
                </View>
                <Divider backgroundColor={'#eeeeee'}/>
            </View>
            arr.push(item);
        }

        return (
            <View style={[styles.container]}>
                <TitleBar leftView={this.getBackView()} titleView={'库存管理'} rightView={rightView}/>
                <ScrollView
                    onContentSizeChange={this.onContentSizeChange}
                    ref={(ref)=>{
                        this.scrollView = ref;
                    }}
                >
                    {
                        arr
                    }
                    {
                        this.state.showDelete ?
                            <View>
                                <View style={[styles.line, styles.middle, {height:Display.w1(45), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                                    <TouchableOpacity style={[styles.centerView, {width:Display.w1(20), height:Display.w1(20), backgroundColor: global_mainColor.mainColor, borderRadius:10, marginRight:Display.w1(15)}]}
                                                      onPress={press.onPress(this.btnAddItem)}
                                    >
                                        <ShapeAdd width={Display.w1(12)} height={Display.w1(12)} strokeWidth={1} stroke={'#ffffff'}/>
                                    </TouchableOpacity>
                                    <TextInput placeholder="货物类型" placeholderTextColor={"#a0a0a0"}
                                               onChangeText={ (text) => { this.setState({name:text}); } } value={this.state.name}
                                               style={[{flex:1, fontSize: 18, color:'#323232'}]}
                                    />
                                    <TextInput placeholder="填写个数" placeholderTextColor={"#a0a0a0"} value={this.state.count}
                                               onChangeText={ (text) => { this.setState({count:text}); } } keyboardType='numeric'
                                               style={[{textAlign:'right', width:Display.w1(120), fontSize: 18, color:'#323232'}]}
                                    />
                                </View>
                                <Divider backgroundColor={'#eeeeee'}/>
                            </View>
                            :null
                    }
                </ScrollView>
            </View>
        );
    };

    render() {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    }

}

export default MerchantStockManager;