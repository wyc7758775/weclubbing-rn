"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {View, TouchableOpacity, Image, ScrollView, Dimensions, DeviceEventEmitter, Animated} from 'react-native';

import SortableGrid from 'react-native-sortable-grid'

import styles from "../core/styles";
import api from "../core/api";
import UserView from "../core/UserView";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";
import util from "../core/util";
import TitleBar from "../component/TitleBar";
import MultiView from "../component/multiview";
import Toast from "react-native-root-toast";
import TextView from "../component/TextView";
import ActionX from "../component/ActionX";
import TextInput from "../component/textinput";
import AlertInput from "../component/AlertInput";
import ModelAlert from "../component/ModelAlert";

const screenW = Dimensions.get('window').width;

//发布展示信息
class MerchantNewsTypeManager extends NavView {

    constructor(props) {
        super(props);

        //发布分类
        var typeData = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.typeData)
        {
            typeData = this.props.navigation.state.params.typeData;
        }

        //企业类型
        this.tagCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.tagCode)
        {
            this.tagCode = this.props.navigation.state.params.tagCode;
        }

        //权限
        this.permissionCode = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.permissionCode)
        {
            this.permissionCode = this.props.navigation.state.params.permissionCode;
        }

        this.selectTypeOnPress = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.selectTypeOnPress)
        {
            this.selectTypeOnPress = this.props.navigation.state.params.selectTypeOnPress;
        }

        this.state = {
            status:'content',
            bIsEdit:false,
            editTypeIndex:null,
            inputTypeName:'',
            typeDataArr:[],//所有分类
            typeDefDataArr:[],//默认分类
            typeCusDataArr:[],//自定义分类
        };

        this.newTypeRefs = {};
    }

    componentDidMount() {
        this.load();
    }

    componentWillUnmount(){
    }

    load = () =>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.setState({status:'loading'});
        if(this.permissionCode){
            api.bizUserMerchantNewTypeList(this.permissionCode, this.tagCode, this.loadSuccess, this.loadError);
        }else{
            api.bizUserMerchantNewTypeList(api.d.user.merchantCode, this.tagCode, this.loadSuccess, this.loadError);
        }

    }

    loadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var typeDefDataArr = [];
            var typeCusDataArr = [];
            for (var i = 0; i < data.length; i++) {
                if (data[i].sort >= 0) {
                    typeCusDataArr.push(data[i]);
                }else {
                    typeDefDataArr.push(data[i]);
                }
            }
            this.typeCusSortDataArr = typeCusDataArr;
            this.setState({typeDefDataArr:typeDefDataArr, typeCusDataArr:typeCusDataArr, typeDataArr:data}, ()=>{
                for (var i = 0; i < typeCusDataArr.length; i++) {
                    if (this.newTypeRefs[i]) {
                        this.newTypeRefs[i].setState({name:typeCusDataArr[i].typeName});
                    }
                }
            });
            if (typeCusDataArr.length == 0) {
                this.setState({bIsEdit:false});
            }
        }
        this.isRefreshing = false;
        this.setState({status:'content'});
    }

    loadError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
    }

    btnDel = (index) => {
        if (this.alertRef) {
            this.alertRef.show({description:'是否删除此分类，删除时已发布的该类型动态也会一同删除', onPressSure:()=>{ this.delType(index); }, sureText:'确定删除'});
        }
    }

    delType = (index) => {
        this.setState({status:'loading'});
        if (this.state.typeCusDataArr[index]) {
            var id = this.state.typeCusDataArr[index].id;
            var self = this;

            if(this.permissionCode){
                api.bizUserMerchantNewTypeDefDelPermission(id,this.permissionCode,
                    (status, resultCode, message, data) => {
                        self.typeDelSuccess(status, resultCode, message, id);
                    },
                    this.typeDelError);
            }else{
                api.bizUserMerchantNewTypeDefDel(id,
                    (status, resultCode, message, data) => {
                        self.typeDelSuccess(status, resultCode, message, id);
                    },
                    this.typeDelError);
            }

        }else {
            this.setState({status:'content'});
        }
    }

    typeDelSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit("merchantNewsTypeDel", data);
        Toast.show("删除成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }

    typeDelError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        this.load();
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    merchantExhibitionDefSaveSuccess = (status, resultCode, message, data) => {
        Toast.show("保存成功 ", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        DeviceEventEmitter.emit("merchantNewsTypeReload");
        this.saveReload();
    }

    merchantExhibitionDefSaveError = (status, resultCode, message, data) => {
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.saveReload();
    }

    saveReload = () =>{
        if (this.isRefreshing){
            return;
        }
        this.isRefreshing = true;
        this.setState({status:'loading'});
        if(this.permissionCode){
            api.bizUserMerchantNewTypeList(this.permissionCode, this.tagCode, this.saveReloadSuccess, this.saveReloadError);
        }else{
            api.bizUserMerchantNewTypeList(api.d.user.merchantCode, this.tagCode, this.saveReloadSuccess, this.saveReloadError);
        }
    }

    saveReloadSuccess = (status, resultCode, message, data) => {
        if (data) {
            var typeDefDataArr = [];
            var typeCusDataArr = [];
            for (var i = 0; i < data.length; i++) {
                if (data[i].sort >= 0) {
                    typeCusDataArr.push(data[i]);
                }else {
                    typeDefDataArr.push(data[i]);
                }
            }
            this.typeCusSortDataArr = typeCusDataArr;
            this.setState({typeDefDataArr:typeDefDataArr, typeCusDataArr:typeCusDataArr, typeDataArr:data});
        }
        this.isRefreshing = false;
        this.setState({status:'content', bIsEdit:false});
    }

    saveReloadError = (status, resultCode, message, data) => {
        this.setState({status:'content', bIsEdit:false});
    }

    btnSelectType = (data) => {
        var index = data.index;
        if (!data.bIsDef) {
            index = data.index + this.state.typeDefDataArr.length;
        }

        if (this.selectTypeOnPress) {
            this.selectTypeOnPress(this.state.typeDataArr, index);
            this.exitView();
        }
    }

    onDragRelease = (data) => {
        // var orderArr = data.itemOrder;
        // this.typeCusSortDataArr = [];
        // for (var i = 0; i < orderArr.length; i++) {
        //     var typeCusData = null;
        //
        //     for (var j = 0; j < this.state.typeCusDataArr.length; j++) {
        //         if (this.state.typeCusDataArr[j].id == orderArr[i].key) {
        //             typeCusData = this.state.typeCusDataArr[j];
        //             typeCusData.sort = i;
        //         }
        //     }
        //     this.typeCusSortDataArr.push(typeCusData);
        // }
    }

    onDragStart = (aa) => {
    }

    diffArr = (arr1, arr2) => {
        var bAlbumBgDiff = false;
        if (arr1 && arr2) {
            if (arr1.length != arr2.length) {
                bAlbumBgDiff = true;
            }else {
                for (var i = 0; i < arr2.length; i++) {
                    if (arr1[i].id != arr2[i].id) {
                        bAlbumBgDiff = true;
                        break;
                    }
                }
            }
        }else if ((arr1 && arr1.length) || (arr2 && arr2.length)) {
            bAlbumBgDiff = true;
        }
        return bAlbumBgDiff;
    }

    btnSaveOrder = () => {
        if (this.sortableGrid) {
            var orderArr = this.sortableGrid.itemOrder;
            if (!orderArr) {
                return;
            }

            orderArr.sort(function(a,b){
                return a.order - b.order
            })
            var typeCusSortDataArr = [];
            for (var i = 0; i < orderArr.length; i++) {
                var typeCusData = null;

                for (var j = 0; j < this.state.typeCusDataArr.length; j++) {
                    var keyArr = orderArr[i].key.split('index');
                    var key = keyArr[0];
                    if (this.state.typeCusDataArr[j].id == key) {
                        typeCusData = this.state.typeCusDataArr[j];
                        typeCusData.sort = i;
                        break;
                    }
                }
                typeCusSortDataArr.push(typeCusData);
            }

            if (!this.diffArr(typeCusSortDataArr, this.state.typeCusDataArr)) {
                this.setState({bIsEdit:false});
                return;
            }

            this.setState({status:'loading'});
            if(this.permissionCode){
                api.bizUserMerchantNewTypeDefSavePermission(typeCusSortDataArr,this.permissionCode, this.merchantExhibitionDefSaveSuccess, this.merchantExhibitionDefSaveError);
            }else{
                api.bizUserMerchantNewTypeDefSave(typeCusSortDataArr, this.merchantExhibitionDefSaveSuccess, this.merchantExhibitionDefSaveError);
            }
        }
    }

    btnAddType = (inputText) => {
        if (!inputText || (inputText && inputText.length == 0)) {
            Toast.show("请填写分类名称", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }
        if (inputText && inputText.length > 4) {
            Toast.show("分类名称不能超过4个字", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (inputText.indexOf(" ") != -1) {
            Toast.show("分类名称不能包含空格", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.state.typeCusDataArr.length >= 30) {
            Toast.show("自定义类型个数不能大于30个", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        for (var i = 0; i < this.state.typeDataArr.length; i++) {
            if (this.state.typeDataArr[i].typeName == inputText) {
                Toast.show("分类名称重复", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        }

        this.setState({status:'loading'});
        var id = null;
        if (this.state.typeCusDataArr[this.state.editTypeIndex] && this.state.typeCusDataArr[this.state.editTypeIndex].id) {
            id = this.state.typeCusDataArr[this.state.editTypeIndex].id;
        }
        if (this.state.bIsEdit && id) {
            if(this.permissionCode){
                api.bizUserMerchantNewTypeDefEditPermission(id, inputText, 0,this.permissionCode,this.editTypeSuccess, this.editTypeError);
            }else{
                api.bizUserMerchantNewTypeDefEdit(id, inputText, 0, this.editTypeSuccess, this.editTypeError);
            }

        }else {
            var sort = 0;
            for (var i = 0; i < this.state.typeCusDataArr.length; i++) {
                sort = Math.max(sort, this.state.typeCusDataArr[i].sort);
            }
            if(this.permissionCode){
                api.bizUserMerchantNewTypeDefAddPermission(inputText, sort,this.permissionCode, this.addTypeSuccess, this.addTypeError);
            }else{
                api.bizUserMerchantNewTypeDefAdd(inputText, sort, this.addTypeSuccess, this.addTypeError);
            }

        }
    }

    addTypeSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        DeviceEventEmitter.emit("merchantNewsTypeReload");
        Toast.show("添加成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
        this.load();
    }

    addTypeError = (status, resultCode, message, data) => {
        this.setState({status:'content'});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    editTypeSuccess = (status, resultCode, message, data) => {
        this.setState({status:'content', editTypeIndex:null});
        DeviceEventEmitter.emit("merchantNewsTypeReload");
        this.load();
        Toast.show("编辑成功", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    editTypeError = (status, resultCode, message, data) => {
        this.setState({status:'content', editTypeIndex:null});
        Toast.show(message, {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    showTypeNameInput = (index) => {
        if (index !== undefined && index !== null && this.state.typeCusDataArr.length >= 30) {
            Toast.show("自定义类型个数不能大于30个", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
            return;
        }

        if (this.alertInputRef) {
            if (index === undefined || index === null) {
                this.alertInputRef.showInput();
            }else if (this.state.typeCusDataArr && this.state.typeCusDataArr[index]) {
                this.alertInputRef.showInput(this.state.typeCusDataArr[index].typeName);
                this.setState({editTypeIndex:index});
            }
        }

    }

    onTap = (index) => {
        this.showTypeNameInput(index);
    }

    getTypeCusNameViewArr = () => {
        var arr = [];
        for (var i = 0; i < this.state.typeCusDataArr.length; i++) {
            let index = i;
            //防止连续删除造成key值重复
            var keyStr = this.state.typeCusDataArr[index].id+'index'+index;
            arr.push(
                <View key={keyStr} style={{marginRight:Display.w1(9), marginTop:Display.w1(9)}}>
                    <NewTypeView index={index} onPressDel={this.btnDel} name={this.state.typeCusDataArr[index].typeName}
                        ref={
                            (ref) => {
                                this.newTypeRefs[index] = ref;
                            }
                        }
                    />
                </View>
            );
        }
        return(
            arr
        );
    }

    //typeArr:自定义或者平台默认动态类型，非编辑状态下
    getTypeView = (typeArr, bIsDef) => {
        var arr = [];
        for (var i = 0; i < typeArr.length; i++) {
            let index = i;
            arr.push(
                <View key={""+i} style={{marginRight:Display.w1(16), marginTop:Display.w1(16)}}>
                    <NewTypeView index={i} name={typeArr[i].typeName} selectOnPress={()=>{this.btnSelectType({bIsDef:bIsDef, index:index})}} bIsDefType={bIsDef}/>
                </View>
            );
        }

        return(
            <View style={[styles.line, {flexWrap:'wrap', paddingLeft:Display.w1(16)}]}>
                {
                    arr
                }
            </View>
        );
    }

    renderContentView = () => {
        var titleView = <TextView style={{fontSize: 18, color: "#37424D"}}>{'动态分类'}</TextView>;

        var str = this.state.bIsEdit ? '自定义分类（长按可拖动排序）' : '自定义分类';

        var rightView = null;
        if (this.state.bIsEdit) {
            rightView = <TouchableOpacity style={[styles.center, {paddingHorizontal:Display.w1(16), height:Display.w1(44)}]} onPress={press.onPress(this.btnSaveOrder)}>
                <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>完成</TextView>
            </TouchableOpacity>
        }else {
            rightView = <TouchableOpacity style={[styles.center, {paddingHorizontal:Display.w1(16), height:Display.w1(44)}]} onPress={press.onPress(()=>{ this.setState({bIsEdit:true}); })}>
                <TextView style={{fontSize:14, color:global_mainColor.mainColor}}>编辑</TextView>
            </TouchableOpacity>
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={titleView} rightView={rightView}/>
                <ScrollView>
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(16), paddingHorizontal:Display.w1(16)}]}>
                        <TextView style={{fontSize:14, color:'#202020'}}>{str}</TextView>
                        <View style={styles.flex}/>
                        {
                            this.state.bIsEdit ?
                                null
                                :
                                <TouchableOpacity onPress={press.onPress(this.showTypeNameInput)}>
                                    <TextView style={{fontSize:14, color:'#323232'}}>新增</TextView>
                                </TouchableOpacity>
                        }
                    </View>
                    {
                        this.state.bIsEdit ?
                            <SortableGrid
                                ref={(ref)=>{
                                    this.sortableGrid = ref;
                                }}
                                style={{paddingLeft:Display.w1(16)}}
                                blockWidth={Display.w1(90)}
                                blockHeight={Display.w1(46)}
                                itemsPerRow={4} //一行放置多少项
                                onDragRelease={this.onDragRelease}
                                onDragStart={this.onDragStart}
                                onTap={this.onTap}
                            >
                                {
                                    this.getTypeCusNameViewArr()
                                }
                            </SortableGrid>
                            :
                            this.getTypeView(this.state.typeCusDataArr, false)
                    }
                    <View style={[styles.line, styles.middle, {marginTop:Display.w1(56), paddingLeft:Display.w1(15), paddingRight:Display.w1(15)}]}>
                        <TextView style={{fontSize:14, color:'#202020'}}>{'平台默认分类'}</TextView>
                        <TextView style={{fontSize:11, color:'#D8D8D8', marginLeft:Display.w1(8)}}>{'不可编辑'}</TextView>
                    </View>
                    {
                        this.getTypeView(this.state.typeDefDataArr, true)
                    }
                </ScrollView>
                <ModelAlert ref={(ref)=>{ this.alertRef = ref; }} title={'删除动态分类'}/>
                <AlertInput title={'分类名称'} placeholder={'填写分类名称'} onPressSure={this.btnAddType} bShowMaxLength={true} maxLength={4}
                            ref={(ref)=>{
                                if (ref) {
                                    this.alertInputRef = ref;
                                }
                            }}
                />
            </View>
        )
    };

    renderView = () => {
        return (
            <MultiView status={this.state.status} renderContentView={this.renderContentView} />
        );
    };

    render() {
        return (
            <UserView  view={this.renderView} />
        );
    }
}

class NewTypeView extends Component<{}> {
    constructor(props) {
        super(props);

        this.state = {
            name:this.props.name,
        }
    }

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(props) {
    }

    static defaultProps = {
        index:null,
        onPressDel:null,
        selectOnPress:null,
        bIsDefType:false,
        name:'',
    };

    props : {
        index:PropTypes.number,
        onPressDel:PropTypes.func,
        selectOnPress:PropTypes.func,
        bIsDefType:PropTypes.bool,
        name:PropTypes.string,
    };

    btnDel = () => {
        if (this.props.onPressDel) {
            this.props.onPressDel(this.props.index);
        }
    }

    renderItem = () => {
        return (
            <View style={[styles.centerView, {width:Display.w1(72), height:Display.w1(28), borderRadius:Display.w1(30), backgroundColor:'#f8f8f8'}]}>
                <TextView style={{fontSize:12, color:this.props.bIsDefType ? '#808080' : '#323232'}}>{this.state.name}</TextView>
            </View>
        );
    }

    render () {
        if (this.props.selectOnPress) {
            return (
                <TouchableOpacity onPress={this.props.selectOnPress}>
                    {this.renderItem()}
                </TouchableOpacity>
            );
        }

        var paddingRight = Display.w1(8);
        var paddingTop = Display.w1(8);
        return (
            <View style={{paddingRight:paddingRight, paddingTop:paddingTop}}>
                {this.renderItem()}
                {
                    this.props.onPressDel ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {paddingLeft:Display.w1(8), paddingBottom:Display.w1(8), top:0, right:0}]}
                                          onPress={press.onPress(this.btnDel)}
                        >
                            <Image style={{width:Display.w1(16), height:Display.w1(16)}} source={require('../img/merchant/news/clear.png')}/>
                        </TouchableOpacity>
                        :null
                }
            </View>
        )
    }
}

export default MerchantNewsTypeManager;