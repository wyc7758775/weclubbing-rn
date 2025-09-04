"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {
    View,
    ListView,
    TouchableOpacity,
    NativeModules,
    Dimensions,
    Image,
    Platform
} from 'react-native';

import styles from "../core/styles";
import NavView from "../core/NavView";
import constant from "../core/constant";
import api from "../core/api";

import ImageCache from "../component/ImageCache";
import TextView from "../component/TextView";
import Display from "../core/Display";
import Toast
    from "react-native-root-toast";
const RNFS = require('react-native-fs');
const screenW = Dimensions.get('window').width;
class ChooseaFriendItem extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            selected:this.props.allSelected,
        };
    }

    static defaultProps = {
        data:null,
        state:null,
        type:'',
        groupData:{},
        index:null,
        areArr:[],
        imageArr:[],
        showbutton:false,
        dataSource:null,
        allSelected:false,
        selected:false,
        onPressSelectEdit:null,
    };

    props : {
        data:any,
        state:any,
        showbutton:any,
        imageArr:any,
        dataSource:any,
        groupData:any,
        allSelected:any,
        index:any,
        areArr:any,
        type:any,
        selected:PropTypes.bool,
        onPressSelectEdit:any,
    };

    componentDidMount(){

    }

    componentWillUnmount(){

    }

    componentWillReceiveProps(nextProps) {
        // let selected = nextProps.allSelected;
        // this.setState({ selected: selected });
    }

    _chatNameClick =()=> {
        if (this.props.onPressSelectEdit) {
            this.props.onPressSelectEdit();
        }
        // const { onPress } = this.props;
        // let  selected =! this.state.selected;
        // this.setState({selected:selected});
        // onPress();
    }

    DoNotChoose =()=> {
        Toast.show('该成员已在群组中，不可选', {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
    }

    // gotoChatPage = () => {
    //
    //     MessageModules.RNOpenOneVC(api.d.user.id);
    // }

    render() {

        if (this.props.data == null && this.props.data == undefined){
            return null;
        }
        let inside = true;
        let cardJson = this.props.data;
        let headimg  = '';
        headimg = cardJson.headimg ? cardJson.headimg : 'https://ss2.bdstatic.com/70cFvnSh_Q1YnxGkpoWK1HF6hhy/it/u=3730821670,510701542&fm=26&gp=0.jpg';
        let intBool = true;
        let dirs = '../img/icon/personTab_grap.png';
        let rootDir = Platform.OS === 'ios' ? RNFS.LibraryDirectoryPath : RNFS.ExternalDirectoryPath;
        for(let i = 0;i < this.props.imageArr.length; i++){
            let imageData = this.props.imageArr[i];
            if (this.props.groupData.type == 1){
                if (cardJson.userId == imageData.userId && cardJson.merchantCode == imageData.merchantCode) {
                    intBool = false;
                    dirs =  'file://' + `${rootDir}/head` + '/' + imageData.imageName;
                }
            }else {
                if (cardJson.userId == imageData.userId && imageData.groupId == this.props.groupData.groupId) {
                    intBool = false;
                    dirs =  'file://' + `${rootDir}/groupmember` + '/' + imageData.imageName;
                }
            }

        }

        if (this.props.areArr.length > 0) {
            let at = true;
            for(let i = 0;i < this.props.areArr.length; i++){
                let uidata = this.props.areArr[i];
                if (this.props.data.userId == uidata) {
                    at = false;
                }
            }
            inside = at;
        }

        if (this.props.type == 'check'){
            if (this.props.data.userId == api.d.user.id) {
                inside = false;
            }
        }
        //onPress={press.onPress(this.selectVideo, {url:item.url, titleStr:item.title})}
        return(
            <TouchableOpacity
                activeOpacity={1}
                style={[styles.line,styles.middle,{height: Display.w1(56),
                    width: constant.WINDOW.width-50,
                    paddingLeft: 10,
                    paddingRight: 10,
                    borderBottomColor: '#F4F4F4',
                    borderBottomWidth: 0.5,}]}
                onPress={()=> {
                    if (inside) {
                        this._chatNameClick(cardJson)
                    }else {
                        // this.DoNotChoose();
                    }
                }}>
                {
                    this.props.type == 'join' && inside ?
                        <View style={[{marginLeft:Display.w1(8)}]}>
                            {
                                this.props.selected ?
                                    <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                    :
                                    <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                            }
                        </View> : null
                }
                {
                    this.props.type == 'join' && inside == false ?
                        <View style={[{marginLeft:Display.w1(8)}]}>
                            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:'#b8b8b8'}]}/>
                        </View> : null
                }
                {
                    this.props.showbutton && this.props.type == 'check' && inside?
                        <View style={[{marginLeft:Display.w1(8)}]}>
                            {
                                this.props.selected ?
                                    <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:global_mainColor.mainColor}]}/>
                                    :
                                    <Image source={require('../img/message/dot_select.png')} style={[{width:20,height:20, tintColor:'#a0a0a0'}]}/>
                            }
                        </View> : null
                }
                {
                    this.props.showbutton && this.props.type == 'check' && !inside ?
                        <View style={[{marginLeft:Display.w1(8)}]}>
                            <Image source={require('../img/message/dot_selected.png')} style={[{width:20,height:20, tintColor:'#b8b8b8'}]}/>
                        </View> : null
                }
                <View style={[{marginLeft:Display.w1(10)}]}>
                    {/*{*/}
                    {/*    intBool ?*/}
                    {/*        <ImageCache thumbnailRatio={0.6} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(6)} source={api.toSource(cardJson.headimg?cardJson.headimg:headimg)} />*/}
                    {/*        :*/}
                    {/*        <ImageCache width={Display.w1(32)} height={Display.w1(32)} source={dirs} borderRadius={6}/>*/}
                    {/*}*/}
                    <ImageCache thumbnailRatio={0.6} width={Display.w1(32)} height={Display.w1(32)} borderRadius={Display.w1(6)} source={api.toSource(cardJson.headimg?cardJson.headimg:headimg)} />
                </View>

                <View style={{marginLeft:Display.w1(16)}}>
                    <View style={styles.line}>
                        <TextView style={{color:"#323232", fontSize:16}}>{cardJson.name ?cardJson.name : cardJson.nickname}</TextView>
                        {/*{*/}
                        {/*    this.props.groupData.owner == api.d.user.id && this.props.groupData.type == 1 ? <TextView style={{color:"#a0a0a0", fontSize:10,marginLeft:16}}>{cardJson.phone}</TextView> : null*/}
                        {/*}*/}
                    </View>
                    {/*{*/}
                    {/*    this.props.groupData.owner == api.d.user.id && this.props.groupData.type == 1?*/}
                    {/*        <View style={[styles.line, styles.middle]}>*/}
                    {/*            <TextView style={{color:"#a0a0a0", fontSize:12}}>{cardJson.position}</TextView>*/}
                    {/*            {*/}
                    {/*                cardJson  && cardJson.role == 1 ?*/}
                    {/*                    <View style={[styles.line, styles.middle, {marginLeft:Display.w1(8)}]}>*/}
                    {/*                        <Image style={{width:Display.w1(10), height:Display.w1(10)}} source={require('../img/clerk/businessManager.png')}/>*/}
                    {/*                        <TextView style={{fontSize:10, color:global_mainColor.mainColor, marginLeft:Display.w1(3)}}>事业合伙人</TextView>*/}
                    {/*                    </View>*/}
                    {/*                    :*/}
                    {/*                    null*/}
                    {/*            }*/}
                    {/*        </View> : null*/}
                    {/*}*/}
                </View>
                {/*<View style={styles.flex}/>*/}

                {/*{*/}
                {/*    this.props.groupData.owner == api.d.user.id  && this.props.groupData.type == 1?*/}
                {/*        <View>*/}
                {/*            {*/}
                {/*                cardJson && cardJson.merchantStatus == 3 ? <View>*/}
                {/*                        <TextView style={[styles.fontNomal14]}>企业已过期</TextView>*/}
                {/*                    </View>:*/}
                {/*                    <View>*/}
                {/*                        {*/}
                {/*                            cardJson.merchantCode != "temporary" ?*/}
                {/*                                <View>*/}
                {/*                                    {*/}
                {/*                                        cardJson.status == 2 ?*/}
                {/*                                            <TextView style={[styles.fontRed14]}>审核中</TextView>:*/}
                {/*                                            <TouchableOpacity>*/}
                {/*                                                <Image source={require("../img/icon/Hpqrcode.png")} style={{width:Display.w1(24),height:Display.w1(24)}}></Image>*/}
                {/*                                            </TouchableOpacity>*/}
                {/*                                    }*/}
                {/*                                </View>:null*/}
                {/*                        }*/}
                {/*                    </View>*/}
                {/*            }*/}

                {/*        </View> : null*/}
                {/*}*/}

                {/*<View style={{marginTop:Display.w1(20),marginLeft:Display.w1(10)}}>*/}
                {/*    <TextView style={{color:"#323232", fontSize:14, width:constant.WINDOW.width}}>{cardJson.name}</TextView>*/}
                {/*    <TextView style={{color:"#a0a0a0", fontSize:10, width:constant.WINDOW.width,marginTop:Display.w1(10)}}>Tel: 17012341234</TextView>*/}
                {/*</View>*/}
            </TouchableOpacity>
        );
    }

}

export default ChooseaFriendItem;
