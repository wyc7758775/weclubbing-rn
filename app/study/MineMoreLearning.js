"use strict";
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React, {Component} from 'react';
import {
    View,
    Image,
    TouchableOpacity,
    DeviceEventEmitter,
    FlatList,
    Platform,
    Dimensions,
    ScrollView,
    RefreshControl,
    BackHandler} from 'react-native';

import styles from "../core/styles";
import api from "../core/api";
import Display from "../core/Display";
import press from "../core/press";
import NavView from "../core/NavView";

import ImageCache from "../component/ImageCache";
import TitleBar from "../component/TitleBar";
import TextView from "../component/TextView";
import MultiView from "../component/multiview";
const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;
const lineCount = 5;
//学习园地
class MineMoreLearning extends NavView {
    constructor(props) {
        super(props);

        this.data = [];
        if (this.props.navigation.state.params && this.props.navigation.state.params.data)
        {
            this.data = this.props.navigation.state.params.data;
        }

        this.state = {
            status:'content',
            list:this.data,
            shareLearning:false,
        }

    }

    componentDidMount() {


    }
    componentWillUnmount(){
        api.d.LearningTypeData = null;
    }

    typeConditionSelect =(data)=>{
        if (data) {
            this.openView('MineLearningGardenManager');
            api.d.LearningTypeData = data;
        }
    }

    rightView = () => {
        return(
            <View style={[{marginRight:Display.w1( 16)}]}>
                <TouchableOpacity style={[styles.centerView,{width:Display.w1(25),height:Display.w1(25)}]} onPress={()=>{this.openView('ServiceIndex')}}>
                    <Image source={require("../img/empty/Learn_icon_service.png")} style ={{resizeMode:'contain', width:Display.w1(20),height:Display.w1(19.5)}}/>
                </TouchableOpacity>
            </View>
        );
    }


    renderContentView = () => {
        let lineView = [];
        let width = (screenW - Display.w1(32))/lineCount;
        if(this.state.list){
            for(let i = 0 ; i < this.state.list.length;i++){
                let item = this.state.list[i];
                if(item){
                    lineView.push(
                        <TouchableOpacity key={'lineView'+i} onPress={press.onPress(this.typeConditionSelect,item)} style={[styles.centerView, {width:width, marginTop:Display.w1(16)}]}>
                            <View style={[styles.centerView,{width:Display.w1(40), height:Display.w1(40)}]}>
                                <ImageCache width={Display.w1(30)} height={Display.w1(30)} source={api.toSource(item.icon)}/>
                            </View>
                            <TextView style={{fontSize:12, color:'#37424D',marginTop:Display.w1(8)}}>{item.name ? item.name : ''}</TextView>
                        </TouchableOpacity>
                    );
                }
            }
        }

        return (
            <View style={styles.container}>
                <TitleBar leftView={this.getBackView()} titleView={'更多资料'} rightView={this.rightView()}/>
                <ScrollView style={{backgroundColor:'#ffffff'}}
                >
                    <View style={[styles.line,{flexWrap:'wrap',marginLeft:Display.w1(16),marginRight:Display.w1(16)}]}>
                        {lineView}
                    </View>
                    {/*<LearningSystemView data={this.state.list}  typeConditionSelect={this.typeConditionSelect} type={'more'}/>*/}
                </ScrollView>
            </View>
        );
    }

    render() {
        return (
            <MultiView status={this.state.status} emptyImgSource={require("../img/empty/nomalEmpty.png")} renderContentView={this.renderContentView} />
        );
    }
}
export default MineMoreLearning;
