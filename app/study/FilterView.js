"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import {View, Image, TouchableOpacity, Dimensions} from 'react-native';
import Display from "../core/Display";
import api from '../core/api';
import TextView from "../component/TextView";
import press from "../core/press";
import styles from "../core/styles";
const lineCount = 4;
const screenW = Dimensions.get('window').width;
/**
 * 学习园地筛选过滤View
 */
class FilterView extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = {
            adIndex:0,
        };
    }

    componentDidMount() {
    }

    componentWillUnmount(){

    }

    static defaultProps = {
        data:[],
        onPress:null,
        selectedTag:'全部',
    };

    props : {
        onPress:PropTypes.func,
        data:any,
        selectedTag:PropTypes.string,
    };

    onTagPress = (tag) =>{
        if(this.props.onPress){
            this.props.onPress(tag);
        }
    }

    render() {
        let data = this.props.data;
        let width = (screenW - Display.w1(33))/lineCount;
        let tagViews = [];
        let selected = this.props.selectedTag;
        if(data && data.length>0){
            for(let i = 0 ; i < data.length;i++){
                let item = data[i];
                if(item){
                    if(selected && selected == item){
                        tagViews.push(
                            <TouchableOpacity key={'lineView'+i} onPress={press.onPress(this.onTagPress,item)} style={[styles.line,styles.middle, {width:width,height:Display.w1(50)}]}>
                                <View style={[styles.centerView,{backgroundColor:'#e0efff',borderRadius:Display.w1(15),width:Display.w1(72), height:Display.w1(28)}]}>
                                    <TextView style={{fontSize:12, color:global_mainColor.mainColor}}>{item}</TextView>
                                </View>
                            </TouchableOpacity>
                        );
                    }else{
                        tagViews.push(
                            <TouchableOpacity key={'lineView'+i} onPress={press.onPress(this.onTagPress,item)} style={[styles.line,styles.middle, {width:width,height:Display.w1(50)}]}>
                                <View style={[styles.centerView,{backgroundColor:'#eeeeee',borderRadius:Display.w1(15),width:Display.w1(72), height:Display.w1(28)}]}>
                                    <TextView style={{fontSize:12, color:'#808080'}}>{item}</TextView>
                                </View>
                            </TouchableOpacity>
                        );
                    }

                }
            }
        }
        return(
            <View style={[{width:screenW,backgroundColor:'#F6F6F6',borderBottomRightRadius:16,borderBottomLeftRadius:16}]}>
                <View style={[styles.line,styles.middle,{height:Display.w1(36),marginLeft:Display.w1(16)}]}>
                    <TextView style={[styles.fontDeep14]}>选择标签</TextView>
                </View>
                <View style={[styles.line,{borderBottomRightRadius:16,borderBottomLeftRadius:16,flexWrap:'wrap',marginLeft:Display.w1(16),marginRight:Display.w1(16),marginBottom:Display.w1(32)}]}>
                    {tagViews}
                </View>
            </View>
        );
    }

}

export default FilterView;
