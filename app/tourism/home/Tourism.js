import React from "react";
import {Text, View, TouchableOpacity, Animated, Image} from "react-native";
import * as Display from "../../core/Display";
import IconAndText from "../components/IconAndText";
import TitleBar from "../../component/TitleBar";
import PopupWindowW from "../components/PopupWindowW";
import CSwiper from "../../RealEstate/component/CSwiper";
import {screenW} from "../../RealEstate/styles/comStyle";

class Tourism extends React.PureComponent {
    constructor(props) {
        super(props);
        this.state = {

            /**
             * 默认的sku下标
             * @modifyTime 2020/8/19 14:45
             */
            defaultSkuIndex: 0,
            dataList: [
                {
                    id: 'one',
                    url: require('../img/icon_goods.png'),
                    text: '商家',
                    onPressName: this.touchOne
                },
                {
                    id: 'two',
                    url: require('../img/icon_goods.png'),
                    text: '分享',
                    onPressName: this.touchTwo
                },
                {
                    id: 'three',
                    url: require('../img/icon_goods.png'),
                    text: '收藏',
                    onPressName: this.touchThree
                }
            ],

            /**
             * 是否显示购买弹出层
             * @modifyTime 2020/8/20 17:19
             */
            buyNowIsShow: false,

            /**
             * 总体的手机高度
             * @modifyTime 2020/8/20 17:20
             */
            allHeight: null,

            imageData: [
                "https://oss.vicpalm.com/upload/upload/merchant/warehousing/2020/07/14/14/39/201594708765208853.jpg",
                "https://oss.vicpalm.com/upload/upload/merchant/warehousing/2020/07/14/14/39/201594708773201136.jpg",
            ]

        }
    }

    touchOne = () => {
        console.log('打印17:40');
    }

    touchTwo = () => {
        console.log('打印17:41');
    }

    touchThree = () => {
        console.log('打印17:43');
    }

    _onScroll = (event) => {
        let y = event.nativeEvent.contentOffset.y;
        if (y < 300) {
            this.TitleBar.setNativeProps({
                style: {
                    // opacity: y * 0.01,
                    backgroundColor: 'transparent'
                }
            });
        } else {
            this.TitleBar.setNativeProps({
                style: {
                    // opacity: 1,
                    backgroundColor: '#fff'
                }
            });
        }
    }

    _onLayoutAll = (e) => {
        let {height} = e.nativeEvent.layout;
        this.setState({allHeight: height});
    }

    buyNowBtn = () => {
        let {buyNowIsShow} = this.state;

        buyNowIsShow = buyNowIsShow === false;

        this.setState({buyNowIsShow: buyNowIsShow});
    }

    buyNewView = () => {
        let {buyNowIsShow, allHeight} = this.state;

        /**
         * 购买item弹出层的高度
         * @modifyTime 2020/8/20 17:25
         */
        let buyNewViewHeight;
        if (allHeight) {
            buyNewViewHeight = allHeight - Display.w1(160);
        } else {
            buyNewViewHeight = Display.w1(652);
        }
        return (
            <PopupWindowW visible={buyNowIsShow} style={{justifyContent: 'flex-end'}}>
                <View style={{
                    backgroundColor: 'orange',
                    height: Display.w1(buyNewViewHeight),
                    width: '100%',
                    borderTopRightRadius: Display.w1(12),
                    borderTopLeftRadius: Display.w1(12),
                    paddingHorizontal: Display.w1(16),
                    justifyContent: 'space-between'
                }}>
                    <View style={{
                        flexDirection: 'row',
                        height: Display.w1(48),
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <View style={{width: Display.w1(30)}}/>
                        <View>
                            <Text style={{color: '#37424D', fontSize: Display.w1(16), fontWeight: 'bold'}}>旅游订单</Text>
                        </View>
                        <View>
                            <TouchableOpacity onPress={() => this.buyNowBtn()} style={{
                                height: '100%',
                                width: Display.w1(30),
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <Text>关闭</Text>
                            </TouchableOpacity>
                        </View>

                    </View>

                    <View style={{justifyContent: 'flex-end', alignItems: 'flex-end'}}>
                        <TouchableOpacity style={{
                            width: Display.w1(351),
                            height: Display.w1(44),
                            justifyContent: 'center',
                            alignItems: 'center',
                            backgroundColor: '#F00B4D',
                            borderRadius: Display.w1(22)
                        }}>
                            <Text style={{color: '#fff', fontSize: Display.w1(16)}}>立即支付</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </PopupWindowW>
        );
    }


    /**
     * 主体界面
     * @modifyTime 2020/8/19 15:11
     */
    renderContent = () => {
        let {imageData} = this.state;
        console.log('打印09:42:', imageData);
        let marginTop = Display.w1(8);
        let right =
            <View style={{marginRight: Display.w1(16)}}>
                <TouchableOpacity onPress={() => console.log('分享')} style={{
                    width: 36,
                    height: 36,
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Image style={{
                        width: Display.w1(24),
                        height: Display.w1(24),
                        tintColor: '#000'
                    }} source={require('../../img/icon/share.png')}/>
                </TouchableOpacity>
            </View>
        return (
            <Animated.View style={{position: 'relative'}}>
                <Animated.ScrollView style={{backgroundColor: '#fff', width: '100%'}} onScroll={this._onScroll}>
                    <React.Fragment>
                        <View style={{width: '100%'}}>
                            <CSwiper imageData={imageData} isShowMask={false} currentStatusIndex={'图片'} screenW={336} absoluteTop={336} menusArray={['图片']}/>
                            {/*<TitleBar*/}
                            {/*    backgroundColor={'transparent'}*/}
                            {/*    leftView={<Text style={{marginLeft: Display.w1(16)}}>返回</Text>}*/}
                            {/*    rightView={right}/>*/}
                        </View>
                        <View style={{paddingHorizontal: Display.w1(12), paddingVertical: Display.w1(12)}}>
                            <View style={{flexDirection: 'row'}}>
                                <Text style={{color: '#FF3B30', fontSize: Display.w1(18)}}>¥<Text
                                    style={{fontSize: Display.w1(24)}}>19999</Text></Text>
                            </View>
                            <View style={{marginTop: marginTop}}/>
                            <View style={{marginTop: marginTop}}>
                                <Text style={{
                                    fontSize: Display.w1(16),
                                    fontWeight: 'bold',
                                    color: '#37424D',
                                    lineHeight: Display.w1(24)
                                }}>广西河池下枧河南宁会展中心桂林漓江8天7晚跟团游民族风情游</Text>
                            </View>
                            <View style={{marginTop: marginTop}}>
                                <Text style={{fontSize: Display.w1(12), color: '#808080', lineHeight: Display.w1(20)}}>换个角度看广西，体验民族风情，游览东盟十国特色建筑，体会
                                    十万大山漓江绝美风景，领略广西特色民族风采！</Text>
                            </View>
                            <View style={{
                                marginTop: Display.w1(14),
                                borderWidth: Display.w1(1),
                                borderColor: '#EEEEEE'
                            }}/>
                            <View style={{backgroundColor: 'red', height: 500}}/>
                            <View style={{backgroundColor: 'blue', height: 500}}/>
                            <View style={{backgroundColor: 'red', height: 500}}/>
                            <View style={{backgroundColor: 'blue', height: 500}}/>
                            <View style={{backgroundColor: 'red', height: 500}}/>
                            <View style={{backgroundColor: 'blue', height: 500}}/>
                            <View style={{backgroundColor: 'red', height: 500}}/>
                            <View style={{backgroundColor: 'blue', height: 500}}/>
                            <View style={{backgroundColor: 'red', height: 500}}/>
                            <View style={{backgroundColor: 'blue', height: 500}}/>

                        </View>

                    </React.Fragment>
                </Animated.ScrollView>
                <View ref={ref => this.TitleBar = ref}
                      style={{position: 'absolute', top: 0, left: 0, width: '100%'}}>
                    <TitleBar
                        backgroundColor={'transparent'}
                        leftView={<Text style={{marginLeft: Display.w1(16)}}>返回</Text>}
                        rightView={right}/>
                </View>
            </Animated.View>
        );
    }

    render() {
        let {dataList} = this.state;
        return (
            <View style={{flex: 1, position: 'relative'}} onLayout={this._onLayoutAll}>
                {/*主体按键*/}
                <View style={{flex: 1}}>
                    {this.renderContent()}
                </View>
                <View style={{height: Display.w1(48), width: '100%'}}/>

                {/*立即购买按钮*/}
                <View style={{
                    flex: 1,
                    height: Display.w1(48),
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    backgroundColor: '#EEEEEE',
                    width: '100%',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingHorizontal: Display.w1(12)
                }}>
                    <View>
                        <IconAndText dataList={dataList} itemWidth={120} itemHeight={48}/>
                    </View>
                    <View>
                        <TouchableOpacity
                            onPress={() => this.buyNowBtn()}
                            style={{
                                width: Display.w1(174),
                                height: Display.w1(36),
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: '#F00B4D',
                                borderRadius: Display.w1(18),
                            }}>
                            <Text style={{color: '#fff'}}>立即购买</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {/*购买弹出层组件*/}
                {this.buyNewView()}
            </View>
        );
    }


}

export default Tourism;
