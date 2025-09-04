import React, {Component} from 'react';
import PropTypes from 'prop-types';
import NavView from "../../core/NavView";
import {Dimensions, Image, TouchableOpacity, Keyboard, ScrollView, View} from "react-native";

import LinearGradient from "react-native-linear-gradient";

import press from "../../core/press";
import styles from "../../core/styles";
import Display from "../../core/Display";
import TextView from "../../component/TextView";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

//动态类型滚动 view
class NewsTypeScrollView extends NavView{

    constructor(props) {
        super(props);

        this.state={
            code:'',
            selectTypeIndex:this.props.selectTypeIndex ? this.props.selectTypeIndex : 0,
        }

        this.setDefault = true;
    }

    static defaultProps = {
        typeDataArr:[],
        selectTypeIndex:null,
        typeEditFunc:null,
        onPressTypeSelect:null,
        LinearGradientColors:null,
    };

    props : {
        typeDataArr:any,
        typeEditFunc:PropTypes.func,
        selectTypeIndex:PropTypes.number,
        onPressTypeSelect:PropTypes.func,
        LinearGradientColors:any,
    };

    componentDidMount() {
    }

    componentWillUnmount(){
    }

    componentWillReceiveProps(nextProps) {
    }

    getSelectIndex = () => {
        return this.state.selectTypeIndex;
    }

    selectType = (typeDataArr, index) => {
        if (this.props.typeEditFunc) {
            this.props.typeEditFunc(typeDataArr, ()=>{this.btnSortType(index);});
        }
    }

    btnEditType = () => {
        this.openView('MerchantNewsTypeManager', {permissionCode:this.permissionCode,typeDataArr:this.state.typeDataArr, tagCode:this.tagCode, selectTypeOnPress:this.selectType});
    }

    scrollTagList = (index) => {
        if (this.tagTopList && this.props.typeDataArr && this.props.typeDataArr[index]) {
            var params = {};
            params.animated = true;
            params.index = index;
            params.viewPosition = 0;
            // this.tagTopList.scrollToIndex(params);
            this.tagTopList.scrollTo(
                {
                    x: index * (Display.w1(72) + Display.w1(16)),
                    animated:true,
                }
            );
        }
    }

    btnSortType = (index) =>{
        if (index !== this.state.selectTypeIndex) {
            this.setState({selectTypeIndex:index});
            this.scrollTagList(index);
            if (this.props.onPressTypeSelect) {
                this.props.onPressTypeSelect(index);
            }
        }
    }

    getTypeItemView = (data, index) => {
        if (data) {
            var item = data;
            var bSelect = index == this.state.selectTypeIndex;
            return <TouchableOpacity style={[styles.centerView, {
                // paddingHorizontal: Display.w1(12),
                width: Display.w1(72),
                height: Display.w1(28),
                borderRadius: Display.w1(14),
                marginRight:Display.w1(16),
                backgroundColor:bSelect ? global_mainColor.mainColorOpacityBg : '#ffffff'
            }]}
                                     onPress={press.onPress(this.btnSortType, index)} key={''+index}
            >
                <TextView style={{fontSize: 12, color:bSelect ? global_mainColor.mainColor : '#808080'}}>{item.typeName}</TextView>
            </TouchableOpacity>
        }
    }

    render() {
        let colro1 = this.props.LinearGradientColors && this.props.LinearGradientColors[0] ? this.props.LinearGradientColors[0] : "rgba(255, 255, 255, 0)";
        let colro2 = this.props.LinearGradientColors && this.props.LinearGradientColors[1] ? this.props.LinearGradientColors[1] : "rgba(255, 255, 255, 1)";
        let arr = [];
        for (let i = 0; i < this.props.typeDataArr.length; i++) {
            arr.push(this.getTypeItemView(this.props.typeDataArr[i], i));
        }
        return(
            <View style={[styles.editLine, {paddingLeft:Display.w1(16)}]}>
                <ScrollView
                    ref={(scrollView) => {
                        this.tagTopList = scrollView;
                    }}
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                >
                    {arr}
                    <View style={{width:Display.w1(16)}}/>
                </ScrollView>
                <LinearGradient style={[styles.absolute, {right:Display.w1(64), width:Display.w1(48), height:Display.w1(28)}]}
                                colors={[colro1, colro2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}/>
                <TouchableOpacity style={[styles.editLine, {width:Display.w1(64), height:Display.w1(28)}]} onPress={press.onPress(this.btnEditType)}>
                    <View style={{width:1, height:Display.w1(12), backgroundColor:'#C1C5CB'}}/>
                    <View style={[styles.centerView, {flex:1, height:'100%'}]}>
                        <TextView style={{color:global_mainColor.mainColor, fontSize:12}}>编辑</TextView>
                    </View>
                </TouchableOpacity>
            </View>
        )
    }

}

export default NewsTypeScrollView;
