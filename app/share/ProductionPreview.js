import React from "react";
import NavView from "../core/NavView";
import {Text, View, TouchableOpacity, Image, Dimensions, ActivityIndicator} from "react-native";
import TitleBar from "../component/TitleBar";
import Display from '../core/Display';
import Swiper from "react-native-swiper/index";
import api from "../core/api";
import ImageCache from "../component/ImageCache";
import * as operaFile from "../huanxinim/operaFile";
import Toast from "react-native-root-toast";
import styles from "../core/styles";
import TextView from "../component/TextView";


class ProductionPreview extends NavView {

    constructor(props) {
        super(props);
        this.state = {
            all: 0,
            head: 0,
            foot: 0,
            scale: 1,
            downLoad: false
        }

        this.posterUrl = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.params && this.props.navigation.state.params.params.url) {
            this.posterUrl = this.props.navigation.state.params.params.url;
        }

        this.previewTypeBgList = null;
        if (this.props.navigation.state.params && this.props.navigation.state.params.params && this.props.navigation.state.params.params.previewTypeBgList) {
            this.previewTypeBgList = this.props.navigation.state.params.params.previewTypeBgList;
        }

    }

    _onLayoutAll = (e) => {
        let {height} = e.nativeEvent.layout;
        // console.warn('总:', height);
        this.setState({all: height});
    }

    _onLayoutHead = (e) => {
        let {height} = e.nativeEvent.layout;
        // console.warn('头:', height);
        this.setState({head: height});
    }

    _onLayoutFoot = (e) => {
        let {height} = e.nativeEvent.layout;
        // console.warn('底:', height);
        this.setState({foot: height});
    }

    saveImage = () => {
        if (this.posterUrl) {
            let url = this.posterUrl;
            this.setState({downLoad: true})
            operaFile.downLoadFileSaveCameraRoll(url, (status) => {
                this.setState({downLoad: false})
            })
        } else {
            Toast.show("海报还未生成，请稍后再试！", {
                duration: Toast.durations.SHORT,
                position: Toast.positions.BOTTOM
            });
        }
    }

    traverseBg = (result) => {
        let viewList = [];
        if (result && result.length) {
            if (result[0].groupName && result[0].bgPreview && result[0].groupName === 'hbt') {
                result[0].bgPreview.map((item, i) => {
                    if (item.mediaName && item.url && item.mediaName === 'hbt01') {
                        viewList.push(
                            <View style={{position: 'relative'}} key={'hbt'+i}>
                                <ImageCache thumbnailRatio={1} quality={100}
                                            width={Display.w1(1029 / 3)} height={Display.w1(1392 / 3)}
                                            source={api.toSource(item.url)}></ImageCache>

                                <View
                                    style={{
                                        position: 'absolute',
                                        top: Display.w1(301 / 3),
                                        left: Display.w1(350 / 3)
                                    }}>
                                    {this.posterUrl ?
                                        <ImageCache thumbnailRatio={1.5} quality={100}
                                                    width={Display.w1(318 / 3)}
                                                    height={Display.w1(430 / 3)}
                                                    source={api.toSource(this.posterUrl)}></ImageCache> : null}

                                </View>

                            </View>
                        );
                    } else if (item.mediaName && item.url && item.mediaName === 'hbt02') {
                        viewList.push(
                            <View style={{position: 'relative'}} key={'hbt'+i}>
                                <ImageCache thumbnailRatio={1} quality={100}
                                            width={Display.w1(1029 / 3)} height={Display.w1(1392 / 3)}
                                            source={api.toSource(item.url)}></ImageCache>
                                <View
                                    style={{
                                        position: 'absolute',
                                        top: Display.w1(223 / 3),
                                        left: Display.w1(440 / 3)
                                    }}>
                                    {this.posterUrl ?
                                        <ImageCache thumbnailRatio={1.5} quality={100}
                                                    width={Display.w1(343 / 3)}
                                                    height={Display.w1(464 / 3)}
                                                    source={api.toSource(this.posterUrl)}></ImageCache> : null}

                                </View>
                            </View>
                        );
                    }
                })
            } else if (result[0].groupName && result[0].groupName === 'ylb') {
                result[0].bgPreview.map((item, i) => {
                    if (item.mediaName && item.url && item.mediaName === 'ylb01') {
                        viewList.push(
                            <View key={'ylb01' + i} style={{
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <View style={{position: 'relative'}}>
                                    <ImageCache thumbnailRatio={1} quality={100} resizeMode={'contain'}
                                                width={Display.w1(1029 / 3)} height={Display.w1(1392 / 3)}
                                                source={api.toSource(item.url)}></ImageCache>
                                    <View style={{
                                        position: 'absolute',
                                        top: Display.w1(222 / 3),
                                        left: Display.w1(333 / 3)
                                    }}>
                                        {this.posterUrl ?
                                            <ImageCache thumbnailRatio={1.5} quality={100}
                                                        resizeMode={'contain'}
                                                        width={Display.w1(353 / 3)}
                                                        height={Display.w1(882 / 3)}
                                                        source={api.toSource(this.posterUrl)}></ImageCache> : null}

                                    </View>
                                </View>
                            </View>
                        );
                    } else if (item.mediaName && item.url && item.mediaName === 'ylb02') {
                        viewList.push(
                            <View key={'ylb02' + i} style={{
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <View style={{position: 'relative'}}>
                                    <ImageCache thumbnailRatio={1} quality={100} resizeMode={'contain'}
                                                width={Display.w1(1029 / 3)} height={Display.w1(1392 / 3)}
                                                source={api.toSource(item.url)}></ImageCache>
                                    <View style={{
                                        position: 'absolute',
                                        top: Display.w1(184 / 3),
                                        left: Display.w1(347 / 3)
                                    }}>
                                        {this.posterUrl ?
                                            <ImageCache thumbnailRatio={1.5} quality={100}
                                                        resizeMode={'contain'}
                                                        width={Display.w1(365 / 3)}
                                                        height={Display.w1(909 / 3)}
                                                        source={api.toSource(this.posterUrl)}></ImageCache> : null}

                                    </View>
                                </View>

                            </View>
                        );
                    }
                });
            } else {
                viewList.push(
                    <View>
                        <Text>暂无适配,敬请期待!</Text>
                    </View>
                );
            }

        }
        return viewList;
    }


    render() {
        let tempWidAndHei = Display.w1(36);
        let leftView = <View style={{marginLeft: Display.w1(16)}}>
            <TouchableOpacity onPress={() => this.exitView()} style={{
                width: tempWidAndHei,
                height: tempWidAndHei,
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Image style={{
                    width: Display.w1(16),
                    height: Display.w1(16),
                    // tintColor: '#fff'
                }} source={require('./img/icon_back_white.png')}/>
            </TouchableOpacity>
        </View>;
        let rightView = <View><Text style={{color: '#fff', fontSize: Display.w1(18)}}>制作预览</Text></View>
        let middleHeight = this.state.all - this.state.foot - this.state.head - Display.w1(80);
        let middleWidth = Dimensions.get('window').width - Display.w1(32);
        let scale = middleHeight / Display.w1(1392 / 3);
        if (scale * Display.w1(1029 / 3) > middleWidth) {
            scale = middleWidth / Display.w1(1029 / 3);
        }

        let posterStickers = '类型:海报贴426mm*576mm';
        let rollUpBanner = '类型:易拉宝80cm*200cm';
        let noAdaptation = '暂无适配该类型预览,敬请期待';
        let arrView = [];
        if (this.previewTypeBgList) {
            arrView = this.traverseBg(this.previewTypeBgList);
        } else {

        }

        let down = <View style={{alignItems: 'center'}} onLayout={this._onLayoutFoot}>
            <View style={{justifyContent: 'center'}}>
                <TouchableOpacity style={{
                    width: Display.w1(343),
                    height: Display.w1(44),
                    backgroundColor: global_mainColor.mainColor,
                    borderRadius: Display.w1(22),
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: Display.w1(16),
                    marginBottom: Display.w1(52)
                }}
                                  onPress={() => this.saveImage()}
                >
                    <Text style={{color: '#fff', fontSize: Display.w1(16)}}>保存制作图片</Text>
                </TouchableOpacity>
            </View>

        </View>

        let hint = <View style={{marginTop: 16}}>
            <Text style={{color: '#fff'}}>以上仅做展示效果</Text>
        </View>;

        return (
            <View style={{justifyContent: 'space-between', width: '100%', height: '100%', backgroundColor: '#37424D'}}
                  onLayout={this._onLayoutAll}>
                <View onLayout={this._onLayoutHead}>
                    <TitleBar leftView={leftView} titleView={rightView} backgroundColor={'transparent'}/>
                </View>

                <View style={{
                    width: '100%',
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <View>
                        <Text style={{color: '#fff', paddingBottom: Display.w1(15)}}>
                            {this.previewTypeBgList[0].groupName === 'hbt' ? posterStickers : this.previewTypeBgList[0].groupName === 'ylb' ? rollUpBanner : noAdaptation}
                        </Text>
                    </View>

                    <View style={{width: Display.w1(1029 / 3), height: middleHeight, transform: ([{scale: scale}])}}>
                        <Swiper autoplay={false}
                                showsPagination={true}
                                loop={false}>
                            {arrView}
                        </Swiper>
                    </View>

                    {this.previewTypeBgList[0].groupName === 'hbt' ? hint : this.previewTypeBgList[0].groupName === 'ylb' ? hint : null}
                </View>
                {this.previewTypeBgList[0].groupName === 'hbt' ? down : this.previewTypeBgList[0].groupName === 'ylb' ? down : null}

                {
                    this.state.downLoad ?
                        <TouchableOpacity style={[styles.absolute, styles.centerView, {
                            height: Dimensions.get('window').height,
                            width: Dimensions.get('window').width,
                            backgroundColor: "#40404070"
                        }]}>
                            <View style={{
                                width: Display.w1(120),
                                height: Display.w1(120),
                                borderRadius: 8,
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: "#323232"
                            }}>
                                <ActivityIndicator color={'#ffffff'}/>
                                <TextView style={[{fontSize: 16, color: '#ffffff', marginTop: 20}]}>海报下载中</TextView>
                            </View>
                        </TouchableOpacity> : null
                }
            </View>

        );
    }
}

export default ProductionPreview;
