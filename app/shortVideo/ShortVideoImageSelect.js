'use strict';
/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 */
import React from 'react';
import {View, Image, TouchableOpacity, ScrollView, StyleSheet, Dimensions} from 'react-native';

import LinearGradient from 'react-native-linear-gradient'
import Video from 'react-native-video';

import NavView from '../core/NavView';
import styles from '../core/styles';
import Display from '../core/Display';
import press from '../core/press';
import util from '../core/util';
import api from '../core/api';
import TextView from "../component/TextView";
import TitleBar from "../component/TitleBar";
import ImageCache from "../component/ImageCache";

const screenW = Dimensions.get('window').width;
const screenH = Dimensions.get('window').height;

const maxImageLength = 10;

//短视频封面选择
class ShortVideoImageSelect extends NavView {

    constructor(props) {
        super(props);

        this.onPressSure = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.onPressSure)
        {
            this.onPressSure = this.props.navigation.state.params.onPressSure;
        }

        this.videoUrl = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.videoUrl)
        {
            this.videoUrl = this.props.navigation.state.params.videoUrl;
        }

        let Image = null;
        if (this.videoUrl) {
            if (this.props.navigation.state.params && this.props.navigation.state.params.videoImage)
            {
                Image = this.props.navigation.state.params.videoImage;
            }else {
                Image = util.videoShotImg(this.videoUrl, 0);
            }
        }

        this.state={
            videoImage:Image,
            videoImageList:[0,1,2,3,4,5,6,7,8,9],
        }
        this.duration = null;
    }

    componentDidMount() {
    }

    componentWillUnmount() {
    }

    onLoadVideo = ({ duration }) => {
        let list = [1];
        let interval = Math.floor(duration / maxImageLength * 100) / 100;
        for (let i = 0; i < maxImageLength; i++) {
            let second = i * interval;
            second = Math.floor(second * 100) / 100
            list.push(second)
        }
        this.setState({videoImageList:list});
    };

    selectImg = (image) => {
        this.setState({videoImage:image});
    }

    btnSure = () => {
        this.onPressSure && this.onPressSure(this.state.videoImage);
        this.exitView();
    }

    renderCurImageView = () => {
        if (!this.state.videoImage) {
            return null;
        }

        return (
            <Image style={{width:Display.w1(351), height:Display.w1(250)}} source={api.toSource(this.state.videoImage)}/>
        )
    };

    renderImageListView = () => {
        if (!this.videoUrl) {
            return null;
        }

        let arr = [];
        for (let i = 0; i < this.state.videoImageList.length; i++) {
            let second = this.state.videoImageList[i];
            let videoImage = util.videoShotImg(this.videoUrl, second);
            let isSelect = this.state.videoImage === videoImage;
            arr.push(
                <TouchableOpacity onPress={press.onPress(this.selectImg, videoImage)} key={''+i}>
                    <View style={{borderWidth:isSelect ? 2 : 0, borderRadius:2, borderColor:'#FF3B30'}}>
                        <ImageCache thumbnailRatio={0.7} width={Display.w1(41)} borderRadius={0}
                                    height={Display.w1(31)} resizeMode={'cover'}
                                    source={api.toSource(videoImage)}/>
                    </View>
                </TouchableOpacity>
            )
        }
        return (
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
                <View style={[styles.line, {alignItems: 'flex-end'}]}>
                    {arr}
                </View>
            </ScrollView>
        )
    };

    renderBottomView = () => {
        return (
            <View style={[styles.centerView, {height:Display.w1(80)}]}>
                <TouchableOpacity onPress={this.btnSure}>
                    <LinearGradient colors={['#5ABDFF', '#2E6DFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.centerView, {height:Display.w1(44), width:Display.w1(351), borderRadius:Display.w1(22)}]}>
                        <TextView style={{fontSize:18, color:'#fff', fontWeight:'500'}}>保存</TextView>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        )
    }

    render() {
        return (
            <View style={{flex:1}}>
                <LinearGradient colors={['rgba(12,24,50,1)', 'rgba(39,41,43,1)']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{height:'100%', width:'100%'}}>
                    <TitleBar leftView={this.getBackView('bgWhite')} titleColor={'#ffffff'} titleView={"更换封面"} backgroundColor={'transparent'}/>
                    <View style={[styles.centerView, {flex:1}]}>
                        {this.renderCurImageView()}
                    </View>
                    <View style={{backgroundColor:'rgba(255,255,255,0.3)', borderTopLeftRadius:12, borderTopRightRadius:12, width:'100%', paddingTop:Display.w1(16)}}>
                        <View style={{paddingHorizontal:Display.w1(12)}}>
                            {this.renderImageListView()}
                        </View>
                        <View style={{height:Display.w1(60)}}/>
                        {this.renderBottomView()}
                    </View>
                </LinearGradient>
                {/*{*/}
                    {/*this.videoUrl ?*/}
                        {/*<View style={viewStyles.hideStyles}>*/}
                            {/*<Video*/}
                                {/*source={api.toSource(this.videoUrl)}*/}
                                {/*muted={false}*/}
                                {/*paused={true}*/}
                                {/*onLoad={this.onLoadVideo}*/}
                            {/*/>*/}
                        {/*</View>*/}
                        {/*:null*/}
                {/*}*/}
            </View>
        );
    }
}

export default ShortVideoImageSelect;

const viewStyles = StyleSheet.create({
    hideStyles: {
        position:'absolute',
        top:-screenH*2,
    },
});